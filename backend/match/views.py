from django.shortcuts import render
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from datetime import datetime

from .serializers import(
    MatchSerializer, 
    TicketUploadSerializer,
    SectorDataSerializer,
    TicketDataSerializer,
    AccredUploadSerializer,
    AccredDataSerializer,
    FileUploadSerializer
)
from validation.models import Sector, Gate, SubGate, Device
from .models import Match
from stadium_service.serializers import StadiumBasicDetailsSerializer

import pandas as pd
from io import BytesIO


class UploadSectorGateSubGateData(APIView):
    def post(self, request, *args, **kwargs):
        serializer = FileUploadSerializer(data=request.data)
        if serializer.is_valid():
            file = serializer.validated_data['file']
            df = pd.read_excel(BytesIO(file.read()), engine='openpyxl', converters={'Sector Code': str, 'INNER GATE': str, 'CAPACITY': int}, na_values=[''])
            df = df.convert_dtypes().where(pd.notnull(df), None)
            data = df.to_dict(orient='records')
            sectors_data = list()
            gates_data = dict()
            subgates_data = dict()

            for record in data:
                temp_sector_data_dict = dict()
                if '|' in record['INNER GATE']:
                    gate_and_sub_gate = record['INNER GATE'].split('|')
                    temp_sector_data_dict['gate'] =  gate_and_sub_gate[0].strip()
                    temp_sector_data_dict['sub_gate'] = gate_and_sub_gate[1].strip()
                else:
                    gate_and_sub_gate = record['INNER GATE']
                    temp_sector_data_dict['gate'] = gate_and_sub_gate

                temp_sector_data_dict['name'] = record['Sector Code']
                temp_sector_data_dict['capacity'] = record['CAPACITY'] or 0
                temp_sector_data_dict['stand_name'] = record['STAND']
                sectors_data.append(temp_sector_data_dict)
                if temp_sector_data_dict['name']:
                    Sector.objects.update_or_create(name=temp_sector_data_dict['name'],defaults=temp_sector_data_dict)
                else:
                    Sector.objects.create(**temp_sector_data_dict)
                
                gate_data = gates_data.get(temp_sector_data_dict['gate'], {})
                if not gate_data:
                    gates_data[temp_sector_data_dict['gate']] = {}

                gate_capacity = gate_data.get('capacity', 0)
                gate_capacity += temp_sector_data_dict['capacity']

                try:
                    gates_data[temp_sector_data_dict['gate']]['machines'].extend(record['Device ID'].split(','))
                except:
                    gates_data[temp_sector_data_dict['gate']]['machines'] = []
                    gates_data[temp_sector_data_dict['gate']]['machines'].extend(record['Device ID'].split(','))

                if temp_sector_data_dict.get('sub_gate'):
                    # handling subgate for gate
                    gate_sub_gates = gate_data.get('sub_gates', [])
                    gate_sub_gates.append(temp_sector_data_dict['sub_gate'])
                    gates_data[temp_sector_data_dict['gate']]['sub_gates'] = gate_sub_gates

                    #handling sub gate information
                    sub_gate_data = subgates_data.get(temp_sector_data_dict.get('sub_gate'), {})
                    if not sub_gate_data:
                        subgates_data[temp_sector_data_dict.get('sub_gate')] = {}
                    if temp_sector_data_dict.get('name') and temp_sector_data_dict.get('name').lower() != 'notapplicable':
                        sector_codes = sub_gate_data.get('sectors', [])
                        sector_codes.append(temp_sector_data_dict.get('name'))
                        subgates_data[temp_sector_data_dict['sub_gate']]['sectors'] = sector_codes
                    capacity_sub_gate = sub_gate_data.get('total_tickets', 0)
                    capacity_sub_gate += temp_sector_data_dict['capacity']
                    subgates_data[temp_sector_data_dict.get('sub_gate')]['total_tickets'] = capacity_sub_gate                 

                    
                
                if temp_sector_data_dict.get('name') and temp_sector_data_dict.get('name').lower() != 'notapplicable':
                    sector_codes = gate_data.get('sectors', [])
                    sector_codes.append(temp_sector_data_dict.get('name'))
                    gates_data[temp_sector_data_dict['gate']]['sectors'] = sector_codes

                gates_data[temp_sector_data_dict['gate']]['capacity'] = gate_capacity

            device_information_dict = dict()
            for gate_data_key, gate_data_value in gates_data.items():
                print(gate_data_key)
                temp_gates_data_dict = dict()
                temp_gates_data_dict['gate_id'] = gate_data_key
                temp_gates_data_dict['sub_gates_id'] = list(set(gate_data_value.get('sub_gates', [])))
                temp_gates_data_dict['total_tickets'] = gate_data_value.get('capacity',0)
                temp_gates_data_dict['sectors_allowed'] = gate_data_value.get('sectors', [])
                temp_gates_data_dict['machines_connected'] = list(set(gate_data_value.get('machines', [])))
                for machine in gate_data_value.get('machines', []):
                    try:
                        device_information_dict[machine].append(gate_data_key)
                    except:
                        device_information_dict[machine] = []
                        device_information_dict[machine].append(gate_data_key)

                Gate.objects.update_or_create(gate_id=gate_data_key, defaults=temp_gates_data_dict)
            
            for subgate_data_key, subgate_data_value in subgates_data.items():
                subgate_data_dict = dict()
                subgate_data_dict['subgate_id'] = subgate_data_key
                subgate_data_dict['sectors_allowed'] = subgate_data_value['sectors']
                subgate_data_dict['total_tickets'] = subgate_data_value['total_tickets']
                SubGate.objects.update_or_create(subgate_id=subgate_data_key, defaults=subgate_data_dict)
            
            for device_id, gates_allowed in device_information_dict.items():
                device_data_dict = dict()
                device_data_dict['device_id'] = device_id
                device_data_dict['gates_connected'] = list(set(gates_allowed))
                device_data_dict['updated_at'] = datetime.now()
                Device.objects.update_or_create(device_id=device_id, defaults=device_data_dict)
 
            return Response({"status": "OK", "message": "Data created / updated successfully"}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MatchDetailAPIView(APIView):
    def get(self, request, *args, **kwargs):
        try:
            match = Match.objects.order_by('-match_start_time').first()
        except Match.DoesNotExist:
            return Response({"error": "Match not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = MatchSerializer(match)
        return Response(serializer.data, status=status.HTTP_200_OK)


class MatchesDetailAPIView(APIView):
    def get(self, request, *args, **kwargs):
        try:
            match = Match.objects.filter(status=1)
        except Match.DoesNotExist:
            return Response({"error": "Match not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = MatchSerializer(match, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class MatchAPIView(APIView):
    def get(self, request, *args, **kwargs):
        try:
            match = Match.objects.get(id=kwargs['id'])
        except Match.DoesNotExist:
            return Response({"error": "Match not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = MatchSerializer(match)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    def delete(self, request, *args, **kwargs):
        try:
            match = Match.objects.get(id=kwargs['id'])
        except Match.DoesNotExist:
            return Response({"error": "Match not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = MatchSerializer(match)
        return Response({"message": "match successfully deleted", "status": "OK"}, status=status.HTTP_200_OK)




class MatchViewSet(APIView):
    queryset = Match.objects.all()
    serializer_class = MatchSerializer

    def get(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        match_id = kwargs.get('id')
        if match_id:
            try:
                match = Match.objects.get(id=match_id)
                serializer = self.serializer_class(match)
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Match.DoesNotExist:
                return Response({"error": "Match not found"}, status=status.HTTP_404_NOT_FOUND)
        else:
            machines = Match.objects.all()
            serializer = self.serializer_class(machines, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        serializer = self.serializer_class(data=request.data)
        if serializer.is_valid():
            _ = serializer.save(
                created_by=request.user,
                updated_by=request.user
            )
            response = {
                "status": "success",
                "msg": "Match created successfully",
            }
            return Response(response, status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        match_id = kwargs.get('id')
        if not match_id:
            return Response({"error": "ID is required for updating a Match"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            machine = Match.objects.get(id=match_id)
        except Match.DoesNotExist:
            return Response({"error": "Match not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.serializer_class(machine, data=request.data, partial=True)
        if serializer.is_valid():
            match = serializer.save(updated_by=request.user)
            return Response({
                "status": "success",
                "msg": "Match updated successfully",
            }, status=status.HTTP_200_OK)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        match_id = kwargs.get('id')
        if not match_id:
            return Response({"error": "ID is required for deleting a match"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            match = Match.objects.get(id=match_id)
            match.delete()
            return Response({
                "status": "success",
                "msg": "Match deleted successfully",
            }, status=status.HTTP_200_OK)
        except Match.DoesNotExist:
            return Response({"error": "Match not found"}, status=status.HTTP_404_NOT_FOUND)


class LatestMatchViewSet(APIView):
    queryset = Match.objects.all()
    serializer_class = MatchSerializer

    def get(self, request, *args, **kwargs):
        try:
            match = Match.objects.filter(status=True).order_by('-updated_at').first()
            serializer = self.serializer_class(match)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Match.DoesNotExist:
            return Response({"error": "Match not found"}, status=status.HTTP_404_NOT_FOUND)


class MatchCreateView(APIView):
    def post(self, request, *args, **kwargs):
        # The request.data will automatically handle the multipart form data
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        serializer = MatchSerializer(data=request.data)

        if serializer.is_valid():
            # check for existing data.
            validated_data = serializer.validated_data
            team_1_icon = validated_data.pop('team_1_icon')
            team_2_icon = validated_data.pop('team_2_icon')
            if Match.objects.filter(**validated_data).exists():
                return Response({'detail': 'Match with these details already exists.'}, status=status.HTTP_400_BAD_REQUEST)
            validated_data['team_1_icon'] = team_1_icon
            validated_data['team_2_icon'] = team_2_icon
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UploadTicketData(APIView):
    def post(self, request, *args, **kwargs):

        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        serializer = TicketUploadSerializer(data=request.data)
        is_test_ticket = False
        if serializer.is_valid():
            file = serializer.validated_data['file']
            is_test_ticket = serializer.validated_data['is_test_ticket']
            match_id = serializer.validated_data['match_id']
            match = Match.objects.filter(match_id=match_id).first()
            if not match:
                return Response({"message": "No match present with shared match_id"}, status=status.HTTP_400_BAD_REQUEST)
            match_start_time = match.entry_start_time
            # if not match_id:
            #     return Response({"message": "No active match present to upload ticket data"}, status=status.HTTP_400_BAD_REQUEST)
            df = pd.read_csv(BytesIO(file.read()), converters={'item_name': str, 'barcode': str, 'sector': str}, na_values=[''])
            df = df.convert_dtypes().where(pd.notnull(df), None)
            tickets = df.to_dict(orient='records')
            ticket_data_dict = list()
            ticket_missing_data = dict()
            for ticket in tickets:
                if ticket["sector"] in ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']:
                    ticket['sector'] = "0" + ticket['sector']
                try:
                    ticket_data_dict.append({
                    "match_id": match_id,
                    "ticket_date": match_start_time,
                    "ticket_code": ticket["barcode"],
                    "sector_code": ticket["sector"],
                    "created_by": request.user,
                    "updated_by": request.user,
                    'is_test_ticket': is_test_ticket
                    })
                except:
                    ticket_missing_data.append(ticket)
            serailzier_data = TicketDataSerializer(data=ticket_data_dict, many=True)
            if serailzier_data.is_valid():
                
                serailzier_data.save()
            
                return Response({
                    "tickets_updated": len(ticket_data_dict),
                    "tickets_failed": len(ticket_missing_data)
                    }, 
                    status=status.HTTP_201_CREATED
                )
            else:
                return Response({
                    "msg": "ticket data creation/updation failed",
                    "error": serailzier_data.errors
                    }, 
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
        
        else:
            return Response({}, status=status.HTTP_400_BAD_REQUEST)


# class UploadAccredData(APIView):
#     def post(self, request, *args, **kwargs):

#         if not request.user.is_authenticated:
#             return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

#         serializer = AccredUploadSerializer(data=request.data)
#         if serializer.is_valid():
#             file = serializer.validated_data['file']
#             file_type = serializer.validated_data['file_type']
#             df = pd.read_excel(BytesIO(file.read()), converters={'ISSUER': str, 'LOCATION': str, 'DISCOUNT': str, 'EVENT': str, 'item_name': str, 'Card type': str, 'UNIQUEID-FROM': str, 'UNIQUEID-TO': str, 'sector': str}, na_values=[''])
#             df = df.convert_dtypes().where(pd.notnull(df), None)
#             accred_data = df.to_dict(orient='records')
#             accred_data_list = list()
#             stadium_details = {
#                 "stadium_name": "Maharaja Yajuvendra",
#                 "issuer_code": accred_data[0]['ISSUER'],
#                 "location_code": accred_data[0]['LOCATION'],
#                 "discount_code": accred_data[0]['DISCOUNT'],
#                 "event_code": accred_data[0]['EVENT'],
#                 "detail_type": file_type,
#                 "ticket_type": "accred"

#             }
#             for data in accred_data:
#                 card_type = data.get('Card type', '')
#                 sector_code = data['SECTOR']
#                 start_num = int(data['UNIQUEID-FROM'])
#                 end_num = int(data['UNIQUEID-TO'])
#                 for ticket in range(start_num, end_num + 1):
#                     accred_data_list.append({
#                         "accred_code": f"{ticket:022d}",
#                         "accred_type": file_type,
#                         "card_type": card_type,
#                         "sector_code": sector_code,
#                     })

#             serailzier_data = AccredDataSerializer(data=accred_data_list, many=True)
#             if serailzier_data.is_valid():
#                 serailzier_data.save()
#                 serializer_data_accred_details = StadiumBasicDetailsSerializer(data=stadium_details)
#                 if serializer_data_accred_details.is_valid():
#                     serializer_data_accred_details.save()
#                     return Response({
#                         "accred_updated": len(accred_data_list)
#                         }, 
#                         status=status.HTTP_201_CREATED
#                     )
#                 else:
#                     return Response({}, status=status.HTTP_400_BAD_REQUEST)
#         else:
#             return Response({}, status=status.HTTP_400_BAD_REQUEST)


class UploadAccredData(APIView):
    def post(self, request, *args, **kwargs):

        # if not request.user.is_authenticated:
        #     return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        serializer = AccredUploadSerializer(data=request.data)
        if serializer.is_valid():
            file = serializer.validated_data['file']
            file_type = serializer.validated_data['file_type']
            # df = pd.read_excel(BytesIO(file.read()), converters={'ISSUER': str, 'LOCATION': str, 'DISCOUNT': str, 'EVENT': str, 'item_name': str, 'Card type': str, 'UNIQUEID-FROM': str, 'UNIQUEID-TO': str, 'sector': str}, na_values=[''])
            df = pd.read_excel(BytesIO(file.read()), converters={'ISSUER': str, 'LOCATION': str, 'DISCOUNT': str, 'EVENT': str, 'Card type': str, 'Barcode': str, 'SECTOR': str}, na_values=[''])
            df = df.convert_dtypes().where(pd.notnull(df), None)
            accred_data = df.to_dict(orient='records')
            accred_data_list = list()
            stadium_details = {
                "stadium_name": "Maharaja Yajuvendra",
                "issuer_code": accred_data[0]['ISSUER'],
                "location_code": accred_data[0]['LOCATION'],
                "discount_code": accred_data[0]['DISCOUNT'],
                "event_code": accred_data[0]['EVENT'],
                "detail_type": file_type,
                "ticket_type": "accred"

            }
            for data in accred_data:
                sector_code = data['SECTOR']
                card_type = data.get('Card type', 'NA')
                bar_code = data.get('Barcode')
                accred_data_list.append({
                    "accred_code": bar_code,
                    "accred_type": file_type,
                    "card_type": card_type,
                    "sector_code": sector_code,
                })

            serailzier_data = AccredDataSerializer(data=accred_data_list, many=True)
            if serailzier_data.is_valid():
                serailzier_data.save()
                serializer_data_accred_details = StadiumBasicDetailsSerializer(data=stadium_details)
                if serializer_data_accred_details.is_valid():
                    serializer_data_accred_details.save()
                    return Response({
                        "accred_updated": len(accred_data_list)
                        }, 
                        status=status.HTTP_201_CREATED
                    )
                else:
                    return Response({}, status=status.HTTP_400_BAD_REQUEST)
        else:
            return Response({}, status=status.HTTP_400_BAD_REQUEST)
