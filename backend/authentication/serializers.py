from rest_framework import serializers
from .models import MachinePinVerify
from dj_rest_auth.registration.serializers import RegisterSerializer
from rest_framework import serializers


class MachinePinVerifySerializer(serializers.ModelSerializer):
    class Meta:
        model = MachinePinVerify
        fields = ["pin"]


class CustomRegisterSerializer(RegisterSerializer):
    first_name = serializers.CharField(max_length=30, required=True)
    last_name = serializers.CharField(max_length=30, required=True)

    def custom_signup(self, request, user):
        user.first_name = self.validated_data.get('first_name', '')
        user.last_name = self.validated_data.get('last_name', '')
        user.save()
