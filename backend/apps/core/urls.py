from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    BusinessProfileView,
    DistrictViewSet,
    MunicipalityViewSet,
    ProvinceViewSet,
)

router = DefaultRouter()
router.register("provinces", ProvinceViewSet, basename="province")
router.register("districts", DistrictViewSet, basename="district")
router.register("municipalities", MunicipalityViewSet, basename="municipality")

urlpatterns = [
    path("business-profile/", BusinessProfileView.as_view(), name="business-profile"),
    path("", include(router.urls)),
]
