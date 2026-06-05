import random
from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import Role
from apps.core.models import BusinessProfile, District, Municipality, Province
from apps.crm.models import Customer, CustomerTag, SocialAccount
from apps.inventory.models import StockLevel, Warehouse
from apps.orders.models import OrderStatus
from apps.orders.services import change_order_status, create_order
from apps.products.models import Brand, Category, Product, ProductImage, ProductVariant

User = get_user_model()

PROVINCES = {
    "Bagmati": {
        "Kathmandu": ["Kathmandu Metropolitan", "Kirtipur"],
        "Lalitpur": ["Lalitpur Metropolitan", "Godawari"],
    },
    "Gandaki": {"Kaski": ["Pokhara Metropolitan"]},
    "Lumbini": {"Rupandehi": ["Butwal", "Tilottama"]},
}

CATEGORIES = ["Apparel", "Cosmetics", "Electronics", "Accessories", "Home & Living"]
BRANDS = ["Himalaya", "Everest", "Annapurna", "Sagarmatha"]

PRODUCTS = [
    ("Pashmina Shawl", "Apparel", 4500, 18),
    ("Cotton Kurta", "Apparel", 2200, 35),
    ("Matte Lipstick", "Cosmetics", 850, 60),
    ("Herbal Face Wash", "Cosmetics", 480, 80),
    ("Wireless Earbuds", "Electronics", 3200, 25),
    ("Power Bank 10000mAh", "Electronics", 1900, 40),
    ("Leather Wallet", "Accessories", 1500, 30),
    ("Handmade Tote Bag", "Accessories", 1200, 22),
    ("Ceramic Mug Set", "Home & Living", 1600, 28),
    ("Scented Candle", "Home & Living", 700, 50),
]


class Command(BaseCommand):
    help = "Seed demo data: business profile, users, addresses, products, customers, orders."

    def add_arguments(self, parser):
        parser.add_argument("--orders", type=int, default=25, help="Number of demo orders.")

    def handle(self, *args, **options):
        self.stdout.write("Seeding demo data...")
        self._business()
        self._addresses()
        self._users()
        warehouse = self._warehouse()
        self._products(warehouse)
        self._customers()
        self._orders(options["orders"])
        self.stdout.write(self.style.SUCCESS("Demo data ready."))
        self.stdout.write("Login: owner@demo.com / Passw0rd! (Owner)")

    def _business(self):
        profile = BusinessProfile.get_solo()
        profile.name = "Kasturi Collections"
        profile.email = "hello@kasturi.com.np"
        profile.phone = "+977-1-5555000"
        profile.address = "New Road, Kathmandu"
        profile.pan_number = "301234567"
        profile.is_vat_registered = True
        profile.save()

    def _addresses(self):
        for p_name, districts in PROVINCES.items():
            province, _ = Province.objects.get_or_create(name=p_name)
            for d_name, munis in districts.items():
                district, _ = District.objects.get_or_create(province=province, name=d_name)
                for m_name in munis:
                    Municipality.objects.get_or_create(district=district, name=m_name)

    def _users(self):
        seed_users = [
            ("owner@demo.com", "Aarav", "Sharma", Role.OWNER, True),
            ("manager@demo.com", "Sita", "Gurung", Role.MANAGER, False),
            ("sales@demo.com", "Bibek", "Thapa", Role.SALES, False),
            ("inventory@demo.com", "Mina", "Rai", Role.INVENTORY, False),
            ("accountant@demo.com", "Hari", "Karki", Role.ACCOUNTANT, False),
        ]
        for email, first, last, role, is_super in seed_users:
            if not User.objects.filter(email=email).exists():
                user = User(
                    email=email, first_name=first, last_name=last, role=role,
                    is_staff=True, is_superuser=is_super, is_email_verified=True,
                )
                user.set_password("Passw0rd!")
                user.save()

    def _warehouse(self):
        wh, _ = Warehouse.objects.get_or_create(
            code="MAIN", defaults={"name": "Main Warehouse", "location": "Kathmandu", "is_default": True}
        )
        return wh

    def _products(self, warehouse):
        cats = {name: Category.objects.get_or_create(name=name)[0] for name in CATEGORIES}
        brands = [Brand.objects.get_or_create(name=name)[0] for name in BRANDS]

        for name, cat_name, price, qty in PRODUCTS:
            if Product.objects.filter(name=name).exists():
                continue
            product = Product.objects.create(
                name=name,
                description=f"High-quality {name.lower()} sourced for Nepali customers.",
                category=cats[cat_name],
                brand=random.choice(brands),
                status=Product.Status.PUBLISHED,
            )
            sku = f"{cat_name[:3].upper()}-{random.randint(1000, 9999)}"
            variant = ProductVariant.objects.create(
                product=product,
                name="Default",
                sku=sku,
                price=Decimal(price),
                wholesale_price=Decimal(price) * Decimal("0.8"),
                cost_price=Decimal(price) * Decimal("0.6"),
            )
            StockLevel.objects.update_or_create(
                variant=variant, warehouse=warehouse, defaults={"quantity": qty}
            )

    def _customers(self):
        tags = [
            CustomerTag.objects.get_or_create(name=t, defaults={"color": c})[0]
            for t, c in [("Wholesale", "#0ea5e9"), ("Repeat", "#22c55e"), ("VIP", "#a855f7")]
        ]
        names = [
            "Anjali Maharjan", "Rohit Shrestha", "Puja Tamang", "Niraj Adhikari",
            "Sunita Lama", "Kiran Bhandari", "Deepak Magar", "Sarita Koirala",
        ]
        for i, full_name in enumerate(names):
            customer, created = Customer.objects.get_or_create(
                full_name=full_name,
                defaults={
                    "phone": f"98{random.randint(10000000, 99999999)}",
                    "email": f"{full_name.split()[0].lower()}@example.com",
                    "segment": random.choice(list(Customer.Segment.values)),
                },
            )
            if created:
                customer.tags.add(random.choice(tags))
                SocialAccount.objects.create(
                    customer=customer,
                    platform=random.choice(list(SocialAccount.Platform.values)),
                    handle=f"@{full_name.split()[0].lower()}_np",
                )

    def _orders(self, count):
        customers = list(Customer.objects.all())
        variants = list(ProductVariant.objects.select_related("product").all())
        if not customers or not variants:
            return

        channels = ["instagram", "facebook", "whatsapp", "website", "tiktok"]
        flows = [
            [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PACKED, OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.COMPLETED],
            [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PACKED],
            [OrderStatus.PENDING, OrderStatus.CONFIRMED],
            [OrderStatus.PENDING],
        ]

        owner = User.objects.filter(role=Role.OWNER).first()
        for _ in range(count):
            customer = random.choice(customers)
            chosen = random.sample(variants, k=random.randint(1, 3))
            items = [{"variant": v, "quantity": random.randint(1, 3)} for v in chosen]
            order = create_order(
                customer=customer,
                items=items,
                user=owner,
                channel=random.choice(channels),
                shipping_name=customer.full_name,
                shipping_phone=customer.phone,
                shipping_district="Kathmandu",
                delivery_charge=Decimal(random.choice([0, 100, 150])),
            )
            # Backdate for nicer charts.
            order.created_at = timezone.now() - timedelta(days=random.randint(0, 29))
            order.save(update_fields=["created_at"])

            for status in random.choice(flows):
                try:
                    change_order_status(order=order, to_status=status, user=owner)
                except Exception:
                    break
