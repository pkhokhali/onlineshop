from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    AuditLogViewSet,
    CustomerRegisterView,
    LoginView,
    MeView,
    StaffViewSet,
)

router = DefaultRouter()
router.register("staff", StaffViewSet, basename="staff")
router.register("audit-logs", AuditLogViewSet, basename="audit-log")

urlpatterns = [
    path("login/", LoginView.as_view(), name="login"),
    path("refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("register/", CustomerRegisterView.as_view(), name="customer-register"),
    path("me/", MeView.as_view(), name="me"),
    path("", include(router.urls)),
]
