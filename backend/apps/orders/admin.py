from django.contrib import admin

from .models import Order, OrderItem, OrderStatusHistory, Payment


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


class PaymentInline(admin.TabularInline):
    model = Payment
    extra = 0


class HistoryInline(admin.TabularInline):
    model = OrderStatusHistory
    extra = 0
    readonly_fields = ("from_status", "to_status", "changed_by", "note", "created_at")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("order_number", "customer", "status", "channel", "total", "is_cod", "created_at")
    list_filter = ("status", "channel", "is_cod")
    search_fields = ("order_number", "customer__full_name")
    inlines = [OrderItemInline, PaymentInline, HistoryInline]


admin.site.register(Payment)
