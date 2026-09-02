import urllib.request
import json
import ssl
import os
from dotenv import load_dotenv

load_dotenv()

api_url = os.getenv('EVOLUTION_URL')
instance = os.getenv('EVOLUTION_INSTANCE')
api_key = os.getenv('EVOLUTION_API_KEY')

url = f"{api_url}/group/fetchAllGroups/{instance}?getParticipants=false"
req = urllib.request.Request(url, headers={'apikey': api_key})

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

print("Fetching all groups (timeout=60s)...")
try:
    with urllib.request.urlopen(req, context=ctx, timeout=60) as resp:
        data = json.loads(resp.read().decode('utf-8'))
        print('Total groups found:', len(data))
        for g in data:
            gid = g.get('id')
            subject = g.get('subject', '')
            if 'lyra' in subject.lower() or 'bni' in subject.lower():
                print(f"MATCH: ID={gid} | Subject={subject}")
            else:
                print(f"Group ID: {gid} | Subject: {subject}")
except Exception as e:
    print('Error:', e)
