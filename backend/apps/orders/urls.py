from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .reports import DashboardView, TopProductsView
from .views import OrderViewSet, PaymentViewSet

router = DefaultRouter()
router.register("payments", PaymentViewSet)
router.register("", OrderViewSet)

urlpatterns = [
    path("reports/dashboard/", DashboardView.as_view(), name="dashboard"),
    path("reports/top-products/", TopProductsView.as_view(), name="top-products"),
    path("", include(router.urls)),
]
