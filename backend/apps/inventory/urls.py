from rest_framework.routers import DefaultRouter

from .views import InventoryTransactionViewSet, StockLevelViewSet, WarehouseViewSet

router = DefaultRouter()
router.register("warehouses", WarehouseViewSet)
router.register("stock-levels", StockLevelViewSet)
router.register("transactions", InventoryTransactionViewSet)

urlpatterns = router.urls
