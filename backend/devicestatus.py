'''
from flask import Flask, jsonify
import platform
import subprocess
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
ALLOWED_HOSTS = [
    '192.168.8.10', '192.168.8.11', '192.168.8.12', '192.168.8.77', '192.168.8.78',
    '192.168.8.86', '192.168.8.75', '192.168.8.76', '192.168.8.71', '192.168.8.72',
    '192.168.8.73', '192.168.8.74', '192.168.8.135','192.168.8.100', 'localhost', '192.168.8.69',
    '192.168.8.70', '192.168.8.67', '192.168.8.68', '192.168.8.63', '192.168.8.64',
    '192.168.8.65', '192.168.8.66', '192.168.8.61', '192.168.8.62', '192.168.8.57',
    '192.168.8.58', '192.168.8.59', '192.168.8.60', '192.168.8.53', '192.168.8.54',
    '192.168.8.55', '192.168.8.56', '192.168.8.51', '192.168.8.52', '192.168.8.47',
    '192.168.8.48', '192.168.8.49', '192.168.8.50', '192.168.8.45', '192.168.8.46',
    '192.168.8.41', '192.168.8.42', '192.168.8.43', '192.168.8.44', '192.168.8.39',
    '192.168.8.40', '192.168.8.35', '192.168.8.36', '192.168.8.37', '192.168.8.38',
    '192.168.8.33', '192.168.8.34', '192.168.8.31', '192.168.8.32', '192.168.8.27',
    '192.168.8.28', '192.168.8.29', '192.168.8.30', '192.168.8.23', '192.168.8.24',
    '192.168.8.25', '192.168.8.26', '192.168.8.21', '192.168.8.22', '192.168.8.17',
    '192.168.8.18', '192.168.8.19', '192.168.8.20', '192.168.8.13', '192.168.8.14',
    '192.168.8.15', '192.168.8.16', '192.168.8.80', '192.168.8.81', '192.168.8.82',
    '192.168.8.83', '192.168.8.84', '192.168.8.85'
]

def ping_ip(ip_address):
    param = "-n" if platform.system().lower() == "windows" else "-c"
    command = ["ping", param, "1", ip_address]
    try:
        subprocess.run(command, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        return True
    except subprocess.CalledProcessError:
        return False

@app.route('/ping-devices', methods=['GET'])
def ping_devices():
    reachable = []
    unreachable = []

    for ip in ALLOWED_HOSTS:
        if ip == "*":
            continue
        result = ping_ip(ip)
        (reachable if result else unreachable).append(ip)

    return jsonify({
        "reachable": reachable,
        "unreachable": unreachable
    })

if __name__ == '__main__':
    app.run(debug=True)
'''

from flask import Flask, jsonify
import mysql.connector
import platform
import subprocess
import threading
import time

from flask_cors import CORS

from flask import send_file, jsonify, request
import openpyxl
from openpyxl.utils import get_column_letter
from io import BytesIO
import mysql.connector
from datetime import datetime
import pytz
app = Flask(__name__)
CORS(app)

db_config = {'host': 'localhost','user': 'root','password': '','database': 'housysipl2025'}

ALLOWED_HOSTS = [
    '192.168.8.10', '192.168.8.11', '192.168.8.12', '192.168.8.77', '192.168.8.78',
    '192.168.8.86', '192.168.8.75', '192.168.8.76', '192.168.8.71', '192.168.8.72',
    '192.168.8.73', '192.168.8.74', '192.168.8.100', 'localhost', '192.168.8.69',
    '192.168.8.70', '192.168.8.67', '192.168.8.68', '192.168.8.63', '192.168.8.64',
    '192.168.8.65', '192.168.8.66', '192.168.8.61', '192.168.8.62', '192.168.8.57',
    '192.168.8.58', '192.168.8.59', '192.168.8.60', '192.168.8.53', '192.168.8.54',
    '192.168.8.55', '192.168.8.56', '192.168.8.51', '192.168.8.52', '192.168.8.47',
    '192.168.8.48', '192.168.8.49', '192.168.8.50', '192.168.8.45', '192.168.8.46',
    '192.168.8.41', '192.168.8.42', '192.168.8.43', '192.168.8.44', '192.168.8.39',
    '192.168.8.40', '192.168.8.35', '192.168.8.36', '192.168.8.37', '192.168.8.38',
    '192.168.8.33', '192.168.8.34', '192.168.8.31', '192.168.8.32', '192.168.8.27',
    '192.168.8.28', '192.168.8.29', '192.168.8.30', '192.168.8.23', '192.168.8.24',
    '192.168.8.25', '192.168.8.26', '192.168.8.21', '192.168.8.22', '192.168.8.17',
    '192.168.8.18', '192.168.8.19', '192.168.8.20', '192.168.8.13', '192.168.8.14',
    '192.168.8.15', '192.168.8.16', '192.168.8.80', '192.168.8.81', '192.168.8.82',
    '192.168.8.83', '192.168.8.84', '192.168.8.85'
]

reachable = []
unreachable = []

def ping_ip(ip_address):
    param = "-n" if platform.system().lower() == "windows" else "-c"
    command = ["ping", param, "1", ip_address]
    try:
        result = subprocess.run(command, capture_output=True, text=True, timeout=1)
        output = result.stdout.lower()
        if "reply from" in output or "bytes from" in output:
            print(f"{ip_address} is reachable")
            return True
        print(f"{ip_address} is unreachable")
        return False
    except subprocess.SubprocessError:
        print(f"Error pinging {ip_address}")
        return False

def update_reachability_once():
    global reachable, unreachable
    current_reachable = []
    current_unreachable = []

    for ip in ALLOWED_HOSTS:
        if ping_ip(ip):
            current_reachable.append(ip)
        else:
            current_unreachable.append(ip)

    reachable[:] = current_reachable
    unreachable[:] = current_unreachable
    print(f"[Check done at {time.strftime('%X')}]")

def start_background_reachability_check():
    def loop():
        while True:
            update_reachability_once()
            time.sleep(120)

    threading.Thread(target=loop, daemon=True).start()

'''
@app.route('/ping-devices', methods=['GET'])
def ping_devices():
    return jsonify({
        "reachable": reachable,
        "unreachable": unreachable
    })
'''

import re

@app.route('/ping-devices', methods=['GET'])
def ping_devices():
    try:
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor()

        if unreachable:
            format_strings = ','.join(['%s'] * len(unreachable))
            query = f"""
                SELECT device_ip, device_name
                FROM device
                WHERE device_ip IN ({format_strings})
            """
            cursor.execute(query, tuple(unreachable))
            rows = cursor.fetchall()

            unreachable_devices = {
                ip: re.sub(r'\s*\(.*?\)', '', name).strip()
                for ip, name in rows
            }
        else:
            unreachable_devices = {}

        cursor.close()
        conn.close()

        return jsonify({
            "unreachable": unreachable_devices
        })

    except mysql.connector.Error as e:
        print("Error fetching device map:", e)
        return jsonify({"error": "Database error"}), 500


@app.route('/gate_summary_accred', methods=['GET'])
def gate_summary_accred():
    try:
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor(dictionary=True)

        # Query gate counts grouped by device_ip and card_type
        cursor.execute("""
            SELECT device_ip, card_type, COUNT(*) AS people_count
            FROM accreditation_card_access_log
            WHERE created_at >= '2025-04-05 09:00:00' AND access_type = 1
            GROUP BY device_ip, card_type
        """)
        gate_data = cursor.fetchall()

        # Get all device names
        cursor.execute("SELECT device_ip, device_name FROM device")
        devices = cursor.fetchall()
        device_map = {d['device_ip']: d['device_name'] for d in devices}

        # Organize counts per device and card_type
        summary = {}
        total_people = {'local': 0, 'central': 0}

        for row in gate_data:
            ip = row['device_ip']
            card_type = row['card_type']
            count = row['people_count']

            if ip not in summary:
                summary[ip] = {
                    'device_ip': ip,
                    'device_name': device_map.get(ip, "Unknown"),
                    'local_count': 0,
                    'central_count': 0
                }

            if card_type == 'local':
                summary[ip]['local_count'] += count
                total_people['local'] += count
            elif card_type == 'central':
                summary[ip]['central_count'] += count
                total_people['central'] += count

        return jsonify({
            'total_people': total_people,
            'gate_stats': list(summary.values())
        })

    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500
    finally:
        if conn.is_connected():
            cursor.close()
            conn.close()

@app.route('/gate_summary_ticket', methods=['GET'])
def gate_summary_ticket():
    try:
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor(dictionary=True)

        # Query gate counts
        cursor.execute("""
            SELECT device_ip, COUNT(*) AS people_count
            FROM ticket_access_log
            WHERE created_at >= '2025-04-05 09:00:00' and access_type = 1
            GROUP BY device_ip
        """)
        gate_data = cursor.fetchall()

        # Get all device names
        cursor.execute("SELECT device_ip, device_name FROM device")
        devices = cursor.fetchall()
        device_map = {d['device_ip']: d['device_name'] for d in devices}

        total_people = 0
        result = []

        for row in gate_data:
            ip = row['device_ip']
            count = row['people_count']
            total_people += count

            result.append({
                'device_ip': ip,
                'device_name': device_map.get(ip, "Unknown"),
                'people_count': count
            })

        return jsonify({
            'total_people': total_people,
            'gate_stats': result
        })

    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500
    finally:
        if conn.is_connected():
            cursor.close()
            conn.close()


'''
@app.route('/gate_summary_ticket', methods=['GET'])
def gate_summary_ticket_excel():
    try:
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor(dictionary=True)

        # Input: GMT times from request
        date_str = request.args.get('date', '2025-04-05')
        time_from = request.args.get('from', '05:00')
        time_to = request.args.get('to', '06:00')
        gmt_range_str = f"{time_from} to {time_to} GMT"

        # Convert GMT to IST for DB querying
        gmt = pytz.timezone('GMT')
        ist = pytz.timezone('Asia/Kolkata')

        gmt_start = gmt.localize(datetime.strptime(f"{date_str} {time_from}", "%Y-%m-%d %H:%M"))
        gmt_end = gmt.localize(datetime.strptime(f"{date_str} {time_to}", "%Y-%m-%d %H:%M"))

        ist_start = gmt_start.astimezone(ist).strftime("%Y-%m-%d %H:%M:%S")
        ist_end = gmt_end.astimezone(ist).strftime("%Y-%m-%d %H:%M:%S")
        print("IST Start Time:", ist_start, flush=True)
        print("IST End Time:", ist_end, flush=True)

        # Query in IST range
        cursor.execute("""
            SELECT device_ip, COUNT(*) AS people_count
            FROM ticket_access_log
            WHERE created_at BETWEEN %s AND %s
              AND access_type = 1
            GROUP BY device_ip
        """, (ist_start, ist_end))
        gate_data = cursor.fetchall()

        # Get device names
        cursor.execute("SELECT device_ip, device_name FROM device")
        devices = cursor.fetchall()
        device_map = {d['device_ip']: d['device_name'] for d in devices}

        # Excel
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Gate Summary"

        headers = ['Device IP', 'Device Name', 'People Count', 'Time Range (GMT)']
        ws.append(headers)

        total_people = 0
        for row in gate_data:
            ip = row['device_ip']
            count = row['people_count']
            total_people += count
            ws.append([ip, device_map.get(ip, "Unknown"), count, gmt_range_str])

        # Total
        ws.append(["", "Total People", total_people, gmt_range_str])

        # Autosize columns
        for col in ws.columns:
            max_len = max(len(str(cell.value)) for cell in col if cell.value)
            ws.column_dimensions[get_column_letter(col[0].column)].width = max_len + 2

        # File stream
        file_stream = BytesIO()
        wb.save(file_stream)
        file_stream.seek(0)

        filename = f"gate_summary_{date_str}_{time_from.replace(':','')}-{time_to.replace(':','')}_GMT.xlsx"

        return send_file(file_stream,
                         download_name=filename,
                         as_attachment=True,
                         mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')

    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500
    finally:
        if conn.is_connected():
            cursor.close()
            conn.close()
'''

if __name__ == '__main__':
    threading.Thread(target=update_reachability_once, daemon=True).start()
    start_background_reachability_check()
    app.run(debug=True)
