from django.conf import settings
from django.db import models
from django.utils import timezone
import pytz

class Sector(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=128, null=True, blank=True)
    sector_code = models.CharField(max_length=120, default='')
    capacity = models.IntegerField()
    stand_name = models.CharField(max_length=512, null=True, blank=True)
    gate_sector = models.ForeignKey(
        'Gate',
        related_name='gate_sector',
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )
    subgate_sector = models.ForeignKey(
        'SubGate',
        related_name='subgate_sector',
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )
    active = models.BooleanField(default=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='sector_created',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='sector_updated',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'sector'


class AccredSector(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=256, null=True, blank=True)
    sector_code = models.CharField(max_length=64)
    sector_type = models.CharField(max_length=128, default='')
    gate_sectors = models.ManyToManyField(
        'Gate',
        related_name='gate_accred_sectors',
        blank=True
    )
    
    subgate_sectors = models.ManyToManyField(
        'SubGate',
        related_name='subgate_accred_sectors',
        blank=True
    )
    active = models.BooleanField(default=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='accred_sector_created',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='accred_sector_updated',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'accred_sector'

        indexes = [
            models.Index(fields=['sector_code'], name='idx_sector_code_accred')
        ]

        constraints = [
            models.UniqueConstraint(
                fields=['sector_code', 'sector_type'],
                name='unique_accred_code_sector'
            )
        ]



class Gate(models.Model):
    id = models.AutoField(primary_key=True)
    gate_id = models.CharField(max_length=64, unique=True, null=False, blank=False)
    gate_name = models.CharField(max_length=2048, null=False, blank=False)
    sub_gates_id = models.JSONField(null=True, blank=True)
    sectors_allowed = models.JSONField(null=True, blank=True)
    machines_connected = models.JSONField(null=True, blank=True)
    total_tickets = models.IntegerField()
    active = models.BooleanField(default=True)
    pavilion = models.ForeignKey(
        'Pavilion',
        related_name='gates',
        on_delete=models.CASCADE
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='gates_created',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='gates_updated',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'gate'


class SubGate(models.Model):
    id = models.AutoField(primary_key=True)
    subgate_id = models.CharField(max_length=64)
    subgate_name = models.CharField(max_length=2048)
    sectors_allowed = models.JSONField(null=True, blank=True)
    total_tickets = models.IntegerField()
    active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    subgate_gate = models.ForeignKey(
        'Gate',
        related_name='subgate_gate',
        on_delete=models.CASCADE,
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='subgate_created',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='subgates_updated',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    class Meta:
        db_table = 'sub_gate'


class Ticket(models.Model):
    id = models.AutoField(primary_key=True)
    ticket_code = models.CharField(max_length=128, null=False, blank=False)
    match_id = models.CharField(max_length=128, null=False, blank=False)

    sector_code = models.CharField(max_length=128, null=False, blank=False)
    ticket_date = models.DateTimeField()
    active = models.BooleanField(default=True)
    is_test_ticket = models.BooleanField(default=False)
    ticket_used = models.BooleanField(default=False)
    ticket_used_subgate = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='ticket_created',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='ticket_updated',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    class Meta:
        db_table = 'ticket'
        indexes = [
            models.Index(fields=['ticket_code'], name='idx_ticket_code')
        ]

        constraints = [
            models.UniqueConstraint(
                fields=['match_id', 'ticket_code', 'is_test_ticket'],
                name='unique_match_ticket_test'
            )
        ]


class AccreditationCard(models.Model):
    id = models.AutoField(primary_key=True)
    accred_code = models.CharField(max_length=128, null=False, blank=False)
    accred_type = models.CharField(max_length=64, null=False, blank=False)
    card_type = models.CharField(max_length=128, default='', null=False, blank=False)
    sector_code = models.CharField(max_length=64, default='')
    active = models.BooleanField(default=True)
    no_of_times_used = models.IntegerField(default=0)
    card_limit = models.IntegerField(default=10)
    sector_check = models.BooleanField(default=False)
    limit_check = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table='accreditation_card'

        indexes = [
            models.Index(fields=['accred_code'], name='idx_accred_code')
        ]

        constraints = [
            models.UniqueConstraint(
                fields=['accred_code', 'accred_type'],
                name='unique_accred_code'
            )
        ]


class AccessTypeTicket(models.IntegerChoices):
        UNKNOWN = 0, "Unknown"
        VALID = 1, "Valid"
        ALREADY_USED = 2, "Already_used"
        INVALID = 3, "Invalid"
        WRONG_GATE = 4, "Wrong_gate"


class TicketAccessLog(models.Model):
    id = models.AutoField(primary_key=True)
    ticket_qr_code = models.CharField(max_length=128, null=False, blank=False)
    device_ip = models.CharField(max_length=2048, null=False, blank=False, default='')
    access_type = models.IntegerField(choices=AccessTypeTicket.choices, default=AccessTypeTicket.UNKNOWN)
    device_scan = models.BooleanField(default=True)
    sub_device_scan = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table='ticket_access_log'
        indexes = [
            models.Index(fields=['ticket_qr_code'], name='idx_ticket_qr_code')
        ]


class AccessTypeCard(models.IntegerChoices):
        UNKNOWN = 0, "Unknown"
        VALID = 1, "Valid"
        LIMIT_USED = 2, "Limit_used"
        BLOCKED = 3, "Blocked"
        WRONG_GATE = 4, "Wrong_gate"


class AccreditationCardAccessLog(models.Model):
    id = models.AutoField(primary_key=True)
    accred_code = models.CharField(max_length=128, default='', null=False, blank=False)
    card_type = models.CharField(max_length=128, default='')
    device_ip = models.CharField(max_length=2048, null=False, blank=False, default='')
    access_type = models.IntegerField(choices=AccessTypeCard.choices, default=AccessTypeCard.UNKNOWN)
    device_scan = models.BooleanField(default=True)
    sub_device_scan = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table='accreditation_card_access_log'


class StadiumBasicDetails(models.Model):
    id = models.AutoField(primary_key=True)
    stadium_name = models.CharField(max_length=1024)
    issuer_code = models.CharField(max_length=8)
    location_code = models.CharField(max_length=8)
    discount_code = models.CharField(max_length=8)
    ticket_type = models.CharField(max_length=8)
    event_code = models.CharField(max_length=32, default='')
    detail_type = models.CharField(max_length=32, default='ticket')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'stadium_basic_details'


class Pavilion(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=2048, null=False, blank=False)
    number_of_gates = models.IntegerField()
    capacity = models.IntegerField()
    active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='pavilions_created',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='pavilions_updated',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    class Meta:
        db_table = 'pavilion'


class Machine(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=2048, null=False, blank=False)
    active = models.BooleanField(default=True)
    gate = models.ForeignKey(
        'Gate',
        related_name='machine_gate',
        on_delete=models.CASCADE
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='machine_created',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='machine_updated',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'machine'


class SubMachine(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=2048, null=False, blank=False)
    active = models.BooleanField(default=True)
    sub_gate = models.ForeignKey(
        'SubGate',
        related_name='sub_machine_gate',
        on_delete=models.CASCADE
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='sub_machine_created',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='sub_machine_updated',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'sub_machine'


class Device(models.Model):
    id = models.AutoField(primary_key=True)
    device_name = models.CharField(max_length=2048, null=False, blank=False)
    device_ip = models.CharField(max_length=2048, null=False, blank=False, default='')
    active = models.BooleanField(default=True)
    device_machine = models.ForeignKey(
        'Machine',
        related_name='device_machine',
        on_delete=models.CASCADE
    )
    pin_lock = models.BooleanField(default=False)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='sub_device_created',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='sub_device_updated',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'device'


class SubDevice(models.Model):
    id = models.AutoField(primary_key=True)
    sub_device_name = models.CharField(max_length=2048, null=False, blank=False)
    sub_device_ip = models.CharField(max_length=2048, null=False, blank=False, default='')
    active = models.BooleanField(default=True)
    device_sub_machine = models.ForeignKey(
        'SubMachine',
        related_name='device_machine',
        on_delete=models.CASCADE
    )
    pin_lock = models.BooleanField(default=False)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='device_created',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='device_updated',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'sub_device'
