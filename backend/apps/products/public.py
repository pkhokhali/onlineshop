"""Public, unauthenticated storefront endpoints for published products."""
from rest_framework import filters, mixins, permissions, viewsets

from .models import Category, Product
from .serializers import (
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
)


class PublicProductViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["name", "description"]
    filterset_fields = ["category", "brand"]
    ordering_fields = ["name", "created_at"]

    def get_queryset(self):
        return (
            Product.objects.filter(status=Product.Status.PUBLISHED)
            .select_related("category", "brand")
            .prefetch_related("variants__stock_levels", "images")
        )

    def get_serializer_class(self):
        return ProductListSerializer if self.action == "list" else ProductDetailSerializer


class PublicCategoryViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    permission_classes = [permissions.AllowAny]
    serializer_class = CategorySerializer
    queryset = Category.objects.filter(is_active=True).order_by("name")
    pagination_class = None
