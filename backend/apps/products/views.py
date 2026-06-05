from rest_framework import filters, viewsets

from apps.accounts.permissions import HasCapability
from .models import Brand, Category, Product, ProductVariant, Supplier
from .serializers import (
    BrandSerializer,
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
    ProductVariantSerializer,
    SupplierSerializer,
)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [HasCapability]
    required_capability = "products.manage"
    read_capability = "products.view"
    search_fields = ["name"]
    filterset_fields = ["is_active", "parent"]


class BrandViewSet(viewsets.ModelViewSet):
    queryset = Brand.objects.all()
    serializer_class = BrandSerializer
    permission_classes = [HasCapability]
    required_capability = "products.manage"
    read_capability = "products.view"
    search_fields = ["name"]
    filterset_fields = ["is_active"]


class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
    permission_classes = [HasCapability]
    required_capability = "products.manage"
    read_capability = "products.view"
    search_fields = ["name", "contact_person", "phone"]
    filterset_fields = ["is_active"]


class ProductViewSet(viewsets.ModelViewSet):
    queryset = (
        Product.objects.select_related("category", "brand", "supplier")
        .prefetch_related("variants__stock_levels", "images")
        .all()
    )
    permission_classes = [HasCapability]
    required_capability = "products.manage"
    read_capability = "products.view"
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["name", "variants__sku", "description"]
    filterset_fields = ["status", "category", "brand"]
    ordering_fields = ["name", "created_at"]

    def get_serializer_class(self):
        if self.action in ("list",):
            return ProductListSerializer
        return ProductDetailSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ProductVariantViewSet(viewsets.ModelViewSet):
    queryset = ProductVariant.objects.select_related("product").all()
    serializer_class = ProductVariantSerializer
    permission_classes = [HasCapability]
    required_capability = "products.manage"
    read_capability = "products.view"
    filterset_fields = ["product", "is_active"]
    search_fields = ["sku", "name"]
