from rest_framework import serializers

from .models import (
    Address,
    BusinessProfile,
    District,
    Municipality,
    Province,
)


class BusinessProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusinessProfile
        fields = [
            "id",
            "name",
            "logo",
            "email",
            "phone",
            "address",
            "pan_number",
            "vat_rate",
            "is_vat_registered",
            "currency",
            "invoice_prefix",
            "allow_backorders",
            "low_stock_threshold",
            "updated_at",
        ]
        read_only_fields = ["id", "updated_at"]


class MunicipalitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Municipality
        fields = ["id", "name", "district"]


class DistrictSerializer(serializers.ModelSerializer):
    class Meta:
        model = District
        fields = ["id", "name", "province"]


class ProvinceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Province
        fields = ["id", "name"]


class AddressSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source="province.name", read_only=True)
    district_name = serializers.CharField(source="district.name", read_only=True)
    municipality_name = serializers.CharField(source="municipality.name", read_only=True)

    class Meta:
        model = Address
        fields = [
            "id",
            "label",
            "province",
            "province_name",
            "district",
            "district_name",
            "municipality",
            "municipality_name",
            "ward",
            "street",
            "landmark",
        ]
