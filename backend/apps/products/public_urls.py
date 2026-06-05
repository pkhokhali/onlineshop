from rest_framework.routers import DefaultRouter

from .public import PublicCategoryViewSet, PublicProductViewSet

router = DefaultRouter()
router.register("categories", PublicCategoryViewSet, basename="public-category")
router.register("products", PublicProductViewSet, basename="public-product")

urlpatterns = router.urls
