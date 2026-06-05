from decimal import Decimal

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.core.models import BusinessProfile
from apps.inventory.models import InventoryTransaction
from apps.inventory.services import apply_stock_change, default_warehouse
from .models import Order, OrderItem, OrderStatusHistory, STATUS_TRANSITIONS, OrderStatus

# Statuses at which stock should already be committed (deducted).
STOCK_COMMITTED_STATUSES = {
    OrderStatus.CONFIRMED,
    OrderStatus.PACKED,
    OrderStatus.SHIPPED,
    OrderStatus.DELIVERED,
    OrderStatus.COMPLETED,
}


@transaction.atomic
def create_order(*, customer, items, user=None, **fields):
    """Create an order with snapshot line items.

    `items` is a list of dicts: {"variant": ProductVariant, "quantity": int,
    "unit_price": Decimal (optional)}.
    """
    if not items:
        raise ValidationError("An order requires at least one item.")

    order = Order.objects.create(customer=customer, created_by=user, **fields)

    for item in items:
        variant = item["variant"]
        quantity = int(item["quantity"])
        if quantity <= 0:
            raise ValidationError("Item quantity must be positive.")
        unit_price = item.get("unit_price") or variant.price
        OrderItem.objects.create(
            order=order,
            variant=variant,
            product_name=variant.product.name,
            sku=variant.sku,
            unit_price=unit_price,
            quantity=quantity,
        )

    profile = BusinessProfile.get_solo()
    vat_rate = profile.vat_rate if profile.is_vat_registered else Decimal("0")
    order.recalculate(vat_rate=vat_rate)

    OrderStatusHistory.objects.create(
        order=order, from_status="", to_status=order.status, changed_by=user, note="Order created"
    )
    return order


@transaction.atomic
def _commit_stock(order, user):
    warehouse = default_warehouse()
    if warehouse is None:
        raise ValidationError("No warehouse configured for stock deduction.")
    for item in order.items.select_related("variant"):
        apply_stock_change(
            variant=item.variant,
            warehouse=warehouse,
            transaction_type=InventoryTransaction.Type.STOCK_OUT,
            quantity=-item.quantity,
            reason=f"Order {order.order_number}",
            reference=order.order_number,
            user=user,
        )


@transaction.atomic
def _restock(order, user, txn_type=InventoryTransaction.Type.RETURN):
    warehouse = default_warehouse()
    if warehouse is None:
        return
    for item in order.items.select_related("variant"):
        apply_stock_change(
            variant=item.variant,
            warehouse=warehouse,
            transaction_type=txn_type,
            quantity=item.quantity,
            reason=f"Restock from {order.order_number}",
            reference=order.order_number,
            user=user,
            allow_negative=True,
        )


@transaction.atomic
def change_order_status(*, order, to_status, user=None, note=""):
    from_status = order.status
    if to_status == from_status:
        raise ValidationError("Order is already in that status.")

    allowed = STATUS_TRANSITIONS.get(from_status, set())
    if to_status not in allowed:
        raise ValidationError(
            f"Cannot move order from '{from_status}' to '{to_status}'."
        )

    # Deduct stock when an order is confirmed.
    if to_status == OrderStatus.CONFIRMED and from_status not in STOCK_COMMITTED_STATUSES:
        _commit_stock(order, user)

    # Return stock to inventory on cancellation/return if it had been committed.
    if to_status in (OrderStatus.CANCELLED, OrderStatus.RETURNED) and from_status in STOCK_COMMITTED_STATUSES:
        _restock(order, user)

    order.status = to_status
    order.save(update_fields=["status"])

    OrderStatusHistory.objects.create(
        order=order, from_status=from_status, to_status=to_status, changed_by=user, note=note
    )
    return order
