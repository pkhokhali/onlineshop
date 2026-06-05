from django.conf import settings
from django.db import models

from apps.core.models import TimeStampedModel


class CustomerTag(models.Model):
    name = models.CharField(max_length=50, unique=True)
    color = models.CharField(max_length=20, default="#6366f1")

    def __str__(self):
        return self.name


class Customer(TimeStampedModel):
    class Segment(models.TextChoices):
        NEW = "new", "New"
        REGULAR = "regular", "Regular"
        VIP = "vip", "VIP"
        AT_RISK = "at_risk", "At Risk"
        INACTIVE = "inactive", "Inactive"

    # Optional link to a storefront login account.
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="customer_profile",
    )
    full_name = models.CharField(max_length=160)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=30, blank=True)
    address = models.CharField(max_length=255, blank=True)

    segment = models.CharField(max_length=12, choices=Segment.choices, default=Segment.NEW)
    tags = models.ManyToManyField(CustomerTag, blank=True, related_name="customers")
    loyalty_points = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["phone"]), models.Index(fields=["segment"])]

    def __str__(self):
        return self.full_name


class SocialAccount(models.Model):
    class Platform(models.TextChoices):
        INSTAGRAM = "instagram", "Instagram"
        FACEBOOK = "facebook", "Facebook"
        TIKTOK = "tiktok", "TikTok"
        WHATSAPP = "whatsapp", "WhatsApp"

    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name="social_accounts")
    platform = models.CharField(max_length=12, choices=Platform.choices)
    handle = models.CharField(max_length=120)

    class Meta:
        unique_together = ("customer", "platform", "handle")

    def __str__(self):
        return f"{self.platform}: {self.handle}"


class CustomerNote(TimeStampedModel):
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name="notes")
    body = models.TextField()

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Note for {self.customer_id}"


class FollowUp(TimeStampedModel):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        DONE = "done", "Done"
        CANCELLED = "cancelled", "Cancelled"

    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name="follow_ups")
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="follow_ups",
    )
    title = models.CharField(max_length=160)
    due_date = models.DateTimeField()
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["due_date"]

    def __str__(self):
        return self.title
