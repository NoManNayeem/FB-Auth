from django.db import models
from django.contrib.auth.models import User

class FacebookProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='facebook_profile')
    facebook_id = models.CharField(max_length=100, unique=True)
    name = models.CharField(max_length=255, blank=True)
    first_name = models.CharField(max_length=100, blank=True)
    last_name = models.CharField(max_length=100, blank=True)
    email = models.EmailField(blank=True)
    picture_url = models.URLField(blank=True)
    verified = models.BooleanField(default=False)
    locale = models.CharField(max_length=10, blank=True)
    timezone = models.FloatField(null=True, blank=True)
    gender = models.CharField(max_length=20, blank=True)
    birthday = models.CharField(max_length=50, blank=True)
    location_name = models.CharField(max_length=255, blank=True)
    hometown_name = models.CharField(max_length=255, blank=True)
    bio = models.TextField(blank=True)
    website = models.URLField(blank=True)
    link = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} - {self.name}"

    class Meta:
        verbose_name = "Facebook Profile"
        verbose_name_plural = "Facebook Profiles"
