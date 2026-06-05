from django.contrib import admin

from .models import Brand, Category, Product, ProductImage, ProductVariant, Supplier


class VariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1


class ImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "brand", "status", "created_at")
    list_filter = ("status", "category", "brand")
    search_fields = ("name",)
    inlines = [VariantInline, ImageInline]


admin.site.register(Category)
admin.site.register(Brand)
admin.site.register(Supplier)
