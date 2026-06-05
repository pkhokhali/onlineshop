from rest_framework import mixins, permissions, viewsets
from rest_framework.generics import RetrieveUpdateAPIView

from .models import District, Municipality, Province
from .serializers import (
    BusinessProfileSerializer,
    DistrictSerializer,
    MunicipalitySerializer,
    ProvinceSerializer,
)
from apps.core.models import BusinessProfile


class BusinessProfileView(RetrieveUpdateAPIView):
    """Read or update the single business profile."""

    serializer_class = BusinessProfileSerializer

    def get_object(self):
        return BusinessProfile.get_solo()

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)


class ProvinceViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    queryset = Province.objects.all().order_by("name")
    serializer_class = ProvinceSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class DistrictViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    queryset = District.objects.all().order_by("name")
    serializer_class = DistrictSerializer
    permission_classes = [permissions.AllowAny]
    filterset_fields = ["province"]
    pagination_class = None


class MunicipalityViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    queryset = Municipality.objects.all().order_by("name")
    serializer_class = MunicipalitySerializer
    permission_classes = [permissions.AllowAny]
    filterset_fields = ["district"]
    pagination_class = None
