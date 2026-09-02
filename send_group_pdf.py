import urllib.request
import json
import ssl
import os
import base64
from dotenv import load_dotenv

load_dotenv()

api_url = os.getenv('EVOLUTION_URL')
instance = os.getenv('EVOLUTION_INSTANCE')
api_key = os.getenv('EVOLUTION_API_KEY')

group_jid = "5511992535646-1595939343@g.us"
pdf_path = r"G:\Meu Drive\BNI\ANFITRIÃO\Reunioes Agosto\19-08\Convidados BNI Lyra - 247 - 19-08.pdf"

print(f"Reading PDF file: {pdf_path}")
with open(pdf_path, 'rb') as f:
    pdf_bytes = f.read()

b64_media = base64.b64encode(pdf_bytes).decode('utf-8')

payload = {
    "number": group_jid,
    "mediatype": "document",
    "mimetype": "application/pdf",
    "caption": "📄 Convidados BNI Lyra - 247 - 19-08",
    "media": b64_media,
    "fileName": "Convidados BNI Lyra - 247 - 19-08.pdf"
}

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

url_send = f"{api_url}/message/sendMedia/{instance}"
body = json.dumps(payload).encode('utf-8')

req = urllib.request.Request(
    url_send, 
    data=body, 
    headers={'apikey': api_key, 'Content-Type': 'application/json'}
)

print(f"Sending PDF to group {group_jid}...")
try:
    with urllib.request.urlopen(req, context=ctx, timeout=60) as send_resp:
        res_data = json.loads(send_resp.read().decode('utf-8'))
        print("PDF sent successfully to group BNI Lyra!")
        print("Response:", json.dumps(res_data, indent=2))
except Exception as e:
    print("Error sending PDF to group:", e)
