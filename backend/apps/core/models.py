from django.conf import settings
from django.db import models


class TimeStampedModel(models.Model):
    """Abstract base with created/updated audit timestamps and user references."""

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
    )

    class Meta:
        abstract = True


class BusinessProfile(TimeStampedModel):
    """Singleton settings for the single business operating this ERP."""

    name = models.CharField(max_length=200, default="My Business")
    logo = models.ImageField(upload_to="business/", null=True, blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=30, blank=True)
    address = models.CharField(max_length=255, blank=True)

    pan_number = models.CharField("PAN/VAT number", max_length=20, blank=True)
    vat_rate = models.DecimalField(max_digits=5, decimal_places=2, default=13)
    is_vat_registered = models.BooleanField(default=False)

    currency = models.CharField(max_length=8, default="NPR")
    invoice_prefix = models.CharField(max_length=12, default="INV")
    allow_backorders = models.BooleanField(default=False)
    low_stock_threshold = models.PositiveIntegerField(default=5)

    class Meta:
        verbose_name = "Business profile"
        verbose_name_plural = "Business profile"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        self.pk = 1  # enforce singleton
        super().save(*args, **kwargs)

    @classmethod
    def get_solo(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class Province(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class District(models.Model):
    province = models.ForeignKey(Province, on_delete=models.CASCADE, related_name="districts")
    name = models.CharField(max_length=100)

    class Meta:
        unique_together = ("province", "name")

    def __str__(self):
        return self.name


class Municipality(models.Model):
    district = models.ForeignKey(District, on_delete=models.CASCADE, related_name="municipalities")
    name = models.CharField(max_length=120)

    class Meta:
        unique_together = ("district", "name")
        verbose_name_plural = "Municipalities"

    def __str__(self):
        return self.name


class Address(TimeStampedModel):
    """Reusable Nepal address (Province -> District -> Municipality -> Ward)."""

    label = models.CharField(max_length=60, blank=True)
    province = models.ForeignKey(Province, on_delete=models.PROTECT)
    district = models.ForeignKey(District, on_delete=models.PROTECT)
    municipality = models.ForeignKey(Municipality, on_delete=models.PROTECT)
    ward = models.CharField(max_length=10, blank=True)
    street = models.CharField(max_length=255, blank=True)
    landmark = models.CharField(max_length=255, blank=True)

    def __str__(self):
        parts = [self.street, self.municipality.name, self.district.name]
        return ", ".join(p for p in parts if p)
