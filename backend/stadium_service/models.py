from django.db import models
from datetime import datetime

# Create your models here.

class StadiumBasicDetails(models.Model):
    id = models.AutoField(primary_key=True)
    issuer_code = models.CharField(max_length=8)
    location_code = models.CharField(max_length=8)
    created_at = models.DateTimeField(auto_now=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'stadium_basic_details'
