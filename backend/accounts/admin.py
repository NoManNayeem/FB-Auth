from django.contrib import admin
from .models import FacebookProfile

@admin.register(FacebookProfile)
class FacebookProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'name', 'facebook_id', 'email', 'verified', 'created_at']
    list_filter = ['verified', 'created_at', 'updated_at']
    search_fields = ['user__username', 'name', 'email', 'facebook_id']
    readonly_fields = ['created_at', 'updated_at']
    fieldsets = (
        ('Basic Info', {
            'fields': ('user', 'facebook_id', 'name', 'first_name', 'last_name', 'email')
        }),
        ('Profile Details', {
            'fields': ('picture_url', 'verified', 'locale', 'timezone', 'gender', 'birthday')
        }),
        ('Location', {
            'fields': ('location_name', 'hometown_name')
        }),
        ('Additional', {
            'fields': ('bio', 'website', 'link')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
