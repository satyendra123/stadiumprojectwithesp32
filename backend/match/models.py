from django.db import models
from django.conf import settings

# Create your models here.

class Match(models.Model):
    id = models.AutoField(primary_key=True)
    match_type = models.CharField(max_length=128, blank=True, null=True)
    match_id = models.CharField(max_length=128)
    team_1_name = models.CharField(max_length=512)
    team_2_name = models.CharField(max_length=512)
    team_1_icon = models.ImageField(upload_to='images/')
    team_2_icon = models.ImageField(upload_to='images/')
    match_start_time = models.DateTimeField()
    match_end_time = models.DateTimeField()
    entry_start_time = models.DateTimeField()
    status = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now=True)
    updated_at = models.DateTimeField(auto_now=True)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='match_created',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='match_updated',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )


    class Meta:
        db_table = 'match'
