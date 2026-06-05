from django.contrib import admin

from .models import Customer, CustomerNote, CustomerTag, FollowUp, SocialAccount


class SocialInline(admin.TabularInline):
    model = SocialAccount
    extra = 1


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ("full_name", "phone", "email", "segment", "loyalty_points", "is_active")
    list_filter = ("segment", "is_active", "tags")
    search_fields = ("full_name", "phone", "email")
    inlines = [SocialInline]


admin.site.register(CustomerTag)
admin.site.register(CustomerNote)
admin.site.register(FollowUp)
