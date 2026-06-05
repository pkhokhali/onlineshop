from datetime import timedelta
from decimal import Decimal

from django.db.models import Count, F, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone
from drf_spectacular.utils import OpenApiTypes, extend_schema
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import HasCapability
from apps.core.models import BusinessProfile
from apps.crm.models import Customer
from apps.inventory.models import StockLevel
from apps.products.models import Product
from .models import Order, OrderItem, OrderStatus

# Orders that count toward revenue (exclude drafts and cancellations).
EXCLUDED_STATUSES = [OrderStatus.DRAFT, OrderStatus.CANCELLED]


class DashboardView(APIView):
    permission_classes = [IsAuthenticated, HasCapability]
    required_capability = "reports.view"

    @extend_schema(responses=OpenApiTypes.OBJECT)
    def get(self, request):
        now = timezone.now()
        today = now.date()
        start_30 = now - timedelta(days=30)

        active_orders = Order.objects.exclude(status__in=EXCLUDED_STATUSES)

        revenue_30 = active_orders.filter(created_at__gte=start_30).aggregate(
            t=Sum("total")
        )["t"] or Decimal("0")

        orders_today = Order.objects.filter(created_at__date=today).count()

        pending_fulfillment = Order.objects.filter(
            status__in=[OrderStatus.CONFIRMED, OrderStatus.PACKED]
        ).count()

        threshold = BusinessProfile.get_solo().low_stock_threshold
        low_stock_count = StockLevel.objects.filter(quantity__lte=threshold).count()

        daily = (
            active_orders.filter(created_at__gte=start_30)
            .annotate(day=TruncDate("created_at"))
            .values("day")
            .annotate(revenue=Sum("total"), orders=Count("id"))
            .order_by("day")
        )

        by_status = list(
            Order.objects.values("status").annotate(count=Count("id")).order_by("status")
        )

        return Response(
            {
                "revenue_30d": revenue_30,
                "orders_today": orders_today,
                "pending_fulfillment": pending_fulfillment,
                "low_stock_count": low_stock_count,
                "total_customers": Customer.objects.count(),
                "total_products": Product.objects.count(),
                "revenue_by_day": list(daily),
                "orders_by_status": by_status,
            }
        )


class TopProductsView(APIView):
    permission_classes = [IsAuthenticated, HasCapability]
    required_capability = "reports.view"

    @extend_schema(responses=OpenApiTypes.OBJECT)
    def get(self, request):
        data = (
            OrderItem.objects.exclude(order__status__in=EXCLUDED_STATUSES)
            .values("product_name")
            .annotate(
                units=Sum("quantity"),
                revenue=Sum(F("unit_price") * F("quantity")),
            )
            .order_by("-revenue")[:10]
        )
        return Response(list(data))
