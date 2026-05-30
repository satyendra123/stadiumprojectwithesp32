from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from .serializers import StadiumBasicDetailsSerializer
from validation.models import StadiumBasicDetails


class StadiumBasicDetail(APIView):

    def get(self, request, *args, **kwargs):
        try:
            stadium_details = StadiumBasicDetails.objects.all()
        except StadiumBasicDetails.DoesNotExist:
            return Response({"error": "Stadium Basic Details not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = StadiumBasicDetailsSerializer(stadium_details, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


    def post(self, request, *args, **kwargs):
        serializer = StadiumBasicDetailsSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
