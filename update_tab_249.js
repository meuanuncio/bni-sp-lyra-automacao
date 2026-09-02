const { google } = require('googleapis');
const path = require('path');
const { execSync } = require('child_process');
const fs = require('fs');
require('dotenv').config();

const pythonCode = `
import xml.etree.ElementTree as ET
import sys, json, re

sys.stdout.reconfigure(encoding='utf-8')

file_path = r'G:\\Meu Drive\\BNI\\ANFITRIÃO\\Reunioes Setembro\\002-09\\Relatório de Registro de Visitantes _01-09-2026-8-36-PM.xls'
tree = ET.parse(file_path)
root = tree.getroot()

ns = {'ss': 'urn:schemas-microsoft-com:office:spreadsheet'}

rows = []
for row in root.findall('.//ss:Row', ns):
    row_cells = []
    for cell in row.findall('ss:Cell', ns):
        idx = cell.attrib.get('{urn:schemas-microsoft-com:office:spreadsheet}Index')
        if idx:
            idx = int(idx) - 1
            while len(row_cells) < idx:
                row_cells.append('')
        data = cell.find('ss:Data', ns)
        val = data.text if data is not None and data.text is not None else ''
        row_cells.append(val.strip())
    if any(row_cells):
        rows.append(row_cells)

data_rows = rows[7:]

def normalize_phone(phone1, phone2):
    p1_clean = re.sub(r'[\\u200e\\u200f\\u202a-\\u202e\\xa0\\+=]', '', phone1).strip()
    p2_clean = re.sub(r'[\\u200e\\u200f\\u202a-\\u202e\\xa0\\+=]', '', phone2).strip()

    digits1 = ''.join(c for c in p1_clean if c.isdigit())
    digits2 = ''.join(c for c in p2_clean if c.isdigit())

    if digits2 and (len(digits2) >= 9 or not digits1 or len(digits1) == 8):
        fone = p2_clean
    elif p1_clean:
        fone = p1_clean
    else:
        fone = p2_clean

    digits_only = ''.join(c for c in fone if c.isdigit())

    if len(digits_only) == 12 and digits_only.startswith('0'):
        digits_only = digits_only[1:]
    elif len(digits_only) == 10 and digits_only.startswith('0'):
        digits_only = digits_only[1:]

    if len(digits_only) == 9 and digits_only.startswith('9'):
        digits_only = '11' + digits_only
    elif len(digits_only) == 8:
        digits_only = '11' + digits_only

    if len(digits_only) == 11 and not digits_only.startswith('55'):
        digits_only = '55' + digits_only
    elif len(digits_only) == 10 and not digits_only.startswith('55'):
        digits_only = '559' + digits_only[2:]

    return digits_only

paid_participants = [
    {
        'nome_busca': 'ana beatriz',
        'full_name': 'Ana Beatriz Costa Teles',
        'invited_by': 'ANA CAROLINA CATALANI COSTA',
        'fone': '5511939385601',
        'company': '',
        'specialty': ''
    },
    {
        'nome_busca': 'ana luiza',
        'full_name': 'Ana Luiza Baldoino dos Santos Pereira',
        'invited_by': 'BRUNA BITENCOURTE',
        'fone': '5511958277264',
        'company': 'Doce Lembrança',
        'specialty': 'Comércio (Outro)'
    },
    {
        'nome_busca': 'eloisa',
        'full_name': 'Eloisa Helena dos Santos Pelizari',
        'invited_by': 'ELAINE CRISTINA DOS SANTOS PELIZARI',
        'fone': '5511995231575',
        'company': '',
        'specialty': 'Comércio (Outro)'
    },
    {
        'nome_busca': 'hiroshi',
        'full_name': 'Hiroshi Hoshimoto',
        'invited_by': 'Marcelo da Silva Spinola',
        'fone': '5521982836759',
        'company': '',
        'specialty': ''
    },
    {
        'nome_busca': 'luiz gustavo',
        'full_name': 'Luiz Gustavo de Oliveira D Avilla',
        'invited_by': 'Maurício Massanori Fudo',
        'fone': '5511966197740',
        'company': 'Serena Nobre Cuidadora de Idosos',
        'specialty': 'Cuidados para Idosos'
    },
    {
        'nome_busca': 'marcos menezes',
        'full_name': 'Marcos Menezes',
        'invited_by': 'ANA CAROLINA CATALANI COSTA',
        'fone': '5511983967844',
        'company': '',
        'specialty': ''
    },
    {
        'nome_busca': 'marcus',
        'full_name': 'Marcus',
        'invited_by': 'Vanessa Silva Nascimento Teodozio',
        'fone': '5511984485577',
        'company': '',
        'specialty': ''
    },
    {
        'nome_busca': 'moacyr',
        'full_name': 'Moacyr Pelizari',
        'invited_by': 'ELAINE CRISTINA DOS SANTOS PELIZARI',
        'fone': '5511995231575',
        'company': '',
        'specialty': 'Comércio (Outro)'
    }
]

header = ['Nome', 'Nome completo', 'Nome da Empresa', 'Especialidade', 'Convidado Por:', 'Fone', 'Email', 'Tipo-convidado', 'Tipo', 'Presença', 'Pago']

result_rows = []
matched_paid = set()

for r in data_rows:
    first_name = r[1] if len(r) > 1 else ''
    last_name = r[2] if len(r) > 2 else ''
    company = r[4] if len(r) > 4 else ''
    profession = r[6] if len(r) > 6 else ''
    specialty = r[7] if len(r) > 7 else ''
    invited_by = r[9] if len(r) > 9 else ''
    phone1 = r[13] if len(r) > 13 else ''
    phone2 = r[15] if len(r) > 15 else ''
    email = r[18] if len(r) > 18 else ''
    guest_type = r[26] if len(r) > 26 else ''

    if last_name and not first_name.endswith(last_name):
        full_name = f'{first_name} {last_name}'.strip()
    else:
        full_name = first_name.strip()

    fone = normalize_phone(phone1, phone2)
    especialidade_final = specialty if specialty else profession

    # Check if paid
    is_paid = 'não'
    full_name_lower = full_name.lower()
    for idx_p, p in enumerate(paid_participants):
        if p['nome_busca'] in full_name_lower or full_name_lower in p['nome_busca']:
            is_paid = 'sim'
            matched_paid.add(idx_p)
            # Use updated full name & fone if provided in print
            if len(p['full_name']) > len(full_name):
                full_name = p['full_name']
            if p['fone']:
                fone = p['fone']
            break

    short_name = full_name.split(' ')[0] if full_name else ''

    result_rows.append([
        short_name,
        full_name,
        company,
        especialidade_final,
        invited_by,
        fone,
        email,
        guest_type,
        'presencial',
        '',
        is_paid
    ])

# Add missing paid participants not in XML report
for idx_p, p in enumerate(paid_participants):
    if idx_p not in matched_paid:
        short_name = p['full_name'].split(' ')[0]
        result_rows.append([
            short_name,
            p['full_name'],
            p['company'],
            p['specialty'],
            p['invited_by'],
            p['fone'],
            '',
            'Convidado',
            'presencial',
            '',
            'sim'
        ])

result_rows.sort(key=lambda x: x[1].lower())
final_data = [header] + result_rows

print(json.dumps(final_data, ensure_ascii=False))
`;

async function main() {
  fs.writeFileSync('scratch_extract_249.py', pythonCode, 'utf8');
  const jsonStr = execSync('python scratch_extract_249.py', { encoding: 'utf-8' });
  const rows = JSON.parse(jsonStr);

  console.log('Extracted rows count (inc header):', rows.length);

  const auth = new google.auth.GoogleAuth({
    keyFile: path.join(__dirname, 'credentials.json/hopeful-flash-491313-j3-b15b44a3921a.json'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const api = google.sheets({ version: 'v4', auth });

  await api.spreadsheets.values.clear({
    spreadsheetId: process.env.SHEET_ID,
    range: "'249 02-09'!A1:Z100",
  });

  const updateRes = await api.spreadsheets.values.update({
    spreadsheetId: process.env.SHEET_ID,
    range: `'249 02-09'!A1:K${rows.length}`,
    valueInputOption: 'RAW',
    requestBody: {
      values: rows,
    },
  });

  console.log('Sheet updated successfully:', updateRes.data.updatedCells, 'cells updated');
  if (fs.existsSync('scratch_extract_249.py')) {
    fs.unlinkSync('scratch_extract_249.py');
  }
}

main().catch(err => {
  console.error('Error:', err);
  if (fs.existsSync('scratch_extract_249.py')) {
    fs.unlinkSync('scratch_extract_249.py');
  }
  process.exit(1);
});
