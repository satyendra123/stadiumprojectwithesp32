import base64
from rest_framework import serializers
from .models import Match
from validation.models import(
    Sector,
    Ticket,
    AccreditationCard,
)


class MatchSerializer(serializers.ModelSerializer):
    team_1_icon_base64 = serializers.SerializerMethodField()
    team_2_icon_base64 = serializers.SerializerMethodField()

    class Meta:
        model = Match
        fields = '__all__'

    def validate(self, data):
        match_start_time_value = data.get('match_start_time')
        match_end_time_value = data.get('match_end_time')
        if isinstance(match_start_time_value, list):
            data['match_start_time'] = match_start_time_value[0]
        if isinstance(match_end_time_value, list):
            data['match_end_time'] = match_end_time_value[0]
        return data
    
    def get_team_1_icon_base64(self, obj):
        if obj.team_1_icon and hasattr(obj.team_1_icon, 'path'):
            with open(obj.team_1_icon.path, "rb") as image_file:
                return base64.b64encode(image_file.read()).decode("utf-8")
        return None

    def get_team_2_icon_base64(self, obj):
        if obj.team_2_icon and hasattr(obj.team_2_icon, 'path'):
            with open(obj.team_2_icon.path, "rb") as image_file:
                return base64.b64encode(image_file.read()).decode("utf-8")
        return None


class FileUploadSerializer(serializers.Serializer):
    file = serializers.FileField()


class TicketUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    match_id = serializers.CharField()
    is_test_ticket = serializers.CharField()


class AccredUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    file_type = serializers.CharField()


class SectorDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sector
        fields = '__all__'


class TicketDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ['id', 'ticket_code', 'match_id', 'sector_code', 'ticket_date', 'active', 'is_test_ticket', 'updated_at']
        read_only_fields = ['created_by', 'updated_by', 'created_at', 'updated_at']
        # fields = '__all__'


class AccredDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = AccreditationCard
        fields = ['id', 'accred_code', 'accred_type', 'sector_code','card_type', 'active', 'no_of_times_used', 'card_limit', 'updated_at']
        read_only_fields = ['created_by', 'updated_by', 'created_at', 'updated_at']
