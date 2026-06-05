from django.contrib import admin

from .models import InventoryTransaction, StockLevel, Warehouse


@admin.register(Warehouse)
class WarehouseAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "is_default", "is_active")


@admin.register(StockLevel)
class StockLevelAdmin(admin.ModelAdmin):
    list_display = ("variant", "warehouse", "quantity")
    search_fields = ("variant__sku",)


@admin.register(InventoryTransaction)
class InventoryTransactionAdmin(admin.ModelAdmin):
    list_display = ("created_at", "transaction_type", "variant", "warehouse", "quantity")
    list_filter = ("transaction_type", "warehouse")
    search_fields = ("variant__sku", "reference")
