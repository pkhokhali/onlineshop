from django.db import models

from apps.core.models import TimeStampedModel
from apps.products.models import ProductVariant


class Warehouse(TimeStampedModel):
    name = models.CharField(max_length=120)
    code = models.CharField(max_length=20, unique=True)
    location = models.CharField(max_length=255, blank=True)
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class StockLevel(models.Model):
    """Quantity on hand per variant per warehouse."""

    variant = models.ForeignKey(
        ProductVariant, on_delete=models.CASCADE, related_name="stock_levels"
    )
    warehouse = models.ForeignKey(
        Warehouse, on_delete=models.CASCADE, related_name="stock_levels"
    )
    quantity = models.IntegerField(default=0)

    class Meta:
        unique_together = ("variant", "warehouse")

    def __str__(self):
        return f"{self.variant} @ {self.warehouse}: {self.quantity}"


class InventoryTransaction(TimeStampedModel):
    class Type(models.TextChoices):
        STOCK_IN = "in", "Stock In"
        STOCK_OUT = "out", "Stock Out"
        TRANSFER = "transfer", "Transfer"
        ADJUSTMENT = "adjustment", "Adjustment"
        DAMAGE = "damage", "Damage"
        RETURN = "return", "Return"

    variant = models.ForeignKey(
        ProductVariant, on_delete=models.PROTECT, related_name="transactions"
    )
    warehouse = models.ForeignKey(
        Warehouse, on_delete=models.PROTECT, related_name="transactions"
    )
    transaction_type = models.CharField(max_length=12, choices=Type.choices)
    quantity = models.IntegerField(help_text="Signed delta applied to stock (+/-).")
    reason = models.CharField(max_length=255, blank=True)
    reference = models.CharField(max_length=120, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["-created_at"]), models.Index(fields=["transaction_type"])]

    def __str__(self):
        return f"{self.get_transaction_type_display()} {self.quantity} {self.variant.sku}"
