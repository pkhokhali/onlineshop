from rest_framework import serializers

from .models import Customer, CustomerNote, CustomerTag, FollowUp, SocialAccount


class CustomerTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerTag
        fields = ["id", "name", "color"]


class SocialAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialAccount
        fields = ["id", "platform", "handle"]


class CustomerNoteSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source="created_by.full_name", read_only=True)

    class Meta:
        model = CustomerNote
        fields = ["id", "customer", "body", "created_by_name", "created_at"]
        read_only_fields = ["created_at"]


class FollowUpSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="customer.full_name", read_only=True)
    assigned_to_name = serializers.CharField(source="assigned_to.full_name", read_only=True)

    class Meta:
        model = FollowUp
        fields = [
            "id",
            "customer",
            "customer_name",
            "assigned_to",
            "assigned_to_name",
            "title",
            "due_date",
            "status",
            "notes",
            "created_at",
        ]
        read_only_fields = ["created_at"]


class CustomerListSerializer(serializers.ModelSerializer):
    tags = CustomerTagSerializer(many=True, read_only=True)

    class Meta:
        model = Customer
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "segment",
            "tags",
            "loyalty_points",
            "is_active",
            "created_at",
        ]


class CustomerDetailSerializer(serializers.ModelSerializer):
    tags = CustomerTagSerializer(many=True, read_only=True)
    tag_ids = serializers.PrimaryKeyRelatedField(
        queryset=CustomerTag.objects.all(), many=True, write_only=True, required=False, source="tags"
    )
    social_accounts = SocialAccountSerializer(many=True, read_only=True)
    notes = CustomerNoteSerializer(many=True, read_only=True)
    follow_ups = FollowUpSerializer(many=True, read_only=True)
    total_spent = serializers.SerializerMethodField()
    order_count = serializers.SerializerMethodField()

    class Meta:
        model = Customer
        fields = [
            "id",
            "user",
            "full_name",
            "email",
            "phone",
            "address",
            "segment",
            "tags",
            "tag_ids",
            "loyalty_points",
            "is_active",
            "social_accounts",
            "notes",
            "follow_ups",
            "total_spent",
            "order_count",
            "created_at",
        ]

    def get_total_spent(self, obj):
        from django.db.models import Sum

        agg = obj.orders.exclude(status__in=["cancelled", "draft"]).aggregate(t=Sum("total"))
        return agg["t"] or 0

    def get_order_count(self, obj):
        return obj.orders.exclude(status="draft").count()
