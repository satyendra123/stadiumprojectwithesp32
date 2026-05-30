from datetime import datetime
from rest_framework.decorators import api_view
from rest_framework.response import Response
from validation.models import (
    Machine,
    Device,
    Sector,
    AccredSector,
    StadiumBasicDetails,
    AccreditationCard,
    SubMachine,
    SubDevice,
    Ticket,
    TicketAccessLog,
    AccreditationCardAccessLog,
    AccreditationCard
)
from match.models import Match
from rest_framework import status
from authentication.models import MachinePinVerify
from authentication.serializers import MachinePinVerifySerializer


@api_view(['POST'])
def device_configuration(request):
    request_body = request.data
    device_ip = request_body['device_id']
    response_dict = dict()

    data_in_db = Device.objects.filter(device_ip=device_ip).first()

    basic_details_ticket = StadiumBasicDetails.objects.filter(detail_type='ticket').first()
    basic_details_local_accred = StadiumBasicDetails.objects.filter(detail_type='local').first()
    basic_details_centeral_accred = StadiumBasicDetails.objects.filter(detail_type='central').first()

    if basic_details_centeral_accred:
        response_dict['central_issuer_code'] = basic_details_centeral_accred.issuer_code
        response_dict['central_location_code'] = basic_details_centeral_accred.location_code
        response_dict['central_discount_code'] = basic_details_centeral_accred.discount_code
        response_dict['central_ticket_type'] = basic_details_centeral_accred.ticket_type
        response_dict['central_event_code'] = basic_details_centeral_accred.event_code
    else:
        response_dict['central_issuer_code'] = None
        response_dict['central_location_code'] = None
        response_dict['central_discount_code'] = None
        response_dict['central_ticket_type'] = None
        response_dict['central_event_code'] = None

    if basic_details_local_accred:
        response_dict['local_issuer_code'] = basic_details_local_accred.issuer_code
        response_dict['local_location_code'] = basic_details_local_accred.location_code
        response_dict['local_discount_code'] = basic_details_local_accred.discount_code
        response_dict['local_ticket_type'] = basic_details_local_accred.ticket_type
        response_dict['local_event_code'] = basic_details_local_accred.event_code
    else:
        response_dict['local_issuer_code'] = None
        response_dict['local_location_code'] = None
        response_dict['local_discount_code'] = None
        response_dict['local_ticket_type'] = None
        response_dict['local_event_code'] = None

    if basic_details_ticket:
        response_dict['ticket_issuer_code'] = basic_details_ticket.issuer_code
        response_dict['ticket_location_code'] = basic_details_ticket.location_code
        response_dict['ticket_discount_code'] = basic_details_ticket.discount_code
        response_dict['ticket_ticket_type'] = basic_details_ticket.ticket_type
        response_dict['ticket_event_code'] = basic_details_ticket.event_code
    else:
        response_dict['ticket_issuer_code'] = None
        response_dict['ticket_location_code'] = None
        response_dict['ticket_discount_code'] = None
        response_dict['ticket_ticket_type'] = None
        response_dict['ticket_event_code'] = None


    machine_pin = MachinePinVerify.objects.first()
    machine_pin_serializer = MachinePinVerifySerializer(machine_pin)
    machine_pin = (machine_pin_serializer.data)['pin']

    if not data_in_db:
        data_in_db_sub_device = SubDevice.objects.filter(sub_device_ip=request_body['device_id']).first()
        if not data_in_db_sub_device:
            response_dict = {"msg": "Device / SubDevice not found"}
            return Response(response_dict)

        pin_lock = data_in_db_sub_device.pin_lock
        sub_machine_id = data_in_db_sub_device.device_sub_machine_id
        sub_machine_data = SubMachine.objects.filter(id=sub_machine_id).first()
        sub_gate_id = sub_machine_data.sub_gate_id
        all_sector_data = Sector.objects.filter(subgate_sector_id=sub_gate_id)
        sectors_allowed = list()
        for sector_data in all_sector_data:
            sectors_allowed.append(sector_data.sector_code)
        distinct_sector_codes_local = AccreditationCard.objects.filter(accred_type='local').values_list('sector_code', flat=True).distinct()
        distinct_sector_codes_central = AccreditationCard.objects.filter(accred_type='central').values_list('sector_code', flat=True).distinct()


        all_sector_codes_local = AccredSector.objects.filter(sector_type='local', active=True).values_list('sector_code', flat=True)
        all_sector_codes_central = AccredSector.objects.filter(sector_type='central', active=True).values_list('sector_code', flat=True)

        sub_gate_id_sector_codes_local = AccredSector.objects.filter(sector_type='local',subgate_sectors__id__in=[sub_gate_id]).values_list('sector_code', flat=True).distinct()
        sub_gate_id_sector_codes_central = AccredSector.objects.filter(sector_type='central',subgate_sectors__id__in=[sub_gate_id]).values_list('sector_code', flat=True).distinct()

        sector_codes_to_be_removed_local = list(set(all_sector_codes_local) - set(sub_gate_id_sector_codes_local))
        sector_codes_to_be_removed_central = list(set(all_sector_codes_central) - set(sub_gate_id_sector_codes_central))

        distinct_sector_codes_local = list(set(distinct_sector_codes_local) - set(sector_codes_to_be_removed_local))
        distinct_sector_codes_central = list(set(distinct_sector_codes_central) - set(sector_codes_to_be_removed_central))

        response_dict.update({
            "device_id": request_body['device_id'],
            "status": data_in_db_sub_device.active,
            "ticket_sectors": sectors_allowed,
            "sector_code_local": distinct_sector_codes_local,
            "sector_codes_central": distinct_sector_codes_central,
            "screen_lock": pin_lock,
            "machine_pin": machine_pin
        })
    else:
        pin_lock = data_in_db.pin_lock
        machine_id = data_in_db.device_machine_id
        machine_data = Machine.objects.filter(id=machine_id).first()
        gate_id = machine_data.gate_id
        all_sector_data = Sector.objects.filter(gate_sector_id=gate_id)
        sectors_allowed = list()
        for sector_data in all_sector_data:
            sectors_allowed.append(sector_data.sector_code)

        distinct_sector_codes_local = AccreditationCard.objects.filter(accred_type='local').values_list('sector_code', flat=True).distinct()
        distinct_sector_codes_central = AccreditationCard.objects.filter(accred_type='central').values_list('sector_code', flat=True).distinct()

        all_sector_codes_local = AccredSector.objects.filter(sector_type='local', active=True).values_list('sector_code', flat=True)
        all_sector_codes_central = AccredSector.objects.filter(sector_type='central', active=True).values_list('sector_code', flat=True)

        gate_id_sector_codes_local = AccredSector.objects.filter(sector_type='local',gate_sectors__id__in=[gate_id]).values_list('sector_code', flat=True).distinct()
        gate_id_sector_codes_central = AccredSector.objects.filter(sector_type='central',gate_sectors__id__in=[gate_id]).values_list('sector_code', flat=True).distinct()

        sector_codes_to_be_removed_local = list(set(all_sector_codes_local) - set(gate_id_sector_codes_local))
        sector_codes_to_be_removed_central = list(set(all_sector_codes_central) - set(gate_id_sector_codes_central))

        distinct_sector_codes_local = list(set(distinct_sector_codes_local) - set(sector_codes_to_be_removed_local))
        distinct_sector_codes_central = list(set(distinct_sector_codes_central) - set(sector_codes_to_be_removed_central))

        # detail_type -> local / centeral / ticket

        response_dict.update({
            "device_id": request_body['device_id'],
            "status": data_in_db.active,
            "ticket_sectors": sectors_allowed,
            "sector_code_local": distinct_sector_codes_local,
            "sector_codes_central": distinct_sector_codes_central,
            "screen_lock": pin_lock,
            "machine_pin": machine_pin
        })

    return Response(response_dict)


@api_view(['POST'])
def sync_offline_device_data(request):
    request_body = request.data

    for request_data in request_body:
        ticket_acccess_date = datetime.strptime(request_data['dt'], "%d-%m-%Y %I:%M %p")
        if not request_data.get('qrcde') or not request_data.get('did'):
            pass

        if request_data['qrcde'].startswith('26'):
            # case of ticket. ticket code starts with 26 - issuer_id
            sectors_allowed = list()
            ticket = Ticket.objects.filter(ticket_code=request_data.get("qrcde"), active=True).first()
            data_in_db = Device.objects.filter(device_ip=request_data['did']).first()
            match = Match.objects.filter(status=True).order_by('-updated_at').first()
            if match:
                match_id_check = match.match_id
            else:
                match_id_check = ''
            if not data_in_db:
                # sub device case.
                data_in_db_sub_device = SubDevice.objects.filter(sub_device_ip=request_data['did']).first()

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
                    resp_ticket_access_log = TicketAccessLog.objects.create(
                        ticket_qr_code=request_data.get("qrcde"),
                        device_ip=request_data.get('did', ''),
                        access_type=0,
                        device_scan=0,
                        sub_device_scan=1
                    )
                elif ticket.match_id != match_id_check:
                    resp_ticket_access_log =  TicketAccessLog.objects.create(
                        ticket_qr_code=request_data.get("qrcde"),
                        device_ip=request_data.get('did', ''),
                        access_type=0,
                        device_scan=0,
                        sub_device_scan=1
                    )
                elif ticket.ticket_used_subgate:
                    resp_ticket_access_log = TicketAccessLog.objects.create(
                        ticket_qr_code=ticket.ticket_code,
                        device_ip=request_data.get('did', ''),
                        access_type=2,
                        device_scan=0,
                        sub_device_scan=1
                    )
                else:
                    if not ticket.sector_code in sectors_allowed:
                        resp_ticket_access_log = TicketAccessLog.objects.create(
                            ticket_qr_code=ticket.ticket_code,
                            device_ip=request_data.get('did', ''),
                            access_type=4,
                            device_scan=0,
                            sub_device_scan=1
                        )
                    
                    else:
                        ticket.ticket_used = True
                        ticket.ticket_used_subgate = True
                        ticket.updated_at = datetime.now()
                        ticket.save(update_fields=["ticket_used", "updated_at", "ticket_used_subgate"])
                        resp_ticket_access_log = TicketAccessLog.objects.create(
                            ticket_qr_code=ticket.ticket_code,
                            device_ip=request_data.get('did', ''),
                            access_type=1,
                            device_scan=0,
                            sub_device_scan=1
                        )
                resp_ticket_access_log.created_at = ticket_acccess_date
                resp_ticket_access_log.save(update_fields=["created_at"])

            else: 
                machine_id = data_in_db.device_machine_id
                machine_data = Machine.objects.filter(id=machine_id).first()
                gate_id = machine_data.gate_id
                all_sector_data = Sector.objects.filter(gate_sector_id=gate_id)
                for sector_data in all_sector_data:
                    sectors_allowed.append(sector_data.sector_code)
                if ticket is None:
                    resp_ticket_access_log = TicketAccessLog.objects.create(
                        ticket_qr_code=request_data.get("qrcde"),
                        device_ip=request_data.get('did', ''),
                        created_at = ticket_acccess_date,
                        access_type=0
                    )
                elif ticket.match_id != match_id_check:
                    resp_ticket_access_log = TicketAccessLog.objects.create(
                        ticket_qr_code=request_data.get("qrcde"),
                        device_ip=request_data.get('did', ''),
                        created_at = ticket_acccess_date,
                        access_type=0,
                        device_scan=0,
                        sub_device_scan=1
                    )
                elif ticket.ticket_used:
                    resp_ticket_access_log = TicketAccessLog.objects.create(
                        ticket_qr_code=ticket.ticket_code,
                        device_ip=request_data.get('did', ''),
                        created_at = ticket_acccess_date,
                        access_type=2
                    )
                else:
                    if not ticket.sector_code in sectors_allowed:
                        resp_ticket_access_log = TicketAccessLog.objects.create(
                            ticket_qr_code=ticket.ticket_code,
                            device_ip=request_data.get('did', ''),
                            created_at = ticket_acccess_date,
                            access_type=4
                        )
                    
                    else:
                        ticket.ticket_used = True
                        ticket.updated_at = datetime.now()
                        ticket.save(update_fields=["ticket_used", "updated_at"])
                        resp_ticket_access_log = TicketAccessLog.objects.create(
                            ticket_qr_code=ticket.ticket_code,
                            device_ip=request_data.get('did', ''),
                            created_at = ticket_acccess_date,
                            access_type=1
                        )
                resp_ticket_access_log.created_at = ticket_acccess_date
                resp_ticket_access_log.save(update_fields=["created_at"])
        else:
            accred_card = AccreditationCard.objects.filter(accred_code=request_data.get("qrcde")).first()

            if accred_card is None:
                resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=request_data.get("qrcde"),created_at = ticket_acccess_date,card_type="Notapplicable",device_ip=request_data['did'],access_type=0,device_scan=0, sub_device_scan=1)

            data_in_db = Device.objects.filter(device_ip=request_data['did']).first()
            if not data_in_db:
                data_in_db_sub_device = SubDevice.objects.filter(sub_device_ip=request_data['did']).first()
                if not data_in_db_sub_device:
                    response_dict = {"msg": "device not found"}
                    pass
                
                sub_machine_id = data_in_db_sub_device.device_sub_machine_id
                sub_machine_data = SubMachine.objects.filter(id=sub_machine_id).first()
                sub_gate_id = sub_machine_data.sub_gate_id

                sector_code_accred = accred_card.sector_code
                accred_sector_data = AccredSector.objects.filter(sector_code=sector_code_accred)

                if accred_card is None:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=request_data.get("qrcde"),created_at = ticket_acccess_date,card_type="Notapplicable",device_ip=request_data['did'],access_type=0,device_scan=0, sub_device_scan=1)

                # cases when sector_check and limit_check is not present
                elif not accred_card.sector_check and not accred_card.limit_check:
                    if not accred_card.active:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=3,device_scan=0, sub_device_scan=1)
                    else:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=1,device_scan=0, sub_device_scan=1)

                # case when sector check is present and limit check is not
                elif accred_card.sector_check and not accred_card.limit_check:
                    if accred_sector_data.filter(gate_sectors__id=sub_gate_id).exists() or accred_sector_data.filter(subgate_sectors__id=sub_gate_id).exists():
                        if not accred_card.active:
                            resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=3,device_scan=0, sub_device_scan=1)
                        else:
                            resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=1,device_scan=0, sub_device_scan=1)
                    else:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=4,device_scan=0, sub_device_scan=1)

                # case when sector check is not present and limit check is present
                elif not accred_card.sector_check and accred_card.limit_check:
                    if accred_card.no_of_times_used >= accred_card.card_limit:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=2,device_scan=0, sub_device_scan=1)
                    elif not accred_card.active:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=3,device_scan=0, sub_device_scan=1)
                    else:
                        accred_card.updated_at = datetime.now()
                        accred_card.save(update_fields=["updated_at"])
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=1,device_scan=0, sub_device_scan=1)

                # case when sector check and limit check both are present
                elif accred_card.sector_check and accred_card.limit_check:

                    if accred_sector_data.filter(gate_sectors__id=sub_gate_id).exists() or accred_sector_data.filter(subgate_sectors__id=sub_gate_id).exists():
                        if accred_card.no_of_times_used >= accred_card.card_limit:
                            resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=2,device_scan=0, sub_device_scan=1)
                        elif not accred_card.active:
                            resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=3,device_scan=0, sub_device_scan=1)
                        else:
                            accred_card.updated_at = datetime.now()
                            accred_card.save(update_fields=["updated_at"])
                            resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=1,device_scan=0, sub_device_scan=1)
                    else:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=4,device_scan=0, sub_device_scan=1)

            else: 
                machine_id = data_in_db.device_machine_id
                machine_data = Machine.objects.filter(id=machine_id).first()
                gate_id = machine_data.gate_id
                sector_code_accred = accred_card.sector_code
                accred_sector_data = AccredSector.objects.filter(sector_code=sector_code_accred)
                # if accred_sector_data.filter(gate_sectors__id=gate_id).exists() or accred_sector_data.filter(subgate_sectors__id=gate_id).exists():

                # base case when accred_card is not present
                if accred_card is None:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=request_data.get("qrcde"),created_at = ticket_acccess_date,card_type="Notapplicable",device_ip=request_data['did'],access_type=0,)

                # cases when sector_check and limit_check is not present
                elif not accred_card.sector_check and not accred_card.limit_check:
                    if not accred_card.active:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=3,)
                    else:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=1,)

                # case when sector check is present and limit check is not
                elif accred_card.sector_check and not accred_card.limit_check:
                    if accred_sector_data.filter(gate_sectors__id=gate_id).exists() or accred_sector_data.filter(subgate_sectors__id=gate_id).exists():
                        if not accred_card.active:
                            resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=3,)
                        else:
                            resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=1,)
                    else:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=4,)

                # case when sector check is not present and limit check is present
                elif not accred_card.sector_check and accred_card.limit_check:
                    if accred_card.no_of_times_used >= accred_card.card_limit:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=2,)
                    elif not accred_card.active:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=3,)
                    else:
                        accred_card.no_of_times_used = accred_card.no_of_times_used + 1
                        accred_card.updated_at = datetime.now()
                        accred_card.save(update_fields=["no_of_times_used", "updated_at"])
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=1,)
                
                # case when sector check and limit check both are present
                elif accred_card.sector_check and accred_card.limit_check:

                    if accred_sector_data.filter(gate_sectors__id=gate_id).exists() or accred_sector_data.filter(subgate_sectors__id=gate_id).exists():
                        if accred_card.no_of_times_used >= accred_card.card_limit:
                            resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=2,)
                        elif not accred_card.active:
                            resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=3,)
                        else:
                            accred_card.no_of_times_used = accred_card.no_of_times_used + 1
                            accred_card.updated_at = datetime.now()
                            accred_card.save(update_fields=["no_of_times_used", "updated_at"])
                            resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=1,)
                    else:
                        resp_accred_access_log = AccreditationCardAccessLog.objects.create(accred_code=accred_card.accred_code,created_at = ticket_acccess_date,card_type=accred_card.accred_type,device_ip=request_data['did'],access_type=4,)

                resp_accred_access_log.created_at = ticket_acccess_date
                resp_accred_access_log.save(update_fields=["created_at"])

    response = {"status": "success", "msg": "logs inserted"}
    return Response(response, status.HTTP_200_OK)
