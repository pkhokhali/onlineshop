from django.contrib.auth import get_user_model
from drf_spectacular.utils import extend_schema
from rest_framework import filters, generics, permissions, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import AuditLog
from .permissions import HasCapability, IsStaff
from .serializers import (
    AuditLogSerializer,
    CustomerRegisterSerializer,
    EmailTokenObtainPairSerializer,
    StaffCreateSerializer,
    UserSerializer,
)

User = get_user_model()


class LoginView(TokenObtainPairView):
    """Obtain JWT access/refresh tokens with the user profile embedded."""

    serializer_class = EmailTokenObtainPairSerializer
    permission_classes = [permissions.AllowAny]


class CustomerRegisterView(generics.CreateAPIView):
    serializer_class = CustomerRegisterSerializer
    permission_classes = [permissions.AllowAny]


class MeView(APIView):
    serializer_class = UserSerializer

    @extend_schema(responses=UserSerializer)
    def get(self, request):
        return Response(UserSerializer(request.user).data)

    @extend_schema(request=UserSerializer, responses=UserSerializer)
    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class StaffViewSet(viewsets.ModelViewSet):
    """Manage staff accounts (Owner/Manager only)."""

    queryset = User.objects.exclude(role="customer").order_by("-date_joined")
    permission_classes = [IsStaff, HasCapability]
    required_capability = "users.manage"
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["email", "first_name", "last_name"]
    filterset_fields = ["role", "is_active"]

    def get_serializer_class(self):
        if self.action == "create":
            return StaffCreateSerializer
        return UserSerializer


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.select_related("user").all()
    serializer_class = AuditLogSerializer
    permission_classes = [IsStaff, HasCapability]
    required_capability = "audit.view"
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["model_name", "description", "user__email"]
    filterset_fields = ["action", "model_name", "user"]
