# 📋 Regras e Fluxo Padrão de Trabalho — Reuniões BNI SP Lyra

Este documento registra as diretrizes oficiais de execução para o preparo e disparo de envios das reuniões semanais do BNI SP Lyra.

---

## 1. Preenchimento da Planilha do Google Sheets

### 📁 Fonte de Dados:
- Relatório de visitantes em formato XML (`Relatório de Registro de Visitantes _DD-MM-YYYY...xls`) localizado na pasta do Google Drive da reunião:
  `G:\Meu Drive\BNI\ANFITRIÃO\Reunioes Agosto\<DD-MM>` (ou mês correspondente).

### 🛠️ Mapeamento de Colunas (11 Campos):
1. **`Nome`**: Primeiro nome do convidado (ex: *Isabelle*, *Gabriel*, *João*).
2. **`Nome completo`**: Nome e sobrenome completos (higienizado contra duplicidades).
3. **`Nome da Empresa`**: Razão Social / Nome Fantasia.
4. **`Especialidade`**: Especialidade cadastrada (fallback para Profissão se vazio).
5. **`Convidado Por:`**: Membro anfitrião responsável pelo convite.
6. **`Fone`**: Priorização inteligente de número para WhatsApp:
   - O relatório Excel/XML possui colunas distintas para `Telefone` (Col 13) e `Celular` (Col 15).
   - Se a coluna `Telefone` contiver um número fixo (8 dígitos) ou formato incomum/estranho, **sempre verificar a coluna `Celular`**, pois ela frequentemente contém o número do celular/WhatsApp do convidado.
   - **Prioridade**: Dar preferência sempre ao número de celular (9 dígitos) em relação ao fixo para maximizar entregas no WhatsApp.
   - Remover caracteres de fórmula (`+` ou `=`) para não gerar erro `#ERROR!` no Google Sheets.
   - Se houver apenas número fixo (8 dígitos de SP), adicionar o DDD `11`.
7. **`Email`**: E-mail normalizado.
8. **`Tipo-convidado`**: `Convidado`, `Visitante` ou `Substituto`.
9. **`Tipo`**: `online` (ou `presencial`).
10. **`Presença`**: Vazio (preenchido após a reunião com `Sim` ou `Não`).
11. **`Pago`**: `não se aplica` (para reuniões online).

---

## 2. Fluxo de Envios Pré-Reunião (Véspera)

### ✉️ Passo 1: Envio de E-mails (Imediato)
Os e-mails são disparados via Resend API (`mail@heldergouvea.com.br`) contendo todos os detalhes da reunião, link do Zoom e lista de membros:
```bash
node bni.js --aba="<NOME_DA_ABA>" --etapa=pre --canal=email
```

### 💬 Passo 2: Envio de WhatsApp (Anti-Bloqueio)
Disparado via Evolution API (instância `helder_v3`) com diretrizes estritas contra spam:
- **Template**: Mensagem curta e objetiva **sem links externos em massa**.
- **Pergunta de Engajamento**: Finaliza perguntando se o convidado recebeu o e-mail ou se prefere o link por lá (força a resposta do receptor para elevar a reputação do número).
- **Delay**: **30 segundos** entre envios (`--delay=30`) para ritmo cadenciado e humano.

```bash
node bni.js --aba="<NOME_DA_ABA>" --etapa=pre --canal=whatsapp --delay=30
```

---

## 3. Fluxo de Envios Pós-Reunião (Agradecimento + Conexões + NPS)

### 📌 Pré-Requisito:
- Atualizar a coluna **`Presença`** no Google Sheets com **`Sim`** para os convidados que efetivamente compareceram à reunião.

### ✉️ Passo 1: E-mail Pós-Reunião Unificado (Reunião Online)
Nas reuniões online, os convidados presentes recebem um **único e-mail completo** que unifica:
1. **Agradecimento**: Mensagem de agradecimento pela presença.
2. **Conexões**: Link Permanente Corporativo com telefones dos membros (`https://bnisaopaulo.com.br/regiao-sao-paulo-bni-sp-lyra/pt-BR/index`) + Dica de networking.
3. **Avaliação NPS**: Link da pesquisa de satisfação do Google Forms.

```bash
node bni.js --aba="<NOME_DA_ABA>" --etapa=agradecimento --canal=email
```

### 💬 Passo 2: WhatsApp Pós-Reunião (Variações Alternadas A/B Anti-Bloqueio)
Para evitar detecção de spam pelo WhatsApp, o sistema alterna automaticamente duas variações de texto com perguntas de engajamento a cada envio:
- **Contato 1, 3, 5... (Opção 1)**: Pergunta se recebeu o e-mail certinho ou se prefere o envio da lista direta pelo WhatsApp.
- **Contato 2, 4, 6... (Opção 2)**: Variação de saudação e texto perguntando a preferência de envio.
- **Delay**: **30 segundos** entre envios (`--delay=30`).
- **Notificação ao Admin**: Envia aviso ao administrador com o link do NPS (`--notificar-admin=11983750144`).

```bash
node bni.js --aba="<NOME_DA_ABA>" --etapa=agradecimento --canal=whatsapp --delay=30 --notificar-admin=11983750144
```

---

## 3. Comunicação no Grupo Oficial do WhatsApp (`BNI Lyra`)

Após o preparo e envios individuais, devem ser enviados no grupo oficial **BNI Lyra** (`5511992535646-1595939343@g.us`):

1. **Arquivo PDF de Convidados**:
   - Enviar a lista em PDF (`Convidados BNI Lyra - <ABA>.pdf`) localizada na pasta do Google Drive `G:\Meu Drive\BNI\ANFITRIÃO\...`.
2. **Lista Detalhada por Anfitrião (Mensagem de Texto)**:
   - Agrupar convidados por anfitrião com contagem e pódio (🥇, 🥈, 🥉, 🏅).
   - **Regra de Nomenclatura**: Convidados diretos / sem anfitrião cadastrado devem obrigatoriamente ser denominados **`🎗️ Observador / Membro BNI`** (nunca usar *"Sem Anfitrião"* ou *"?"*).

---

## ⚙️ Configurações do Sistema (`.env`)
- **Instância Evolution API**: `helder_v3`
- **Servidor Evolution**: `https://evolution.meuanuncio.top`
- **Remetente E-mail**: `Helder (Time de Anfitriões) <mail@heldergouvea.com.br>`
