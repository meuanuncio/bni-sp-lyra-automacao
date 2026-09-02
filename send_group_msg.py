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

message_text = """📌 *ANFITRIÕES & CONVIDADOS — REUNIÃO PRESENCIAL 19/08* 📌

🏆 *RESUMO / RANKING DOS ANFITRIÕES:*
🥇 1º Anderson Itapetininga — 6 convidados
🥈 2º Ana Paula Santana Salzedas — 2 convidados
🥈 2º Marianne Zasso — 2 convidados
🥉 3º Davi Santos — 1 convidado
🥉 3º Taylor Rocha Miranda — 1 convidado
🥉 3º Marcelo da Silva Spinola — 1 convidado
🥉 3º Sueidh Moraes Diniz Valdivia — 1 convidado
🥉 3º Hiago Rufino — 1 convidado
🥉 3º Lisbhet Sanchez Quipo — 1 convidado
🥉 3º Emerson Camilo de Carvalho — 1 convidado
🥉 3º Wellington Nascimento Gusmão — 1 convidado
🥉 3º Marco Aurélio de Lima Souza — 1 convidado

────────────────────────────────────────
📊 *LISTA DETALHADA POR ANFITRIÃO:*

👤 *Anderson Itapetininga* (6 convidados)
  1. Aguinaldo — Grupo Carrara Portaria e Limpeza _(Limpeza Comercial)_
  2. Adriana Blazys — São Francisco Gestão de Documentos _(Serviços de Nuvem)_
  3. Julio Carrara — Grupo Carrara _(Limpeza Comercial)_
  4. Paulo Luiz Gomes — Paulo Luiz Gomes Advogados _(Direito Tributário)_
  5. Luciana Passos — São Francisco Gestão de Documentos _(Serviços de Nuvem)_
  6. Laisa Torres — Torres Marinho _(Advogado Trabalhista)_

👤 *Ana Paula Santana Salzedas* (2 convidados)
  7. Liliene dos Santos Silva — Totvs S.A. _(Organizações & Outros)_
  8. Luis Fernando Prado — My Home Gestão e Soluções Imobiliárias _(Incorporador Imobiliário)_

👤 *Marianne Zasso* (2 convidados)
  9. Thiago Pity — Vocalico _(Atividades Musicais / Eventos)_
  10. Suzana Queiroz — SQC Treinamentos _(Psicólogo / Desenvolvimento Humano)_

👤 *Davi Santos* (1 convidado)
  11. Bianca Almeida — Almeida Batista Engenharia e Consultoria _(Engenharia Civil)_

👤 *Taylor Rocha Miranda* (1 convidado)
  12. Gabriel Carvalho — FORMARCA _(Marcas e Patentes)_

👤 *Marcelo da Silva Spinola* (1 convidado)
  13. Fawler Cicone — Fawler Fisioterapia & Massoterapia _(Fisioterapeuta)_

👤 *Sueidh Moraes Diniz Valdivia* (1 convidado)
  14. Shirleine Diniz — Diniz Valdivia Advocacia Previdenciária _(Direito Previdenciário)_

👤 *Hiago Rufino* (1 convidado)
  15. Marcelo Martinelli — Arcantis Consulting _(Consultoria Estratégica)_

👤 *Lisbhet Sanchez Quipo* (1 convidado)
  16. Valdomiro Rocha — Embalagem _(Embalagem)_

👤 *Emerson Camilo de Carvalho* (1 convidado)
  17. Rodrigo Santos da Silva — BEM Imobiliária / Maximus _(Corretor de Imóveis)_

👤 *Wellington Nascimento Gusmão* (1 convidado)
  18. Luiz Pacheco — Luiz Pacheco Consultoria e Mentoria _(Consultoria Empresarial)_

👤 *Marco Aurélio de Lima Souza* (1 convidado)
  19. Paula Souza — Tananuvem Agência Digital _(Desenvolvimento de Sites)_

────────────────────────────────────────
👥 *Total de Convidados Confirmados:* 19"""

print("Fetching all groups to locate BNI Lyra...")
url_groups = f"{api_url}/group/fetchAllGroups/{instance}?getParticipants=false"
req_groups = urllib.request.Request(url_groups, headers={'apikey': api_key})

try:
    with urllib.request.urlopen(req_groups, context=ctx, timeout=90) as resp:
        groups = json.loads(resp.read().decode('utf-8'))
        print(f"Total groups fetched: {len(groups)}")
        
        target_group = None
        for g in groups:
            subject = g.get('subject', '')
            gid = g.get('id', '')
            if 'lyra' in subject.lower():
                target_group = g
                print(f"FOUND MATCHING GROUP: {subject} ({gid})")
                break

        if not target_group:
            print("No group found matching 'lyra'. Available groups:")
            for g in groups[:10]:
                print(f" - {g.get('subject')} ({g.get('id')})")
        else:
            group_jid = target_group.get('id')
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
            with urllib.request.urlopen(req_send, context=ctx, timeout=30) as send_resp:
                res_data = json.loads(send_resp.read().decode('utf-8'))
                print("Message sent successfully to group!")
                print("Response:", json.dumps(res_data, indent=2))
except Exception as e:
    print("Error:", e)
