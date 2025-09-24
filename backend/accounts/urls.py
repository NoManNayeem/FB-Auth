from django.urls import path
from .views import FacebookTokenLoginView, MeView

urlpatterns = [
    path('facebook/token/', FacebookTokenLoginView.as_view(), name='facebook-token-login'),
    path('me/', MeView.as_view(), name='me'),
]

