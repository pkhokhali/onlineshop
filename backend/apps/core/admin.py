from django.contrib import admin

from .models import Address, BusinessProfile, District, Municipality, Province

admin.site.register(BusinessProfile)
admin.site.register(Province)
admin.site.register(District)
admin.site.register(Municipality)
admin.site.register(Address)
