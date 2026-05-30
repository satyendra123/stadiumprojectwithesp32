from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from .serializers import MachinePinVerifySerializer
from .models import MachinePinVerify
from dj_rest_auth.registration.views import RegisterView
from authentication.serializers import CustomRegisterSerializer

class PinVerifyView(APIView):
    serqueryset = MachinePinVerify.objects.all()
    serializer_class = MachinePinVerifySerializer

    def get(self, request, *args, **kwargs):
        try:
            machine_pin = MachinePinVerify.objects.first()
        except MachinePinVerify.DoesNotExist:
            return Response({"error": "Machine Pin not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = MachinePinVerifySerializer(machine_pin)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data)
        if serializer.is_valid():
            machine_pin = serializer.save()
            response = {
                "status": "success",
                "msg": "Machine Pin created successfully",
            }
            return Response(response, status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CustomRegisterView(RegisterView):
    serializer_class = CustomRegisterSerializer
