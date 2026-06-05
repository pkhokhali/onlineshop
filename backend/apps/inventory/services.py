from django.db import transaction
from rest_framework.exceptions import ValidationError

from apps.core.models import BusinessProfile
from .models import InventoryTransaction, StockLevel, Warehouse


def _stock_level(variant, warehouse):
    level, _ = StockLevel.objects.select_for_update().get_or_create(
        variant=variant, warehouse=warehouse, defaults={"quantity": 0}
    )
    return level


@transaction.atomic
def apply_stock_change(*, variant, warehouse, transaction_type, quantity, reason="",
                       reference="", user=None, allow_negative=None):
    """Apply a signed stock delta and record an InventoryTransaction.

    `quantity` is the signed delta (e.g. +10 stock in, -3 stock out).
    """
    if quantity == 0:
        raise ValidationError("Quantity cannot be zero.")

    level = _stock_level(variant, warehouse)
    new_quantity = level.quantity + quantity

    if allow_negative is None:
        allow_negative = BusinessProfile.get_solo().allow_backorders

    if new_quantity < 0 and not allow_negative:
        raise ValidationError(
            f"Insufficient stock for {variant.sku} at {warehouse.code}: "
            f"have {level.quantity}, requested {abs(quantity)}."
        )

    level.quantity = new_quantity
    level.save(update_fields=["quantity"])

    return InventoryTransaction.objects.create(
        variant=variant,
        warehouse=warehouse,
        transaction_type=transaction_type,
        quantity=quantity,
        reason=reason,
        reference=reference,
        created_by=user,
    )


@transaction.atomic
def transfer_stock(*, variant, source, destination, quantity, reason="", user=None):
    if quantity <= 0:
        raise ValidationError("Transfer quantity must be positive.")
    apply_stock_change(
        variant=variant, warehouse=source, transaction_type=InventoryTransaction.Type.TRANSFER,
        quantity=-quantity, reason=f"Transfer to {destination.code}. {reason}".strip(), user=user,
    )
    apply_stock_change(
        variant=variant, warehouse=destination, transaction_type=InventoryTransaction.Type.TRANSFER,
        quantity=quantity, reason=f"Transfer from {source.code}. {reason}".strip(), user=user,
        allow_negative=True,
    )


def default_warehouse():
    return Warehouse.objects.filter(is_default=True).first() or Warehouse.objects.first()
