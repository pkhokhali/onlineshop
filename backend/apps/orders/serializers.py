from rest_framework import serializers

from apps.products.models import ProductVariant
from .models import Order, OrderItem, OrderStatusHistory, Payment


class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "variant",
            "product_name",
            "sku",
            "unit_price",
            "quantity",
            "line_total",
        ]
        read_only_fields = ["product_name", "sku", "line_total"]


class OrderItemInputSerializer(serializers.Serializer):
    variant = serializers.PrimaryKeyRelatedField(queryset=ProductVariant.objects.all())
    quantity = serializers.IntegerField(min_value=1)
    unit_price = serializers.DecimalField(
        max_digits=12, decimal_places=2, required=False, allow_null=True
    )


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            "id",
            "order",
            "method",
            "status",
            "amount",
            "transaction_id",
            "paid_at",
            "created_at",
        ]
        read_only_fields = ["created_at"]


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    changed_by_name = serializers.CharField(source="changed_by.full_name", read_only=True)

    class Meta:
        model = OrderStatusHistory
        fields = ["id", "from_status", "to_status", "changed_by_name", "note", "created_at"]


class OrderListSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="customer.full_name", read_only=True)
    item_count = serializers.IntegerField(source="items.count", read_only=True)
    is_paid = serializers.BooleanField(read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "customer",
            "customer_name",
            "status",
            "channel",
            "total",
            "is_cod",
            "is_paid",
            "item_count",
            "created_at",
        ]


class OrderDetailSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="customer.full_name", read_only=True)
    items = OrderItemSerializer(many=True, read_only=True)
    payments = PaymentSerializer(many=True, read_only=True)
    history = OrderStatusHistorySerializer(many=True, read_only=True)
    amount_paid = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    is_paid = serializers.BooleanField(read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "customer",
            "customer_name",
            "status",
            "channel",
            "shipping_name",
            "shipping_phone",
            "shipping_province",
            "shipping_district",
            "shipping_municipality",
            "shipping_ward",
            "shipping_street",
            "subtotal",
            "discount",
            "delivery_charge",
            "tax",
            "total",
            "is_cod",
            "notes",
            "items",
            "payments",
            "history",
            "amount_paid",
            "is_paid",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["order_number", "subtotal", "tax", "total"]


class OrderCreateSerializer(serializers.ModelSerializer):
    items = OrderItemInputSerializer(many=True, write_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "customer",
            "channel",
            "shipping_name",
            "shipping_phone",
            "shipping_province",
            "shipping_district",
            "shipping_municipality",
            "shipping_ward",
            "shipping_street",
            "discount",
            "delivery_charge",
            "is_cod",
            "notes",
            "items",
        ]


class StatusChangeSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Order._meta.get_field("status").choices)
    note = serializers.CharField(required=False, allow_blank=True)
