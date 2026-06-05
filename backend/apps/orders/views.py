from rest_framework import filters, status as http_status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.permissions import HasCapability
from .models import Order, OrderStatus, Payment
from .serializers import (
    OrderCreateSerializer,
    OrderDetailSerializer,
    OrderListSerializer,
    PaymentSerializer,
    StatusChangeSerializer,
)
from .services import change_order_status, create_order


class OrderViewSet(viewsets.ModelViewSet):
    queryset = (
        Order.objects.select_related("customer")
        .prefetch_related("items", "payments", "history")
        .all()
    )
    permission_classes = [HasCapability]
    required_capability = "orders.create"
    read_capability = "orders.view"
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["order_number", "customer__full_name", "shipping_phone"]
    filterset_fields = ["status", "channel", "is_cod", "customer"]
    ordering_fields = ["created_at", "total"]

    def get_serializer_class(self):
        if self.action == "list":
            return OrderListSerializer
        if self.action == "create":
            return OrderCreateSerializer
        return OrderDetailSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        items = data.pop("items")
        customer = data.pop("customer")
        order = create_order(customer=customer, items=items, user=request.user, **data)
        return Response(
            OrderDetailSerializer(order, context=self.get_serializer_context()).data,
            status=http_status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["post"], url_path="change-status")
    def change_status(self, request, pk=None):
        order = self.get_object()
        serializer = StatusChangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data["status"]

        # Cancellation requires the elevated capability.
        if new_status == OrderStatus.CANCELLED and not request.user.is_superuser:
            from apps.accounts.permissions import role_can

            if not role_can(request.user.role, "orders.cancel"):
                return Response(
                    {"errors": [{"code": "forbidden", "message": "Not allowed to cancel orders."}]},
                    status=http_status.HTTP_403_FORBIDDEN,
                )

        order = change_order_status(
            order=order,
            to_status=new_status,
            user=request.user,
            note=serializer.validated_data.get("note", ""),
        )
        return Response(
            OrderDetailSerializer(order, context=self.get_serializer_context()).data
        )

    @action(detail=True, methods=["post"], url_path="record-payment")
    def record_payment(self, request, pk=None):
        order = self.get_object()
        data = {**request.data, "order": order.id}
        serializer = PaymentSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            OrderDetailSerializer(order, context=self.get_serializer_context()).data,
            status=http_status.HTTP_201_CREATED,
        )


class PaymentViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Payment.objects.select_related("order").all()
    serializer_class = PaymentSerializer
    permission_classes = [HasCapability]
    required_capability = "orders.view"
    filterset_fields = ["status", "method", "order"]
