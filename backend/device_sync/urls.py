
from django.urls import path
from . import views
 
urlpatterns = [
    path('device/', views.device_configuration, name='device-data'),
    path('offline/data', views.sync_offline_device_data, name='sync-offline-device-data')
]
