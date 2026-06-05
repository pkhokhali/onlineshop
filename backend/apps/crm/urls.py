from rest_framework.routers import DefaultRouter

from .views import (
    CustomerNoteViewSet,
    CustomerTagViewSet,
    CustomerViewSet,
    FollowUpViewSet,
    SocialAccountViewSet,
)

router = DefaultRouter()
router.register("tags", CustomerTagViewSet)
router.register("social-accounts", SocialAccountViewSet)
router.register("notes", CustomerNoteViewSet)
router.register("follow-ups", FollowUpViewSet)
router.register("", CustomerViewSet)

urlpatterns = router.urls
