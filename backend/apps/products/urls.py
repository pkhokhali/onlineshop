from rest_framework.routers import DefaultRouter

from .views import (
    BrandViewSet,
    CategoryViewSet,
    ProductVariantViewSet,
    ProductViewSet,
    SupplierViewSet,
)

router = DefaultRouter()
router.register("categories", CategoryViewSet)
router.register("brands", BrandViewSet)
router.register("suppliers", SupplierViewSet)
router.register("variants", ProductVariantViewSet)
router.register("", ProductViewSet)

urlpatterns = router.urls
