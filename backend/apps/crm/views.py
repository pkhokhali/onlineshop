from rest_framework import filters, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.permissions import HasCapability
from .models import Customer, CustomerNote, CustomerTag, FollowUp, SocialAccount
from .serializers import (
    CustomerDetailSerializer,
    CustomerListSerializer,
    CustomerNoteSerializer,
    CustomerTagSerializer,
    FollowUpSerializer,
    SocialAccountSerializer,
)


class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.prefetch_related("tags", "social_accounts").all()
    permission_classes = [HasCapability]
    required_capability = "customers.manage"
    read_capability = "customers.view"
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["full_name", "email", "phone"]
    filterset_fields = ["segment", "is_active"]
    ordering_fields = ["full_name", "created_at", "loyalty_points"]

    def get_serializer_class(self):
        if self.action == "list":
            return CustomerListSerializer
        return CustomerDetailSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=["post"])
    def add_social(self, request, pk=None):
        customer = self.get_object()
        serializer = SocialAccountSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(customer=customer)
        return Response(serializer.data, status=201)


class CustomerTagViewSet(viewsets.ModelViewSet):
    queryset = CustomerTag.objects.all()
    serializer_class = CustomerTagSerializer
    permission_classes = [HasCapability]
    required_capability = "customers.manage"
    read_capability = "customers.view"


class SocialAccountViewSet(viewsets.ModelViewSet):
    queryset = SocialAccount.objects.all()
    serializer_class = SocialAccountSerializer
    permission_classes = [HasCapability]
    required_capability = "customers.manage"
    read_capability = "customers.view"
    filterset_fields = ["customer", "platform"]


class CustomerNoteViewSet(viewsets.ModelViewSet):
    queryset = CustomerNote.objects.select_related("created_by").all()
    serializer_class = CustomerNoteSerializer
    permission_classes = [HasCapability]
    required_capability = "customers.manage"
    read_capability = "customers.view"
    filterset_fields = ["customer"]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class FollowUpViewSet(viewsets.ModelViewSet):
    queryset = FollowUp.objects.select_related("customer", "assigned_to").all()
    serializer_class = FollowUpSerializer
    permission_classes = [HasCapability]
    required_capability = "customers.manage"
    read_capability = "customers.view"
    filterset_fields = ["status", "customer", "assigned_to"]
    ordering_fields = ["due_date"]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
