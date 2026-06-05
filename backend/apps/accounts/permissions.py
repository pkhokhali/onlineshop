from rest_framework.permissions import SAFE_METHODS, BasePermission

from .models import Role, STAFF_ROLES

# Central RBAC capability matrix. Keys are capability strings used across the app;
# values are the set of roles allowed to perform them. The frontend mirrors this.
CAPABILITIES = {
    "users.manage": {Role.OWNER, Role.MANAGER},
    "audit.view": {Role.OWNER, Role.MANAGER},
    "business.manage": {Role.OWNER},
    "customers.view": {Role.OWNER, Role.MANAGER, Role.SALES, Role.MARKETING},
    "customers.manage": {Role.OWNER, Role.MANAGER, Role.SALES},
    "products.view": {Role.OWNER, Role.MANAGER, Role.SALES, Role.INVENTORY, Role.MARKETING},
    "products.manage": {Role.OWNER, Role.MANAGER, Role.INVENTORY},
    "inventory.view": {Role.OWNER, Role.MANAGER, Role.INVENTORY},
    "inventory.manage": {Role.OWNER, Role.MANAGER, Role.INVENTORY},
    "orders.view": {Role.OWNER, Role.MANAGER, Role.SALES, Role.DELIVERY, Role.ACCOUNTANT},
    "orders.create": {Role.OWNER, Role.MANAGER, Role.SALES},
    "orders.update_status": {Role.OWNER, Role.MANAGER, Role.SALES, Role.DELIVERY},
    "orders.cancel": {Role.OWNER, Role.MANAGER},
    "reports.view": {Role.OWNER, Role.MANAGER, Role.ACCOUNTANT},
}


def role_can(role, capability):
    return role in CAPABILITIES.get(capability, set())


def capabilities_for(role):
    return sorted(cap for cap, roles in CAPABILITIES.items() if role in roles)


class HasCapability(BasePermission):
    """View-level permission. Set `required_capability` (write) and optionally
    `read_capability` on the view. SAFE methods use read_capability if provided."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_superuser:
            return True

        if request.method in SAFE_METHODS:
            cap = getattr(view, "read_capability", None) or getattr(
                view, "required_capability", None
            )
        else:
            cap = getattr(view, "required_capability", None)

        if cap is None:
            return True
        return role_can(user.role, cap)


class IsStaff(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and (user.is_superuser or user.role in STAFF_ROLES))
