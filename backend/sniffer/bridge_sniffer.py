import requests
from scapy.all import sniff, IP
import collections
import time

# Configuration
NODE_API_URL = "http://localhost:5000/api/report-attack"
MY_IP = "10.53.3.87"  # Your Wi-Fi IP
THRESHOLD = 20  # Report IP after 20 packets (lowered for local network sensitivity)
packet_counts = collections.Counter()

def report_to_node(ip, count):
    try:
        data = {"ip": ip, "count": count}
        requests.post(NODE_API_URL, json=data)
        print(f"[!] Reported {ip} to Backend")
    except Exception as e:
        print(f"[X] Backend connection failed: {e}")

def process_packet(packet):
    if packet.haslayer(IP):
        src_ip = packet[IP].src
        if src_ip != MY_IP:
            packet_counts[src_ip] += 1
            if packet_counts[src_ip] > THRESHOLD:
                report_to_node(src_ip, packet_counts[src_ip])
                packet_counts[src_ip] = 0 

print(f"[*] Python Bridge Sniffer active on {MY_IP}...")
sniff(filter="ip", prn=process_packet, store=0)