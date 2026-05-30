from rest_framework import serializers
from .models import Pavilion, Gate, Machine, SubGate, SubMachine, Device, SubDevice, Sector, AccredSector, TicketAccessLog, AccreditationCardAccessLog

class PavilionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pavilion
        fields = ['id', 'name', 'capacity', 'number_of_gates', 'active', 'created_at', 'updated_at']
        read_only_fields = ['created_by', 'updated_by', 'created_at', 'updated_at']


class GateSerializer(serializers.ModelSerializer):
    pavilion_name = serializers.CharField(source='pavilion.name', read_only=True)
    gate_id = serializers.CharField(required=True)
    gate_name = serializers.CharField(required=True) 

    class Meta:
        model = Gate
        fields = ['pavilion_name', 'pavilion', 'id', 'gate_id', 'gate_name', 'sub_gates_id', 'sectors_allowed', 'machines_connected', 'total_tickets', 'active', 'updated_at']
        read_only_fields = ['created_by', 'updated_by', 'created_at', 'updated_at']


class SubGateSerializer(serializers.ModelSerializer):
    subgate_id = serializers.CharField(required=True)
    subgate_name = serializers.CharField(required=True) 

    class Meta:
        model = SubGate
        fields = ['id', 'subgate_id', 'subgate_name', 'sectors_allowed', 'total_tickets', 'active', 'subgate_gate', 'updated_at']
        read_only_fields = ['created_by', 'updated_by', 'created_at', 'updated_at']


class MachineSerializer(serializers.ModelSerializer):
    gate_name = serializers.CharField(source='gate.gate_name', read_only=True)

    class Meta:
        model = Machine
        fields = ['id', 'name', 'active', 'gate', 'gate_name', 'updated_at']
        read_only_fields = ['created_by', 'updated_by', 'created_at', 'updated_at']


class SubMachineSerializer(serializers.ModelSerializer):
    sub_gate_name = serializers.CharField(source='sub_gate.subgate_name', read_only=True)

    class Meta:
        model = SubMachine
        fields = ['id', 'name', 'active', 'sub_gate', 'sub_gate_name', 'updated_at']
        read_only_fields = ['created_by', 'updated_by', 'created_at', 'updated_at']


class DeviceSerializer(serializers.ModelSerializer):
    machine_name = serializers.CharField(source='device_machine.name', read_only=True)

    class Meta:
        model = Device
        fields = ['id', 'device_name', 'device_ip', 'active', 'device_machine', 'machine_name', 'pin_lock', 'updated_at']
        read_only_fields = ['created_by', 'updated_by', 'created_at', 'updated_at']


class SubDeviceSerializer(serializers.ModelSerializer):
    sub_machine_name = serializers.CharField(source='device_sub_machine.name', read_only=True)

    class Meta:
        model = SubDevice
        fields = ['id', 'sub_device_name','sub_device_ip', 'active', 'device_sub_machine', 'sub_machine_name', 'pin_lock', 'updated_at']
        read_only_fields = ['created_by', 'updated_by', 'created_at', 'updated_at']


class SectorSerializer(serializers.ModelSerializer):
    sector_gate_name = serializers.CharField(source='gate_sector.gate_name', read_only=True)
    sector_sub_gate_name = serializers.CharField(source='subgate_sector.subgate_name', read_only=True)

    class Meta:
        model = Sector
        fields = ['id', 'name', 'capacity', 'sector_code', 'stand_name', 'gate_sector', 'subgate_sector', 'active', 'updated_at', 'sector_gate_name', 'sector_sub_gate_name']
        read_only_fields = ['created_by', 'updated_by', 'created_at', 'updated_at']


class AccredSectorSerializer(serializers.ModelSerializer):
    gate_sectors = serializers.PrimaryKeyRelatedField(
        queryset=Gate.objects.all(), many=True
    )
    subgate_sectors = serializers.PrimaryKeyRelatedField(
        queryset=SubGate.objects.all(), many=True
    )

    class Meta:
        model = AccredSector
        fields = '__all__'
        read_only_fields = ['created_by', 'updated_by', 'created_by', 'updated_at']


class TicketAccessLogSerializer(serializers.ModelSerializer):

    class Meta:
        model = TicketAccessLog
        fields = ['id', 'ticket_qr_code', 'device_ip', 'access_type', 'device_scan', 'sub_device_scan', 'updated_at']


class AccreditationCardAccessLogSerializer(serializers.ModelSerializer):

    class Meta:
        model = AccreditationCardAccessLog
        fields = ['id', 'accred_code', 'device_ip', 'access_type', 'device_scan', 'sub_device_scan', 'card_type','updated_at']


class AccreditationCardAccessLogSerializerReport(serializers.Serializer):
    accred_code = serializers.CharField()
    count = serializers.IntegerField()
    updated_at = serializers.DateTimeField()
    # latest_card_type = serializers.CharField()
