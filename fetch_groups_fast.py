import urllib.request
import json
import ssl
import os
from dotenv import load_dotenv

load_dotenv()

api_url = os.getenv('EVOLUTION_URL')
instance = os.getenv('EVOLUTION_INSTANCE')
api_key = os.getenv('EVOLUTION_API_KEY')

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

# Try /chat/findChats
url = f"{api_url}/chat/findChats/{instance}"
req = urllib.request.Request(url, headers={'apikey': api_key})

try:
    with urllib.request.urlopen(req, context=ctx, timeout=30) as resp:
        data = json.loads(resp.read().decode('utf-8'))
        print('Total chats found:', len(data))
        for c in data:
            name = c.get('name') or c.get('pushName') or c.get('id', '')
            cid = c.get('id')
            if 'lyra' in str(name).lower() or 'bni' in str(name).lower() or 'lyra' in str(cid).lower():
                print(f"MATCH CHAT: ID={cid} | Name={name}")
except Exception as e:
    print('Error findChats:', e)
