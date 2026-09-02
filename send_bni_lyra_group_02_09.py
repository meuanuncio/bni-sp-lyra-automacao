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

group_jid = "5511992535646-1595939343@g.us"

message_text = """📌 *ANFITRIÕES & CONVIDADOS — REUNIÃO PRESENCIAL 02/09* 📌

🏆 *RESUMO / RANKING DOS ANFITRIÕES:*
🥇 1º ANA CAROLINA CATALANI COSTA — 2 convidados
🥇 1º ELAINE CRISTINA DOS SANTOS PELIZARI — 2 convidados
🥈 2º Bruna Cícero Bitencourte — 1 convidado
🥈 2º Diego Feiten Rodrigues — 1 convidado
🥈 2º Marcelo da Silva Spinola — 1 convidado
🥈 2º Maurício Massanori Fudo — 1 convidado
🥈 2º Sueidh Moraes Diniz Valdivia — 1 convidado
🥈 2º Vanessa Silva Nascimento Teodozio — 1 convidado

────────────────────────────────────────
📊 *LISTA DETALHADA POR ANFITRIÃO:*

👤 *ANA CAROLINA CATALANI COSTA* (2 convidados)
  1. Ana Beatriz Costa Teles
  2. Marcos Menezes

👤 *ELAINE CRISTINA DOS SANTOS PELIZARI* (2 convidados)
  3. Eloisa Helena dos Santos Pelizari _(Comércio (Outro))_
  4. Moacyr Pelizari _(Comércio (Outro))_

👤 *Bruna Cícero Bitencourte* (1 convidado)
  5. Ana Luiza Baldoino dos Santos Pereira — Doce Lembrança _(Comércio (Outro))_

👤 *Diego Feiten Rodrigues* (1 convidado)
  6. Eduardo Rodrigues do Vale — CONTROL GESTÃO _(Softwares ERP)_

👤 *Marcelo da Silva Spinola* (1 convidado)
  7. Hiroshi Hoshimoto

👤 *Maurício Massanori Fudo* (1 convidado)
  8. Luiz Gustavo de Oliveira D Avilla — Serena Nobre Cuidadora de Idosos _(Cuidados para Idosos)_

👤 *Sueidh Moraes Diniz Valdivia* (1 convidado)
  9. Rodrigo Silva — DINIZ VALDIVIA SOC IND ADVOCACIA _(Direito Previdenciário)_

👤 *Vanessa Silva Nascimento Teodozio* (1 convidado)
  10. Marcus

────────────────────────────────────────
👥 *Total de Convidados Confirmados:* 10"""

def main():
    print(f"Sending ranking message to group {group_jid}...")
    url_send = f"{api_url}/message/sendText/{instance}"
    payload = {
        "number": group_jid,
        "text": message_text
    }
    body = json.dumps(payload).encode('utf-8')
    req_send = urllib.request.Request(
        url_send, 
        data=body, 
        headers={'apikey': api_key, 'Content-Type': 'application/json'}
    )

    try:
        with urllib.request.urlopen(req_send, context=ctx, timeout=30) as send_resp:
            res_data = json.loads(send_resp.read().decode('utf-8'))
            print("Message sent successfully to group BNI Lyra!")
            print("Response:", json.dumps(res_data, indent=2))
    except Exception as e:
        print("Error sending message to group:", e)

if __name__ == '__main__':
    main()
