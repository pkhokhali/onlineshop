from rest_framework import serializers

from apps.products.models import ProductVariant
from .models import InventoryTransaction, StockLevel, Warehouse


class WarehouseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Warehouse
        fields = ["id", "name", "code", "location", "is_default", "is_active"]


class StockLevelSerializer(serializers.ModelSerializer):
    variant_sku = serializers.CharField(source="variant.sku", read_only=True)
    variant_name = serializers.CharField(source="variant.__str__", read_only=True)
    warehouse_name = serializers.CharField(source="warehouse.name", read_only=True)

    class Meta:
        model = StockLevel
        fields = [
            "id",
            "variant",
            "variant_sku",
            "variant_name",
            "warehouse",
            "warehouse_name",
            "quantity",
        ]


class InventoryTransactionSerializer(serializers.ModelSerializer):
    variant_sku = serializers.CharField(source="variant.sku", read_only=True)
    warehouse_name = serializers.CharField(source="warehouse.name", read_only=True)

    class Meta:
        model = InventoryTransaction
        fields = [
            "id",
            "variant",
            "variant_sku",
            "warehouse",
            "warehouse_name",
            "transaction_type",
            "quantity",
            "reason",
            "reference",
            "created_at",
        ]
        read_only_fields = ["created_at"]


class StockAdjustSerializer(serializers.Serializer):
    """Input for a single stock movement (stock in/out/adjustment/damage/return)."""

    variant = serializers.PrimaryKeyRelatedField(queryset=ProductVariant.objects.all())
    warehouse = serializers.PrimaryKeyRelatedField(queryset=Warehouse.objects.all())
    transaction_type = serializers.ChoiceField(choices=InventoryTransaction.Type.choices)
    quantity = serializers.IntegerField(help_text="Signed delta, e.g. +10 or -3.")
    reason = serializers.CharField(required=False, allow_blank=True)


class StockTransferSerializer(serializers.Serializer):
    variant = serializers.PrimaryKeyRelatedField(queryset=ProductVariant.objects.all())
    source = serializers.PrimaryKeyRelatedField(queryset=Warehouse.objects.all())
    destination = serializers.PrimaryKeyRelatedField(queryset=Warehouse.objects.all())
    quantity = serializers.IntegerField(min_value=1)
    reason = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        if attrs["source"] == attrs["destination"]:
            raise serializers.ValidationError("Source and destination must differ.")
        return attrs
