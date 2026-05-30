from django.shortcuts import render
from datetime import datetime, timedelta
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from pytz import timezone, UTC
from .models import (
    Pavilion,
    Gate,
    Machine,
    SubGate,
    SubMachine,
    Device,
    SubDevice,
    Ticket,
    Sector,
    TicketAccessLog,
    AccredSector,
    AccreditationCardAccessLog,
    AccreditationCard,
)

from django.db.models import Count
from django.utils import timezone

from .serializers import (
    PavilionSerializer,
    GateSerializer,
    MachineSerializer,
    SubGateSerializer,
    SubMachineSerializer,
    DeviceSerializer,
    SubDeviceSerializer,
    SectorSerializer,
    AccredSectorSerializer,
    AccreditationCardAccessLogSerializer,
    TicketAccessLogSerializer,
    AccreditationCardAccessLogSerializerReport,
)
from match.models import Match
from django.db.models import Count

from match.serializers import TicketDataSerializer
from django.db.models import Count, Max

import io
from openpyxl import Workbook
from django.http import HttpResponse

class DeviceHealthView(APIView):
    serializer_class = DeviceSerializer

    def post(self, request, *args, **kwargs):
        request_data = request.data
        device_id = request_data.get("device_id", "")
        if device_id:
            try:
                device = Device.objects.get(device_ip=device_id,active=True)
                serializer = self.serializer_class(device)
                serializer_data = serializer.data
                serializer_data['status'] = 'success'
                return Response(serializer_data, status=status.HTTP_200_OK)
            except Device.DoesNotExist:
                return Response({"status": "error", "msg": "Device not active"}, status=status.HTTP_404_NOT_FOUND)


class DeviceConfigurationView(APIView):
    serializer_class = TicketDataSerializer

    def post(self, request, *args, **kwargs):
        request_data = request.data

        card_type = request_data.get("card_type", "ticket")
        device_id = request_data.get("device_id", "")
        ticket_type = request_data.get("ticket_type", "")

        if ticket_type.lower() not in ("ticket", "accredition"):
            return Response(
                {"status": "fail", "message": "wrong ticket type sent"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        data_in_db = Device.objects.filter(device_ip=device_id).first()

        if not data_in_db:
            response_dict = {
                "msg": "device not found"
            }
        else:
            machine_id = data_in_db.device_machine_id
            machine_data = Machine.objects.filter(id=machine_id).first()
            gate_id = machine_data.gate_id
            all_sector_data = Sector.objects.filter(gate_sector_id=gate_id)
            sectors_allowed = list()
            for sector_data in all_sector_data:
                sectors_allowed.append(sector_data.sector_code)
            ticket_data = Ticket.objects.filter(sector_code__in=sectors_allowed)
            serializer = self.serializer_class(ticket_data, many=True)
            ticket_data = serializer.data
            response_dict = {}
            response_dict['device_id'] = device_id
            response_dict["ticket_type"] = "ticket"
            ticket_list = list()
            for ticket in ticket_data:
                ticket_list.append(ticket["ticket_code"])
            response_dict["codes"] = ticket_list


        return Response(response_dict)


@api_view(['GET'])
def device_configuration(request, device_id, ticket_type, page_number):

    card_type = request.GET.get('card_type', 'ticket')

    if ticket_type.lower() not in ('ticket', 'accredition'):
        return Response({"status": "fail", "message": "wrong ticket type sent"}, status=status.HTTP_400_BAD_REQUEST)
    
    if ticket_type.lower() == 'ticket':
        response_dict = {
            "device_id": device_id,
            "ticket_type": "ticket",
            "codes": [
                "2603101215000200001407",
                "2603101215000200001408",
                "2603101215000200001409",
                "2603101215000200001410",
                "2603101215000200001411",
                "2603101215000200001412",
                "2603101215000200001413",
            ],
        }
    elif ticket_type == "accredition":
        response_dict = {
            "device_id": device_id,
            "ticket_type": "accredition",
            "card_type": card_type,
            "codes": [
                "2603101215000200001413",
                "2603101215000200001414",
                "2603101215000200001415",
                "2603101215000200001416",
                "2603101215000200001417",
                "2603101215000200001418",
                "2603101215000200001419",
                "2603101215000200001420",
                "2603101215000200001421",
            ],
        }

    return Response(response_dict)

class ValidateTicketOrAccred(APIView):
    def post(self, request, *args, **kwargs):

        request_data = request.data

        if not request_data.get('qr_code') or not request_data.get('machine_ip'):
            return Response(
                {"status": "failed", "message": "UNKOWN TICKET"},
                status.HTTP_200_OK
            )

        if request_data['qr_code'].startswith('26'):
            # case of ticket. ticket code starts with 26 - issuer_id
            sectors_allowed = list()
            ticket = Ticket.objects.filter(ticket_code=request_data.get("qr_code"), active=True).first()
            data_in_db = Device.objects.filter(device_ip=request_data['machine_ip']).first()
            match = Match.objects.filter(status=True).order_by('-updated_at').first()
            if match:
                match_id_check = match.match_id
            else:
                match_id_check = ''
            if not data_in_db:
                # sub device case.
                data_in_db_sub_device = SubDevice.objects.filter(sub_device_ip=request_data['machine_ip']).first()

                if not data_in_db_sub_device:
                    response_dict = {"msg": "device not found"}
                    return Response(response_dict,status.HTTP_200_OK)

                sub_machine_id = data_in_db_sub_device.device_sub_machine_id
                sub_machine_data = SubMachine.objects.filter(id=sub_machine_id).first()
                sub_gate_id = sub_machine_data.sub_gate_id
                all_sector_data = Sector.objects.filter(subgate_sector_id=sub_gate_id)
                for sector_data in all_sector_data:
                    sectors_allowed.append(sector_data.sector_code)

                if ticket is None:
                    response = {
                        "status": "failed",
                        "ticket": "invalid",
                        "msg": "Unknown Ticket",
                        "sectorcode": "not applicable"
                    }
                    TicketAccessLog.objects.create(
                        ticket_qr_code=request_data.get("qr_code"),
                        device_ip=request_data.get('machine_ip', ''),
                        access_type=0,
                        device_scan=0,
                        sub_device_scan=1
                    )
                elif ticket.match_id != match_id_check:
                    response = {
                        "status": "failed",
                        "ticket": "invalid",
                        "msg": "Unknown Ticket",
                        "sectorcode": "not applicable"
                    }
                    TicketAccessLog.objects.create(
                        ticket_qr_code=request_data.get("qr_code"),
                        device_ip=request_data.get('machine_ip', ''),
                        access_type=0,
                        device_scan=0,
                        sub_device_scan=1
                    )
                elif ticket.ticket_used_subgate:
                    # ist = timezone("Asia/Kolkata")
                    response = {
                        "did": request_data['machine_ip'],
                        # "entrydt": ticket.updated_at.replace(tzinfo=UTC).astimezone(ist).strftime("%Y-%m-%d %H:%M"),
                        "entrydt": (ticket.updated_at + timedelta(hours=5, minutes=30)).strftime("%Y-%m-%d %H:%M"),
                        "status": "failed",
                        "ticket": "already_used",
                        "msg": "Ticket Already Used",
                        "sectorcode": ticket.sector_code
                    }
                    TicketAccessLog.objects.create(
                        ticket_qr_code=ticket.ticket_code,
                        device_ip=request_data.get('machine_ip', ''),
                        access_type=2
                    )
                else:
                    if not ticket.sector_code in sectors_allowed:
                        response = {
                        "status": "failed",
                        "ticket": "wrong_gate_entry",
                        "msg": "Wrong Gate Entry",
                        "ticketfor": "ticket",
                        "sectorcode": ticket.sector_code
                        }
                        TicketAccessLog.objects.create(
                            ticket_qr_code=ticket.ticket_code,
                            device_ip=request_data.get('machine_ip', ''),
                            access_type=4,
                            device_scan=0,
                            sub_device_scan=1
                        )
                    
                    else:
                        ticket.ticket_used = True
                        ticket.ticket_used_subgate = True
                        ticket.updated_at = datetime.now()
                        ticket.save(update_fields=["ticket_used", "updated_at", "ticket_used_subgate"])
                        response = {
                        "status": "success",
                        "ticket": "valid",
                        "msg": "Please Enter",
                        "ticketfor": "ticket",
                        "sectorcode": ticket.sector_code
                        }

                        TicketAccessLog.objects.create(
                            ticket_qr_code=ticket.ticket_code,
                            device_ip=request_data.get('machine_ip', ''),
                            access_type=1,
                            device_scan=0,
                            sub_device_scan=1
                        )
            else: 
                machine_id = data_in_db.device_machine_id
                machine_data = Machine.objects.filter(id=machine_id).first()
                gate_id = machine_data.gate_id
                all_sector_data = Sector.objects.filter(gate_sector_id=gate_id)
                for sector_data in all_sector_data:
                    sectors_allowed.append(sector_data.sector_code)
                if ticket is None:
                    TicketAccessLog.objects.create(
                        ticket_qr_code=request_data.get("qr_code"),
                        device_ip=request_data.get('machine_ip', ''),
                        access_type=0
                    )
                    response = {
                        "status": "failed",
                        "ticket": "invalid",
                        "msg": "Unknown Ticket",
                        "sectorcode": "not applicable"
                    }
                elif ticket.match_id != match_id_check:
                    response = {
                        "status": "failed",
                        "ticket": "invalid",
                        "msg": "Unknown Ticket",
                        "sectorcode": "not applicable"
                    }
                    TicketAccessLog.objects.create(
                        ticket_qr_code=request_data.get("qr_code"),
                        device_ip=request_data.get('machine_ip', ''),
                        access_type=0,
                        device_scan=0,
                        sub_device_scan=1
                    )
                elif ticket.ticket_used:
                    # ist = timezone("Asia/Kolkata")
                    response = {
                        "did": request_data['machine_ip'],
                        # "entrydt": ticket.updated_at.replace(tzinfo=UTC).astimezone(ist).strftime("%Y-%m-%d %H:%M"),
                        "entrydt": (ticket.updated_at + timedelta(hours=5, minutes=30)).strftime("%Y-%m-%d %H:%M"),
                        "status": "failed",
                        "ticket": "already_used",
                        "msg": "Ticket Already Used",
                        "sectorcode": ticket.sector_code
                    }
                    TicketAccessLog.objects.create(
                        ticket_qr_code=ticket.ticket_code,
                        device_ip=request_data.get('machine_ip', ''),
                        access_type=2
                    )
                else:
                    if not ticket.sector_code in sectors_allowed:
                        response = {
                        "status": "failed",
                        "ticket": "wrong_gate_entry",
                        "msg": "Wrong Gate Entry",
                        "ticketfor": "ticket",
                        "sectorcode": ticket.sector_code
                        }
                        TicketAccessLog.objects.create(
                            ticket_qr_code=ticket.ticket_code,
                            device_ip=request_data.get('machine_ip', ''),
                            access_type=4
                        )
                    
                    else:
                        ticket.ticket_used = True
                        ticket.updated_at = datetime.now()
                        ticket.save(update_fields=["ticket_used", "updated_at"])
                        response = {
                        "status": "success",
                        "ticket": "valid",
                        "msg": "Please Enter",
                        "ticketfor": "ticket",
                        "sectorcode": ticket.sector_code
                        }

                        TicketAccessLog.objects.create(
                            ticket_qr_code=ticket.ticket_code,
                            device_ip=request_data.get('machine_ip', ''),
                            access_type=1
                        )
        else:
            accred_card = AccreditationCard.objects.filter(accred_code=request_data.get("qr_code")).first()

            if accred_card is None:
                response = {"status": "failed","ticket": "invalid","msg": "Unknown Ticket","sectorcode": "not applicable"}
                AccreditationCardAccessLog.objects.create(accred_code=request_data.get("qr_code"),card_type="Notapplicable",device_ip=request_data['machine_ip'],access_type=0,device_scan=0, sub_device_scan=1)
                return Response(response, status.HTTP_200_OK)

            data_in_db = Device.objects.filter(device_ip=request_data['machine_ip']).first()
            if not data_in_db:
                # sub device case.
                data_in_db_sub_device = SubDevice.objects.filter(sub_device_ip=request_data['machine_ip']).first()
                if not data_in_db_sub_device:
                    response_dict = {"msg": "device not found"}
                    return Response(response_dict,status.HTTP_200_OK)
                
                sub_machine_id = data_in_db_sub_device.device_sub_machine_id
                sub_machine_data = SubMachine.objects.filter(id=sub_machine_id).first()
                sub_gate_id = sub_machine_data.sub_gate_id

                sector_code_accred = accred_card.sector_code
                accred_sector_data = AccredSector.objects.filter(sector_code=sector_code_accred)

                if accred_card is None:
                        response = {"status": "failed","ticket": "invalid","msg": "Unknown Ticket","sectorcode": "not applicable"}
                        AccreditationCardAccessLog.objects.create(accred_code=request_data.get("qr_code"),card_type="Notapplicable",device_ip=request_data['machine_ip'],access_type=0,device_scan=0, sub_device_scan=1)

                # cases when sector_check and limit_check is not present
                elif not accred_card.sector_check and not accred_card.limit_check:
                    if not accred_card.active:
                        response = {"status": "failed","ticket": "card_blocked","msg": "Card has Blocked","sectorcode": "not applicable"}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=3,device_scan=0, sub_device_scan=1)
                    else:
                        response = {"status": "success","ticket": "valid","ticketfor": "local","sectorcode": sector_code_accred}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=1,device_scan=0, sub_device_scan=1)

                # case when sector check is present and limit check is not
                elif accred_card.sector_check and not accred_card.limit_check:
                    if accred_sector_data.filter(gate_sectors__id=sub_gate_id).exists() or accred_sector_data.filter(subgate_sectors__id=sub_gate_id).exists():
                        if not accred_card.active:
                            response = {"status": "failed","ticket": "card_blocked","msg": "Card has Blocked","sectorcode": "not applicable"}
                            AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=3,device_scan=0, sub_device_scan=1)
                        else:
                            response = {"status": "success","ticket": "valid","ticketfor": "local","sectorcode": sector_code_accred}
                            AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=1,device_scan=0, sub_device_scan=1)
                    else:
                        response = {"status": "failed","ticket": "wrong_gate_entry","msg": "Wrong Gate Entry","ticketfor": "ticket","sectorcode": accred_card.sector_code}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=4,device_scan=0, sub_device_scan=1)

                # case when sector check is not present and limit check is present
                elif not accred_card.sector_check and accred_card.limit_check:
                    if accred_card.no_of_times_used >= accred_card.card_limit:
                        response = {"status": "failed","ticket": "card_limit_expired","msg": "Card Limit Expired","sectorcode": "not applicable"}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=2,device_scan=0, sub_device_scan=1)
                    elif not accred_card.active:
                        response = {"status": "failed","ticket": "card_blocked","msg": "Card has Blocked","sectorcode": "not applicable"}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=3,device_scan=0, sub_device_scan=1)
                    else:
                        accred_card.updated_at = datetime.now()
                        accred_card.save(update_fields=["updated_at"])
                        response = {"status": "success","ticket": "valid","ticketfor": "local","sectorcode": sector_code_accred}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=1,device_scan=0, sub_device_scan=1)

                # case when sector check and limit check both are present
                elif accred_card.sector_check and accred_card.limit_check:

                    if accred_sector_data.filter(gate_sectors__id=sub_gate_id).exists() or accred_sector_data.filter(subgate_sectors__id=sub_gate_id).exists():
                        if accred_card.no_of_times_used >= accred_card.card_limit:
                            response = {"status": "failed","ticket": "card_limit_expired","msg": "Card Limit Expired","sectorcode": "not applicable"}
                            AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=2,device_scan=0, sub_device_scan=1)
                        elif not accred_card.active:
                            response = {"status": "failed","ticket": "card_blocked","msg": "Card has Blocked","sectorcode": "not applicable"}
                            AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=3,device_scan=0, sub_device_scan=1)
                        else:
                            accred_card.updated_at = datetime.now()
                            accred_card.save(update_fields=["updated_at"])
                            response = {"status": "success","ticket": "valid","ticketfor": "local","sectorcode": sector_code_accred}
                            AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=1,device_scan=0, sub_device_scan=1)
                    else:
                        response = {"status": "failed","ticket": "wrong_gate_entry","msg": "Wrong Gate Entry","ticketfor": "ticket","sectorcode": accred_card.sector_code}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=4,device_scan=0, sub_device_scan=1)

            else: 
                machine_id = data_in_db.device_machine_id
                machine_data = Machine.objects.filter(id=machine_id).first()
                gate_id = machine_data.gate_id
                sector_code_accred = accred_card.sector_code
                accred_sector_data = AccredSector.objects.filter(sector_code=sector_code_accred)
                # if accred_sector_data.filter(gate_sectors__id=gate_id).exists() or accred_sector_data.filter(subgate_sectors__id=gate_id).exists():

                # base case when accred_card is not present
                if accred_card is None:
                        response = {"status": "failed","ticket": "invalid","msg": "Unknown Ticket","sectorcode": "not applicable"}
                        AccreditationCardAccessLog.objects.create(accred_code=request_data.get("qr_code"),card_type="Notapplicable",device_ip=request_data['machine_ip'],access_type=0,)

                # cases when sector_check and limit_check is not present
                elif not accred_card.sector_check and not accred_card.limit_check:
                    if not accred_card.active:
                        response = {"status": "failed","ticket": "card_blocked","msg": "Card has Blocked","sectorcode": "not applicable"}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=3,)
                    else:
                        response = {"status": "success","ticket": "valid","ticketfor": "local","sectorcode": sector_code_accred}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=1,)

                # case when sector check is present and limit check is not
                elif accred_card.sector_check and not accred_card.limit_check:
                    if not accred_card.active:
                            response = {"status": "failed","ticket": "card_blocked","msg": "Card has Blocked","sectorcode": "not applicable"}
                            AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=3,)
                    elif accred_sector_data.filter(gate_sectors__id=gate_id).exists() or accred_sector_data.filter(subgate_sectors__id=gate_id).exists():
                        response = {"status": "success","ticket": "valid","ticketfor": "local","sectorcode": sector_code_accred}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=1,)
                    else:
                        response = {"status": "failed","ticket": "wrong_gate_entry","msg": "Wrong Gate Entry","ticketfor": "ticket","sectorcode": accred_card.sector_code}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=4,)

                # case when sector check is not present and limit check is present
                elif not accred_card.sector_check and accred_card.limit_check:
                    if not accred_card.active:
                        response = {"status": "failed","ticket": "card_blocked","msg": "Card has Blocked","sectorcode": "not applicable", "last_used": accred_card.updated_at}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=3,)
                    elif accred_card.no_of_times_used >= accred_card.card_limit:
                        response = {"status": "failed","ticket": "card_limit_expired","msg": "Card Limit Expired","sectorcode": "not applicable", "last_used": accred_card.updated_at}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=2,) 
                    else:
                        accred_card.no_of_times_used = accred_card.no_of_times_used + 1
                        accred_card.updated_at = datetime.now()
                        accred_card.save(update_fields=["no_of_times_used", "updated_at"])
                        response = {"status": "success","ticket": "valid","ticketfor": "local","sectorcode": sector_code_accred, "limit_left": accred_card.card_limit - accred_card.no_of_times_used, "last_used": accred_card.updated_at}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=1,)
                
                # case when sector check and limit check both are present
                elif accred_card.sector_check and accred_card.limit_check:

                    if not accred_card.active:
                            response = {"status": "failed","ticket": "card_blocked","msg": "Card has Blocked","sectorcode": "not applicable", "last_used": accred_card.updated_at}
                            AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=3,)
                    elif accred_card.no_of_times_used >= accred_card.card_limit:
                            response = {"status": "failed","ticket": "card_limit_expired","msg": "Card Limit Expired","sectorcode": "not applicable", "last_used": accred_card.updated_at}
                            AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=2,)
                    elif accred_sector_data.filter(gate_sectors__id=gate_id).exists() or accred_sector_data.filter(subgate_sectors__id=gate_id).exists():
                            accred_card.no_of_times_used = accred_card.no_of_times_used + 1
                            accred_card.updated_at = datetime.now()
                            accred_card.save(update_fields=["no_of_times_used", "updated_at"])
                            response = {"status": "success","ticket": "valid","ticketfor": "local","sectorcode": sector_code_accred, "limit_left": accred_card.card_limit - accred_card.no_of_times_used, "last_used": accred_card.updated_at}
                            AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=1,)
                    else:
                        response = {"status": "failed","ticket": "wrong_gate_entry","msg": "Wrong Gate Entry","ticketfor": "ticket","sectorcode": accred_card.sector_code}
                        AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,card_type=accred_card.accred_type,device_ip=request_data['machine_ip'],access_type=4,)

        return Response(response, status.HTTP_200_OK)

# @api_view(['GET'])
# def validate_ticket_or_accred(request):

#     response = {
#     "status": "success",
#     "ticket": "valid",
#     "msg": "Please Enter",
#     "ticketfor": "accredition",
#     "sectorcode": "71"
#     }
#     if "ticket_or_accred_code":
#         print(f"ticket or accred code data is: ticket_or_accred_code")
#     # return Response({"status": "valid ticket id"}, status=status.HTTP_200_OK)
#     return Response(response, status.HTTP_200_OK)


class PavilionViewSet(APIView):
    queryset = Pavilion.objects.all()
    serializer_class = PavilionSerializer

    def get(self, request, *args, **kwargs):

        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        pavilion_id = kwargs.get('id')
        if pavilion_id:
            try:
                pavilion = Pavilion.objects.get(id=pavilion_id)
                serializer = self.serializer_class(pavilion)
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Pavilion.DoesNotExist:
                return Response({"error": "Pavilion not found"}, status=status.HTTP_404_NOT_FOUND)
        else:
            pavilions = Pavilion.objects.all()
            serializer = self.serializer_class(pavilions, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        serializer = self.serializer_class(data=request.data)
        if serializer.is_valid():
            pavilion = serializer.save(
                created_by=request.user,
                updated_by=request.user
            )
            response = {
                "status": "success",
                "msg": "Pavilion created successfully",
            }
            return Response(response, status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


    def put(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        pavilion_id = kwargs.get('id')
        if not pavilion_id:
            return Response({"error": "ID is required for updating a Pavilion"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            pavilion = Pavilion.objects.get(id=pavilion_id)
        except Pavilion.DoesNotExist:
            return Response({"error": "Pavilion not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.serializer_class(pavilion, data=request.data, partial=True)
        if serializer.is_valid():
            pavilion = serializer.save(updated_by=request.user)
            return Response({
                "status": "success",
                "msg": "Pavilion updated successfully",
            }, status=status.HTTP_200_OK)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        pavilion_id = kwargs.get('id')
        if not pavilion_id:
            return Response({"error": "ID is required for deleting a Pavilion"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            pavilion = Pavilion.objects.get(id=pavilion_id)
            pavilion.delete()
            return Response({
                "status": "success",
                "msg": "Pavilion deleted successfully",
            }, status=status.HTTP_200_OK)
        except Pavilion.DoesNotExist:
            return Response({"error": "Pavilion not found"}, status=status.HTTP_404_NOT_FOUND)


class GateViewSet(APIView):
    queryset = Gate.objects.all()
    serializer_class = GateSerializer

    def get(self, request, *args, **kwargs):

        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        gate_id = kwargs.get('id')
        if gate_id:
            try:
                gate = Gate.objects.get(id=gate_id)
                serializer = self.serializer_class(gate)
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Gate.DoesNotExist:
                return Response({"error": "Gate not found"}, status=status.HTTP_404_NOT_FOUND)
        else:
            gates = Gate.objects.all()
            serializer = self.serializer_class(gates, many=True)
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
                "msg": "Gate created successfully",
            }
            return Response(response, status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def put(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        gate_id = kwargs.get('id')
        if not gate_id:
            return Response({"error": "ID is required for updating a Gate"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            gate = Gate.objects.get(id=gate_id)
        except Gate.DoesNotExist:
            return Response({"error": "Gate not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.serializer_class(gate, data=request.data, partial=True)
        if serializer.is_valid():
            gate = serializer.save(updated_by=request.user)
            return Response({
                "status": "success",
                "msg": "Gate updated successfully",
            }, status=status.HTTP_200_OK)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        gate_id = kwargs.get('id')
        if not gate_id:
            return Response({"error": "ID is required for deleting a Gate"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            gate = Gate.objects.get(id=gate_id)
            gate.delete()
            return Response({
                "status": "success",
                "msg": "Gate deleted successfully",
            }, status=status.HTTP_200_OK)
        except Pavilion.DoesNotExist:
            return Response({"error": "Pavilion not found"}, status=status.HTTP_404_NOT_FOUND)



class MachineViewSet(APIView):
    queryset = Machine.objects.all()
    serializer_class = MachineSerializer

    def get(self, request, *args, **kwargs):
        # print("Inside machine view set get method")
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        machine_id = kwargs.get('id')
        if machine_id:
            try:
                machine = Machine.objects.get(id=machine_id)
                serializer = self.serializer_class(machine)
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Machine.DoesNotExist:
                return Response({"error": "Machine not found"}, status=status.HTTP_404_NOT_FOUND)
        else:
            machines = Machine.objects.all()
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
                "msg": "Machine created successfully",
            }
            return Response(response, status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        machine_id = kwargs.get('id')
        if not machine_id:
            return Response({"error": "ID is required for updating a Machine"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            machine = Machine.objects.get(id=machine_id)
        except Machine.DoesNotExist:
            return Response({"error": "Machine not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.serializer_class(machine, data=request.data, partial=True)
        if serializer.is_valid():
            machine = serializer.save(updated_by=request.user)
            return Response({
                "status": "success",
                "msg": "Machine updated successfully",
            }, status=status.HTTP_200_OK)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        machine_id = kwargs.get('id')
        if not machine_id:
            return Response({"error": "ID is required for deleting a Machine"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            machine = Machine.objects.get(id=machine_id)
            machine.delete()
            return Response({
                "status": "success",
                "msg": "Machine deleted successfully",
            }, status=status.HTTP_200_OK)
        except Machine.DoesNotExist:
            return Response({"error": "Machine not found"}, status=status.HTTP_404_NOT_FOUND)


class SubGateViewSet(APIView):
    queryset = SubGate.objects.all()
    serializer_class = SubGateSerializer

    def get(self, request, *args, **kwargs):

        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        sub_gate_id = kwargs.get('id')
        if sub_gate_id:
            try:
                sub_gate = SubGate.objects.get(id=sub_gate_id)
                serializer = self.serializer_class(sub_gate)
                return Response(serializer.data, status=status.HTTP_200_OK)
            except SubGate.DoesNotExist:
                return Response({"error": "SubGate not found"}, status=status.HTTP_404_NOT_FOUND)
        else:
            sub_gates = SubGate.objects.all()
            serializer = self.serializer_class(sub_gates, many=True)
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
                "msg": "SubGate created successfully",
            }
            return Response(response, status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        sub_gate_id = kwargs.get('id')
        if not sub_gate_id:
            return Response({"error": "ID is required for updating a SubGate"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            sub_gate = SubGate.objects.get(id=sub_gate_id)
        except SubGate.DoesNotExist:
            return Response({"error": "SubGate not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.serializer_class(sub_gate, data=request.data, partial=True)
        if serializer.is_valid():
            sub_gate = serializer.save(updated_by=request.user)
            return Response({
                "status": "success",
                "msg": "SubGate updated successfully",
            }, status=status.HTTP_200_OK)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        sub_gate_id = kwargs.get('id')
        if not sub_gate_id:
            return Response({"error": "ID is required for deleting a SubGate"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            sub_gate = SubGate.objects.get(id=sub_gate_id)
            sub_gate.delete()
            return Response({
                "status": "success",
                "msg": "SubGate deleted successfully",
            }, status=status.HTTP_200_OK)
        except SubGate.DoesNotExist:
            return Response({"error": "SubGate not found"}, status=status.HTTP_404_NOT_FOUND)


class SubMachineViewSet(APIView):
    queryset = SubMachine.objects.all()
    serializer_class = SubMachineSerializer

    def get(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        sub_machine_id = kwargs.get('id')
        if sub_machine_id:
            try:
                machine = SubMachine.objects.get(id=sub_machine_id)
                serializer = self.serializer_class(machine)
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Machine.DoesNotExist:
                return Response({"error": "SubMachine not found"}, status=status.HTTP_404_NOT_FOUND)
        else:
            machines = SubMachine.objects.all()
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
                "msg": "SubMachine created successfully",
            }
            return Response(response, status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        sub_machine_id = kwargs.get('id')
        if not sub_machine_id:
            return Response({"error": "ID is required for updating a SubMachine"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            machine = SubMachine.objects.get(id=sub_machine_id)
        except SubMachine.DoesNotExist:
            return Response({"error": "SubMachine not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.serializer_class(machine, data=request.data, partial=True)
        if serializer.is_valid():
            machine = serializer.save(updated_by=request.user)
            return Response({
                "status": "success",
                "msg": "SubMachine updated successfully",
            }, status=status.HTTP_200_OK)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        sub_machine_id = kwargs.get('id')
        if not sub_machine_id:
            return Response({"error": "ID is required for deleting a SubMachine"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            sub_machine = SubMachine.objects.get(id=sub_machine_id)
            sub_machine.delete()
            return Response({
                "status": "success",
                "msg": "SubMachine deleted successfully",
            }, status=status.HTTP_200_OK)
        except SubMachine.DoesNotExist:
            return Response({"error": "SubMachine not found"}, status=status.HTTP_404_NOT_FOUND)



class DeviceViewSet(APIView):
    queryset = Device.objects.all()
    serializer_class = DeviceSerializer

    def get(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        device_id = kwargs.get('id')
        if device_id:
            try:
                machine = Device.objects.get(id=device_id)
                serializer = self.serializer_class(machine)
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Device.DoesNotExist:
                return Response({"error": "Device not found"}, status=status.HTTP_404_NOT_FOUND)
        else:
            devices = Device.objects.all()
            serializer = self.serializer_class(devices, many=True)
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
                "msg": "Device created successfully",
            }
            return Response(response, status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def put(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        device_id = kwargs.get('id')
        if not device_id:
            return Response({"error": "ID is required for updating a Device"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            machine = Device.objects.get(id=device_id)
        except Device.DoesNotExist:
            return Response({"error": "Device not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.serializer_class(machine, data=request.data, partial=True)
        if serializer.is_valid():
            device = serializer.save(updated_by=request.user)
            return Response({
                "status": "success",
                "msg": "Device updated successfully",
            }, status=status.HTTP_200_OK)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        device_id = kwargs.get('id')
        if not device_id:
            return Response({"error": "ID is required for deleting a Device"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            device = Device.objects.get(id=device_id)
            device.delete()
            return Response({
                "status": "success",
                "msg": "Device deleted successfully",
            }, status=status.HTTP_200_OK)
        except Device.DoesNotExist:
            return Response({"error": "Device not found"}, status=status.HTTP_404_NOT_FOUND)


class SubDeviceViewSet(APIView):
    queryset = SubDevice.objects.all()
    serializer_class = SubDeviceSerializer

    def get(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        sub_device_id = kwargs.get('id')
        if sub_device_id:
            try:
                machine = SubDevice.objects.get(id=sub_device_id)
                serializer = self.serializer_class(machine)
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Device.DoesNotExist:
                return Response({"error": "SubDevice not found"}, status=status.HTTP_404_NOT_FOUND)
        else:
            sub_devices = SubDevice.objects.all()
            serializer = self.serializer_class(sub_devices, many=True)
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
                "msg": "Device created successfully",
            }
            return Response(response, status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        sub_device_id = kwargs.get('id')
        if not sub_device_id:
            return Response({"error": "ID is required for updating a SubDevice"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            machine = SubDevice.objects.get(id=sub_device_id)
        except SubDevice.DoesNotExist:
            return Response({"error": "SubDevice not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.serializer_class(machine, data=request.data, partial=True)
        if serializer.is_valid():
            sub_device = serializer.save(updated_by=request.user)
            return Response({
                "status": "success",
                "msg": "SubDevice updated successfully",
            }, status=status.HTTP_200_OK)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        sub_device_id = kwargs.get('id')
        if not sub_device_id:
            return Response({"error": "ID is required for deleting a SubDevice"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            sub_device = SubDevice.objects.get(id=sub_device_id)
            sub_device.delete()
            return Response({
                "status": "success",
                "msg": "SubDevice deleted successfully",
            }, status=status.HTTP_200_OK)
        except SubDevice.DoesNotExist:
            return Response({"error": "SubDevice not found"}, status=status.HTTP_404_NOT_FOUND)


class SectorViewSet(APIView):
    queryset = Sector.objects.all()
    serializer_class = SectorSerializer

    def get(self, request, *args, **kwargs):
        # if not request.user.is_authenticated:
        #     return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        sector_id = kwargs.get('id')
        if sector_id:
            try:
                sector = Sector.objects.get(id=sector_id)
                serializer = self.serializer_class(sector)
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Device.DoesNotExist:
                return Response({"error": "Sector not found"}, status=status.HTTP_404_NOT_FOUND)
        else:
            sectors = Sector.objects.all()
            serializer = self.serializer_class(sectors, many=True)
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
                "msg": "Sector created successfully",
            }
            return Response(response, status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        sector_id = kwargs.get('id')
        if not sector_id:
            return Response({"error": "ID is required for updating a Sector"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            machine = Sector.objects.get(id=sector_id)
        except Sector.DoesNotExist:
            return Response({"error": "Sector not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.serializer_class(machine, data=request.data, partial=True)
        if serializer.is_valid():
            sector = serializer.save(updated_by=request.user)
            return Response({
                "status": "success",
                "msg": "Sector updated successfully",
            }, status=status.HTTP_200_OK)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        sector_id = kwargs.get('id')
        if not sector_id:
            return Response({"error": "ID is required for deleting a Sector"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            sector = Sector.objects.get(id=sector_id)
            sector.delete()
            return Response({
                "status": "success",
                "msg": "Sector deleted successfully",
            }, status=status.HTTP_200_OK)
        except Sector.DoesNotExist:
            return Response({"error": "Sector not found"}, status=status.HTTP_404_NOT_FOUND)


class AccredSectorAPIView(APIView):

    def get(self, request, pk=None):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)
        if pk:
            accred_sector = get_object_or_404(AccredSector, pk=pk)
            serializer = AccredSectorSerializer(accred_sector)
            return Response(serializer.data, status=status.HTTP_200_OK)
        else:
            accred_sectors = AccredSector.objects.all()
            serializer = AccredSectorSerializer(accred_sectors, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)
        data = request.data.copy()
        data['created_by'] = request.user.id 
        data['updated_by'] = request.user.id

        serializer = AccredSectorSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


    def put(self, request, pk):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)
        accred_sector = get_object_or_404(AccredSector, pk=pk)
        
        data = request.data.copy()
        data['updated_by'] = request.user.id  # Automatically set updated_by

        serializer = AccredSectorSerializer(accred_sector, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        accred_sector_id = kwargs.get('id')
        if not accred_sector_id:
            return Response({"error": "ID is required for deleting a Accred Sector"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            accred_sector = AccredSector.objects.get(id=sector_id)
            accred_sector.delete()
            return Response({
                "status": "success",
                "msg": "Accred Sector deleted successfully",
            }, status=status.HTTP_200_OK)
        except Sector.DoesNotExist:
            return Response({"error": "Accred Sector not found"}, status=status.HTTP_404_NOT_FOUND)


class DashboardViewSet(APIView):

    def get(self, request, pk=None):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)
        
        ticket_counts = (
            TicketAccessLog.objects
            .values("access_type")
            .annotate(count=Count("id"))
        )

        ticket_counts_dict = {item["access_type"]: item["count"] for item in ticket_counts}

        unknown_tickets_count = ticket_counts_dict.get(0, 0)
        scanned_tickets_count = ticket_counts_dict.get(1, 0)
        already_used_count = ticket_counts_dict.get(2, 0)

        card_type_counts = (
            AccreditationCardAccessLog.objects
            .filter(card_type__in=["local", "central"])
            .values("card_type")
            .annotate(count=Count("id"))
        )
        card_type_counts_dict = {item["card_type"]: item["count"] for item in card_type_counts}
        local_count = card_type_counts_dict.get("local", 0)
        central_count = card_type_counts_dict.get("central", 0)

        total_ticket_count = Ticket.objects.count()

        response = {
            "unknown_tickets_count": unknown_tickets_count,
            "scanned_tickets_count": scanned_tickets_count,
            "already_used_count": already_used_count,
            "local_card": local_count,
            "centeral_card": central_count,
            "total_capacity": (scanned_tickets_count / total_ticket_count) * 100
        }

        return Response(response, status=status.HTTP_200_OK)



class LiveLogsView(APIView):
    def get(self, request, *args, **kwargs):

        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        ticket_logs = TicketAccessLog.objects.order_by('-id')[:5]
        accred_logs = AccreditationCardAccessLog.objects.order_by('-id')[:5]

        ticket_logs_serializer = TicketAccessLogSerializer(ticket_logs, many=True)
        accred_logs_serializer = AccreditationCardAccessLogSerializer(accred_logs, many=True)

        response_dict = {
            "ticket_logs": ticket_logs_serializer.data,
            "accred_logs": accred_logs_serializer.data
        }

        return Response(response_dict, status=status.HTTP_200_OK)


class WrongGateReportViewSet(APIView):
    def get(self, request, *args, **kwargs):

        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        ticket_logs = TicketAccessLog.objects.filter(access_type=4)

        ticket_logs_serializer = TicketAccessLogSerializer(ticket_logs, many=True)
        ticket_logs_serializer = ticket_logs_serializer.data

        for ticket_log in ticket_logs_serializer:

            data_in_device = Device.objects.filter(device_ip=ticket_log['device_ip']).first()
            if data_in_device:
                machine_id = data_in_device.device_machine_id
                machine_data = Machine.objects.filter(id=machine_id).first()
                gate_id = machine_data.gate_id
                gate_data = Gate.objects.get(id=gate_id)
                ticket_log['name'] = gate_data.gate_name
            else:
                data_in_db_sub_device = SubDevice.objects.filter(sub_device_ip=ticket_log['device_ip']).first()
                if not data_in_db_sub_device:
                    print(f"Data not found for ticket_access_log: {ticket_log}")
                    continue
                sub_machine_id = data_in_db_sub_device.device_sub_machine_id
                sub_machine_data = SubMachine.objects.filter(id=sub_machine_id).first()
                sub_gate_id = sub_machine_data.sub_gate_id
                sub_gate_data = SubGate.objects.get(id=sub_gate_id)
                ticket_log['name'] = sub_gate_data.subgate_name

            ist_datetime = datetime.fromisoformat(ticket_log['updated_at'])
            ticket_log['updated_at'] = ist_datetime.strftime("%A %B %d %I:%M:%S GMT %z %Y")
            ticket_log['sector_code'] = ticket_log['ticket_qr_code'][8:10]
            ticket_log['message'] = 'Wrong Gate Entry'


        response_dict = {
            "ticket_logs": ticket_logs_serializer,
        }

        return Response(response_dict, status=status.HTTP_200_OK)


class UnkownReportViewSet(APIView):
    def get(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        ticket_logs = TicketAccessLog.objects.filter(access_type=0)

        ticket_logs_serializer = TicketAccessLogSerializer(ticket_logs, many=True)
        ticket_logs_serializer = ticket_logs_serializer.data

        for ticket_log in ticket_logs_serializer:

            data_in_device = Device.objects.filter(device_ip=ticket_log['device_ip']).first()
            if data_in_device:
                machine_id = data_in_device.device_machine_id
                machine_data = Machine.objects.filter(id=machine_id).first()
                gate_id = machine_data.gate_id
                gate_data = Gate.objects.get(id=gate_id)
                ticket_log['name'] = gate_data.gate_name
            else:
                data_in_db_sub_device = SubDevice.objects.filter(sub_device_ip=ticket_log['device_ip']).first()
                if not data_in_db_sub_device:
                    print(f"Data not found for ticket_access_log: {ticket_log}")
                    continue
                sub_machine_id = data_in_db_sub_device.device_sub_machine_id
                sub_machine_data = SubMachine.objects.filter(id=sub_machine_id).first()
                sub_gate_id = sub_machine_data.sub_gate_id
                sub_gate_data = SubGate.objects.get(id=sub_gate_id)
                ticket_log['name'] = sub_gate_data.subgate_name

            ist_datetime = datetime.fromisoformat(ticket_log['updated_at'])
            ticket_log['updated_at'] = ist_datetime.strftime("%A %B %d %I:%M:%S %p GMT %z %Y")
            ticket_log['sector_code'] = ticket_log['ticket_qr_code'][8:10]
            ticket_log['message'] = 'Unkown Ticket'


        response_dict = {
            "ticket_logs": ticket_logs_serializer,
        }

        return Response(response_dict, status=status.HTTP_200_OK)


class ValidReportViewSet(APIView):
    def get(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        ticket_logs = TicketAccessLog.objects.filter(access_type=1)

        ticket_logs_serializer = TicketAccessLogSerializer(ticket_logs, many=True)
        ticket_logs_serializer = ticket_logs_serializer.data

        for ticket_log in ticket_logs_serializer:

            data_in_device = Device.objects.filter(device_ip=ticket_log['device_ip']).first()
            if data_in_device:
                machine_id = data_in_device.device_machine_id
                machine_data = Machine.objects.filter(id=machine_id).first()
                gate_id = machine_data.gate_id
                gate_data = Gate.objects.get(id=gate_id)
                ticket_log['name'] = gate_data.gate_name
            else:
                data_in_db_sub_device = SubDevice.objects.filter(sub_device_ip=ticket_log['device_ip']).first()
                if not data_in_db_sub_device:
                    print(f"Data not found for ticket_access_log: {ticket_log}")
                    continue
                sub_machine_id = data_in_db_sub_device.device_sub_machine_id
                sub_machine_data = SubMachine.objects.filter(id=sub_machine_id).first()
                sub_gate_id = sub_machine_data.sub_gate_id
                sub_gate_data = SubGate.objects.get(id=sub_gate_id)
                ticket_log['name'] = sub_gate_data.subgate_name

            ist_datetime = datetime.fromisoformat(ticket_log['updated_at'])
            ticket_log['updated_at'] = ist_datetime.strftime("%A %B %d %I:%M:%S %p GMT %z %Y")
            ticket_log['sector_code'] = ticket_log['ticket_qr_code'][8:10]
            ticket_log['message'] = 'Valid Entry'


        response_dict = {
            "ticket_logs": ticket_logs_serializer,
        }

        return Response(response_dict, status=status.HTTP_200_OK)


class AlreadyUsedGateReportViewSet(APIView):
    def get(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        ticket_logs = TicketAccessLog.objects.filter(access_type=2)

        ticket_logs_serializer = TicketAccessLogSerializer(ticket_logs, many=True)
        ticket_logs_serializer = ticket_logs_serializer.data

        for ticket_log in ticket_logs_serializer:

            data_in_device = Device.objects.filter(device_ip=ticket_log['device_ip']).first()
            if data_in_device:
                machine_id = data_in_device.device_machine_id
                machine_data = Machine.objects.filter(id=machine_id).first()
                gate_id = machine_data.gate_id
                gate_data = Gate.objects.get(id=gate_id)
                ticket_log['name'] = gate_data.gate_name
            else:
                data_in_db_sub_device = SubDevice.objects.filter(sub_device_ip=ticket_log['device_ip']).first()
                if not data_in_db_sub_device:
                    print(f"Data not found for ticket_access_log: {ticket_log}")
                    continue
                sub_machine_id = data_in_db_sub_device.device_sub_machine_id
                sub_machine_data = SubMachine.objects.filter(id=sub_machine_id).first()
                sub_gate_id = sub_machine_data.sub_gate_id
                sub_gate_data = SubGate.objects.get(id=sub_gate_id)
                ticket_log['name'] = sub_gate_data.subgate_name

            ist_datetime = datetime.fromisoformat(ticket_log['updated_at'])
            ticket_log['updated_at'] = ist_datetime.strftime("%A %B %d %I:%M:%S %p GMT %z %Y")
            ticket_log['sector_code'] = ticket_log['ticket_qr_code'][8:10]
            ticket_log['message'] = 'Already Used Ticket'


        response_dict = {
            "ticket_logs": ticket_logs_serializer,
        }

        return Response(response_dict, status=status.HTTP_200_OK)


class LocalAccreditationReportViewSet(APIView):
    def get(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        accred_logs = AccreditationCardAccessLog.objects.filter(card_type='local')

        accred_logs_serializer = AccreditationCardAccessLogSerializer(accred_logs, many=True)
        accred_logs_serializer = accred_logs_serializer.data

        for accred_log in accred_logs_serializer:

            data_in_device = Device.objects.filter(device_ip=accred_log['device_ip']).first()
            if data_in_device:
                machine_id = data_in_device.device_machine_id
                machine_data = Machine.objects.filter(id=machine_id).first()
                gate_id = machine_data.gate_id
                gate_data = Gate.objects.get(id=gate_id)
                accred_log['name'] = gate_data.gate_name
            else:
                data_in_db_sub_device = SubDevice.objects.filter(sub_device_ip=accred_log['device_ip']).first()
                if not data_in_db_sub_device:
                    print(f"Data not found for ticket_access_log: {accred_log}")
                    continue
                sub_machine_id = data_in_db_sub_device.device_sub_machine_id
                sub_machine_data = SubMachine.objects.filter(id=sub_machine_id).first()
                sub_gate_id = sub_machine_data.sub_gate_id
                sub_gate_data = SubGate.objects.get(id=sub_gate_id)
                accred_log['name'] = sub_gate_data.subgate_name

            ist_datetime = datetime.fromisoformat(accred_log['updated_at'])
            accred_log['updated_at'] = ist_datetime.strftime("%A %B %d %I:%M:%S %p GMT %z %Y")
            accred_log['sector_code'] = accred_log['accred_code'][8:10]


        response_dict = {
            "accred_logs": accred_logs_serializer,
        }

        return Response(response_dict, status=status.HTTP_200_OK)
    

class CentalAccreditationReportViewSet(APIView):
    def get(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        accred_logs = AccreditationCardAccessLog.objects.all().exclude(card_type='local')

        accred_logs_serializer = AccreditationCardAccessLogSerializer(accred_logs, many=True)
        accred_logs_serializer = accred_logs_serializer.data

        for accred_log in accred_logs_serializer:

            data_in_device = Device.objects.filter(device_ip=accred_log['device_ip']).first()
            if data_in_device:
                machine_id = data_in_device.device_machine_id
                machine_data = Machine.objects.filter(id=machine_id).first()
                gate_id = machine_data.gate_id
                gate_data = Gate.objects.get(id=gate_id)
                accred_log['name'] = gate_data.gate_name
            else:
                data_in_db_sub_device = SubDevice.objects.filter(sub_device_ip=accred_log['device_ip']).first()
                if not data_in_db_sub_device:
                    print(f"Data not found for ticket_access_log: {accred_log}")
                    continue
                sub_machine_id = data_in_db_sub_device.device_sub_machine_id
                sub_machine_data = SubMachine.objects.filter(id=sub_machine_id).first()
                sub_gate_id = sub_machine_data.sub_gate_id
                sub_gate_data = SubGate.objects.get(id=sub_gate_id)
                accred_log['name'] = sub_gate_data.subgate_name

            ist_datetime = datetime.fromisoformat(accred_log['updated_at'])
            accred_log['updated_at'] = ist_datetime.strftime("%A %B %d %I:%M:%S %p GMT %z %Y")
            accred_log['sector_code'] = accred_log['accred_code'][8:10]


        response_dict = {
            "accred_logs": accred_logs_serializer,
        }

        return Response(response_dict, status=status.HTTP_200_OK)


class LocalUnqiueAccreditationReportViewSet(APIView):
    def get(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        accred_logs = AccreditationCardAccessLog.objects.filter(card_type='local').values('accred_code').annotate(
            count=Count('id'),
            updated_at=Max('updated_at')
        )

        accred_logs_serializer = AccreditationCardAccessLogSerializerReport(accred_logs, many=True)
        accred_logs_serializer = accred_logs_serializer.data

        for accred_log in accred_logs_serializer:
            ist_datetime = datetime.fromisoformat(accred_log['updated_at'])
            accred_log['updated_at'] = ist_datetime.strftime("%A %B %d %I:%M:%S %p GMT %z %Y")
            accred_log['sector_code'] = accred_log['accred_code'][8:10]


        response_dict = {
            "ticket_logs": accred_logs_serializer,
        }

        return Response(response_dict, status=status.HTTP_200_OK)
    

class CentalUnqiueAccreditationReportViewSet(APIView):
    def get(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return Response({"status": "unauthorized-request"}, status.HTTP_401_UNAUTHORIZED)

        accred_logs = AccreditationCardAccessLog.objects.exclude(card_type='local').values('accred_code').annotate(
            count=Count('id'),
            updated_at=Max('updated_at')
        )

        accred_logs_serializer = AccreditationCardAccessLogSerializerReport(accred_logs, many=True)
        accred_logs_serializer = accred_logs_serializer.data

        for accred_log in accred_logs_serializer:
            ist_datetime = datetime.fromisoformat(accred_log['updated_at'])
            accred_log['updated_at'] = ist_datetime.strftime("%A %B %d %I:%M:%S %p GMT %z %Y")
            accred_log['sector_code'] = accred_log['accred_code'][8:10]


        response_dict = {
            "ticket_logs": accred_logs_serializer,
        }

        return Response(response_dict, status=status.HTTP_200_OK)


# class GateWiseReportViewSet(APIView):
#     def get(self, request, *args, **kwargs):

#         start_time = timezone.datetime(2025, 4, 1, 0, 0, 0, tzinfo=timezone.utc)
#         end_time = timezone.datetime(2025, 4, 7, 23, 59, 59, tzinfo=timezone.utc)

#         logs_by_device = (
#             TicketAccessLog.objects
#             .filter(created_at__range=(start_time, end_time))
#             .values('device_ip')
#             .annotate(count=Count('id'))
#             .order_by('-count')  # Optional: order by count descending
#         )

#         for record in logs_by_device:
#             data_in_db = Device.objects.filter(device_ip=record['device_ip']).first()
#             if not data_in_db:
#                 print(f"The record for which data is not present in DB is: {record['device_ip']}")
#                 continue
#             machine_id = data_in_db.device_machine_id
#             machine_data = Machine.objects.filter(id=machine_id).first()
#             gate_id = machine_data.gate_id
#             gate_data = Gate.objects.filter(id=gate_id).first()
#             record['gate_name'] = gate_data.gate_name
#             record.pop('device_ip')

#         return Response(logs_by_device, status=status.HTTP_200_OK)


class GateWiseReportViewSet(APIView):
    def get(self, request, *args, **kwargs):
        start_time = timezone.datetime(2025, 4, 1, 0, 0, 0, tzinfo=timezone.utc)
        end_time = timezone.datetime(2025, 4, 7, 23, 59, 59, tzinfo=timezone.utc)

        logs_by_device = (
            TicketAccessLog.objects
            .filter(created_at__range=(start_time, end_time))
            .values('device_ip')
            .annotate(count=Count('id'))
            .order_by('-count')
        )

        enriched_data = []
        for record in logs_by_device:
            data_in_db = Device.objects.filter(device_ip=record['device_ip']).first()
            if not data_in_db:
                print(f"The record for which data is not present in DB is: {record['device_ip']}")
                continue
            machine_id = data_in_db.device_machine_id
            machine_data = Machine.objects.filter(id=machine_id).first()
            gate_id = machine_data.gate_id
            gate_data = Gate.objects.filter(id=gate_id).first()
            enriched_data.append({
                'Gate Name': gate_data.gate_name,
                'Scan Count': record['count']
            })

        # Create Excel file
        wb = Workbook()
        ws = wb.active
        ws.title = "Gate Wise Report"

        # Header row
        ws.append(['Gate Name', 'Scan Count'])

        # Data rows
        for row in enriched_data:
            ws.append([row['Gate Name'], row['Scan Count']])

        # Save to BytesIO stream
        stream = io.BytesIO()
        wb.save(stream)
        stream.seek(0)

        # Return as response
        response = HttpResponse(
            stream,
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = 'attachment; filename="gate_wise_report.xlsx"'
        return response