from django.db import models
from datetime import datetime


class MachinePinVerify(models.Model):
    id = models.AutoField(primary_key=True)
    pin = models.CharField(max_length=128, null=False, blank=False)
    created_at = models.DateTimeField(auto_now=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'machine_pin'
