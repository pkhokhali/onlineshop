from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.permissions import HasCapability
from apps.core.models import BusinessProfile
from .models import InventoryTransaction, StockLevel, Warehouse
from .serializers import (
    InventoryTransactionSerializer,
    StockAdjustSerializer,
    StockLevelSerializer,
    StockTransferSerializer,
    WarehouseSerializer,
)
from .services import apply_stock_change, transfer_stock


class WarehouseViewSet(viewsets.ModelViewSet):
    queryset = Warehouse.objects.all()
    serializer_class = WarehouseSerializer
    permission_classes = [HasCapability]
    required_capability = "inventory.manage"
    read_capability = "inventory.view"
    search_fields = ["name", "code"]
    filterset_fields = ["is_active"]


class StockLevelViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = StockLevel.objects.select_related("variant__product", "warehouse").all()
    serializer_class = StockLevelSerializer
    permission_classes = [HasCapability]
    required_capability = "inventory.view"
    filterset_fields = ["warehouse", "variant"]
    search_fields = ["variant__sku", "variant__product__name"]
    ordering_fields = ["quantity"]

    @action(detail=False, methods=["get"])
    def low_stock(self, request):
        threshold = BusinessProfile.get_solo().low_stock_threshold
        qs = self.get_queryset().filter(quantity__lte=threshold).order_by("quantity")
        page = self.paginate_queryset(qs)
        serializer = self.get_serializer(page or qs, many=True)
        if page is not None:
            return self.get_paginated_response(serializer.data)
        return Response(serializer.data)


class InventoryTransactionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = InventoryTransaction.objects.select_related("variant", "warehouse").all()
    serializer_class = InventoryTransactionSerializer
    permission_classes = [HasCapability]
    required_capability = "inventory.view"
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["variant__sku", "reason", "reference"]
    filterset_fields = ["transaction_type", "warehouse", "variant"]

    @action(detail=False, methods=["post"], url_path="adjust")
    def adjust(self, request):
        """Apply a single stock movement (in/out/adjustment/damage/return)."""
        serializer = StockAdjustSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        txn = apply_stock_change(
            variant=data["variant"],
            warehouse=data["warehouse"],
            transaction_type=data["transaction_type"],
            quantity=data["quantity"],
            reason=data.get("reason", ""),
            user=request.user,
        )
        return Response(InventoryTransactionSerializer(txn).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["post"], url_path="transfer")
    def transfer(self, request):
        serializer = StockTransferSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        transfer_stock(
            variant=data["variant"],
            source=data["source"],
            destination=data["destination"],
            quantity=data["quantity"],
            reason=data.get("reason", ""),
            user=request.user,
        )
        return Response({"detail": "Transfer completed."}, status=status.HTTP_201_CREATED)
