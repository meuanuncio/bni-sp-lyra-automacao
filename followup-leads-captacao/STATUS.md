# Status — Follow-up de leads de captação (BNI Lyra)

> Documento de continuidade. Atualizar sempre que um novo lote de follow-up
> for disparado ou a situação de algum lead mudar. Ver `README.md` (nesta
> pasta) para o texto dos templates e `mensagens.json` para as variações.

## Contexto

Campanha de captação de novos membros do **BNI SP Lyra** via Meta Ads →
landing pages (`online.meuanuncio.me` e `presencial.meuanuncio.me`) →
webhook n8n (workflow **"[LP] BNI Lyra"**, `Pbw9NlZsSoVcz8uz`, no n8n do
projeto `ads-manager`) → planilha de leads.

- **Planilha:** [Leads BNI Lyra](https://docs.google.com/spreadsheets/d/1i2q-8oVakbqP09klxBNT3DtNywR-tP-FwkvSAHVRpvA),
  aba **"Página1"**.
- **Colunas:** A Nome · B Whatsapp · C Email · D Empresa · E Atuação ·
  F Data · G Utm Source · H Utm Medium · I Utm Campaign · J Utm Content ·
  K Observações.
- **Colunas UTM (G:J)** só existem/são preenchidas a partir de 2026-08-05
  (feature nova — leads antes disso nunca tiveram UTM capturado, não é
  dado perdido). Intervalo **A:J tem proteção de edição** no Sheets,
  liberada só para `gollvea@gmail.com` e a conta de serviço
  `openclaw-sheets-bot@openclaw-sheets-bot-488501.iam.gserviceaccount.com`.
- **Grupo interno de controle:** *Campanhas dias do convidado*
  (`120363407042912321@g.us`) — usado pra avisar o time quando um lote de
  follow-up é disparado ou pra postar lista de pendências.

## Fluxo de follow-up (3 mensagens)

Primeiro contato manual com o lead, sequência de 3 mensagens (saudação →
confirmação de recebimento do contato → pergunta qualificadora sobre
área/perfil ideal de cliente/parceiros). Ver `mensagens.json` pras 10
variações de cada mensagem (nunca repetir texto idêntico entre leads —
risco de bloqueio no WhatsApp) e regra de intervalo (4–5s entre envios).

**Instância WhatsApp:** `helder_v3` (número pessoal do Helder, mensagem em
1ª pessoa). Trocou de nome 3x em 2026-08-06 (`helder` → `helder_v2` →
`helder_v3`) por causa de uma sessão morta (`device_removed`) — ver seção
"Gotchas" abaixo antes de assumir que o nome ainda é esse.

## Histórico de disparos

| Data | Linhas | Qtde | Quem | Observação gravada | Notas |
|---|---|---|---|---|---|
| até 01/08 | 39–61 (várias) | ~16 | Helder (manual, sem script) | "follow - 1/08 - Helder - primeiro contato" | outreach manual, antes de qualquer automação |
| 27/07–06/08 | várias intercaladas | — | Tatiana/Marianne/Fabiola (time) | "Tatiana/Marianne - Primeiro contato DD.MM" | outreach manual do time, registrado direto na planilha |
| **2026-08-06** | **125–134** | **10** | Helder, via script (`ads-manager`) | "Helder - 1º contato 06/08" | 1º lote automatizado com este template; instância `helder_v3` recém-criada nesse dia |
| **2026-08-08** | **135–143** | **9** | Helder, via script | "Helder - 1º contato 08/08" | saudação "boa tarde" (regra: depois do meio-dia já é tarde) |
| **2026-08-08** | **77, 93, 99, 100** | **4** | Helder, via script | "Helder - fez abordagem dia 08/08" | eram os 4 casos "sem empresa - não chamei" / "mensagem luto - nem enviei" que tinham ficado pra trás — decidiu abordar mesmo assim |
| **2026-08-15** | **várias (22 leads)** | **22** | Helder, via `enviar_presencial.js` | "Helder - Convite presencial 19/08 (enviado 15/08)" | Disparo de convite presencial para reunião de 19/08 com rotação de 10 variações e delay padrão de 30s. |

Depois de cada lote: avisar o grupo *Campanhas dias do convidado* (texto
livre, ex.: "já entrei em contato com os leads das linhas X a Y").

## Situação em 2026-08-08 (fim do dia)

**Ainda não abordados (Observações em branco) — 15:**
Edinaldo Santos (19), Iago Teles (20), Carina (23), Bruna (32), Glaucia
(109), Iza Marinho (110), Erica Taise Silva de Melo (111), Oliver Gomes
(112), Ryan Amaral (113), Lui Rafael (114), Dayse Ferreira (115), Adrielle
Pesqueira da Silva (116), Vanessa (117), Daiana Stanguine (118), Thiago
Ferreira da Cunha (119).
→ Lista já compartilhada no grupo *Campanhas dias do convidado* em
08/08 (via instância `comercial`) "apenas para controle".

**Contatados mas sem resposta — 15:**
Paula Zobra (6), Cris Melo (8), Suelen Marques Militello (10), Priscila
Vetzcoski (11), Gisele Barbosa (13), Roberta Alba Folegatti (34), Jefferson
Henrique dos Santos Marques (35), Wanderson Ernani (36, respondeu 1x e
sumiu), Fabiana Silva (37, respondeu 1x e sumiu), Cinthia Pereira (63),
Lidiane Falabella (64), Talita Corrêa (65), Higor Assis (70), Gaston
Martínez Lomando (71), Leandro Argon (73).
→ Candidatos a um 2º follow-up, ainda não decidido/feito.

**Não dá pra abordar (número inválido/sem WhatsApp) — 5:**
Simone Grande Lins de Melo (38, dígito a mais no telefone), Rafael (72,
número não tem WhatsApp), Vânia Sofia (95), Renata Cristina Peretto (104),
Denis Pinto Tavares (105).

**Casos concluídos/resolvidos (não precisam de ação):**
Luan Lima (55, contato feito por e-mail, sem WhatsApp), Eduardo Mattos
(98, respondeu que não quer ir — recusou, não é "sem resposta").

## Pendências / próximos passos (retomar aqui)

- [ ] Decidir se os 15 "sem resposta" (lista acima) recebem um 2º
      follow-up, e com que texto/variação.
- [ ] Abordar os 15 "ainda não abordados" (lista acima) — só foram
      sinalizados no grupo, não contatados ainda.
- [ ] `mensagens.json` só tem o fluxo de "1º contato". Se o padrão de 2º
      follow-up for definido, documentar aqui (ou criar
      `mensagens-2o-followup.json` nesta mesma pasta).

## Gotchas técnicos (pra não repetir investigação)

- **Instância Evolution `helder_v3`**: se voltar a falhar ("Connection
  Closed" mesmo com `state: open` na API), não adianta tentar
  `logout`/`restart` na mesma instância — criar uma nova (`_v4`...) direto
  é mais rápido. Ver detalhes completos na memória do Claude Code
  ("evolution-instancia-helder-v3", projeto `ads-manager`).
- **Terminal Windows/PowerShell trunca emoji** (`UnicodeEncodeError` no
  `cp1252`) ao dar `print()` de resposta da Evolution API — rodar com
  `PYTHONIOENCODING=utf-8` ou não printar o payload cru.
- **Área/atuação do lead nem sempre encaixa em "Vi que você trabalha com
  {area}"** (ex.: "CEO", "Professora", "Operacional" soam estranhos com
  essa preposição) — nesses casos, reescrever a mensagem 3 na mão com "Vi
  que você é {area}" ou "atua como {area}" em vez de forçar o template
  genérico.
- **Envio real ≠ o que o script "achava"**: sempre dá pra confirmar
  timestamp real de entrega via `POST /chat/findMessages/{instancia}`
  (Evolution API) se o Helder desconfiar que o intervalo entre mensagens
  não foi respeitado.
- Scripts Python usados pra gerar/disparar esses lotes ficaram no
  scratchpad da sessão do Claude Code (`ads-manager`, fora deste repo) —
  não foram salvos como script permanente. Se for automatizar de vez,
  portar a lógica de `mensagens.json` pra uma função nova em
  `src/templates.js` + comando no `bni.js` (ver nota no `README.md` desta
  pasta).
