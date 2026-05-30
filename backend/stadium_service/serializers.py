from rest_framework import serializers
from validation.models import StadiumBasicDetails


class StadiumBasicDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = StadiumBasicDetails
        fields = '__all__'