from rest_framework import serializers

from .models import Brand, Category, Product, ProductImage, ProductVariant, Supplier


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(source="products.count", read_only=True)

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "parent", "description", "is_active", "product_count"]
        read_only_fields = ["slug"]


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ["id", "name", "slug", "logo", "is_active"]
        read_only_fields = ["slug"]


class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = ["id", "name", "contact_person", "phone", "email", "address", "is_active"]


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "image", "alt_text", "is_primary", "position"]


class ProductVariantSerializer(serializers.ModelSerializer):
    stock_on_hand = serializers.IntegerField(read_only=True)

    class Meta:
        model = ProductVariant
        fields = [
            "id",
            "name",
            "sku",
            "barcode",
            "price",
            "wholesale_price",
            "cost_price",
            "is_active",
            "stock_on_hand",
        ]


class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    brand_name = serializers.CharField(source="brand.name", read_only=True)
    price = serializers.SerializerMethodField()
    stock_on_hand = serializers.SerializerMethodField()
    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "status",
            "category",
            "category_name",
            "brand",
            "brand_name",
            "price",
            "stock_on_hand",
            "primary_image",
            "created_at",
        ]

    def get_price(self, obj):
        variant = obj.default_variant
        return variant.price if variant else None

    def get_stock_on_hand(self, obj):
        return sum(v.stock_on_hand for v in obj.variants.all())

    def get_primary_image(self, obj):
        image = obj.images.filter(is_primary=True).first() or obj.images.first()
        if image and image.image:
            request = self.context.get("request")
            url = image.image.url
            return request.build_absolute_uri(url) if request else url
        return None


class ProductDetailSerializer(serializers.ModelSerializer):
    variants = ProductVariantSerializer(many=True, read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    brand_name = serializers.CharField(source="brand.name", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "category",
            "category_name",
            "brand",
            "brand_name",
            "supplier",
            "status",
            "seo_title",
            "seo_description",
            "variants",
            "images",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["slug"]
