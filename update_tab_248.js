const { google } = require('googleapis');
const path = require('path');
const { execSync } = require('child_process');
const fs = require('fs');
require('dotenv').config();

const pythonCode = `
import xml.etree.ElementTree as ET
import sys, json, re

sys.stdout.reconfigure(encoding='utf-8')

file_path = r'G:\\Meu Drive\\BNI\\ANFITRIÃO\\Reunioes Agosto\\26-08\\Relatório de Registro de Visitantes _26-08-2026-6-54-AM.xls'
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

result_rows = []
header = ['Nome', 'Nome completo', 'Nome da Empresa', 'Especialidade', 'Convidado Por:', 'Fone', 'Email', 'Tipo-convidado', 'Tipo', 'Presença', 'Pago']
result_rows.append(header)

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

    return digits_only if digits_only else fone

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

    short_name = full_name.split(' ')[0] if full_name else ''
    fone = normalize_phone(phone1, phone2)
    especialidade_final = specialty if specialty else profession

    result_rows.append([
        short_name,
        full_name,
        company,
        especialidade_final,
        invited_by,
        fone,
        email,
        guest_type,
        'online',
        '',
        'não se aplica'
    ])

guests = result_rows[1:]
guests.sort(key=lambda x: x[1].lower())
result_rows = [header] + guests

print(json.dumps(result_rows, ensure_ascii=False))
`;

async function main() {
  fs.writeFileSync('scratch_extract.py', pythonCode, 'utf8');
  const jsonStr = execSync('python scratch_extract.py', { encoding: 'utf-8' });
  const rows = JSON.parse(jsonStr);

  console.log('Extracted rows count (inc header):', rows.length);

  const auth = new google.auth.GoogleAuth({
    keyFile: path.join(__dirname, 'credentials.json/hopeful-flash-491313-j3-b15b44a3921a.json'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const api = google.sheets({ version: 'v4', auth });

  await api.spreadsheets.values.clear({
    spreadsheetId: process.env.SHEET_ID,
    range: "'248 - 26-08'!A1:Z100",
  });

  const updateRes = await api.spreadsheets.values.update({
    spreadsheetId: process.env.SHEET_ID,
    range: `'248 - 26-08'!A1:K${rows.length}`,
    valueInputOption: 'RAW',
    requestBody: {
      values: rows,
    },
  });

  console.log('Sheet updated successfully:', updateRes.data.updatedCells, 'cells updated');
  if (fs.existsSync('scratch_extract.py')) {
    fs.unlinkSync('scratch_extract.py');
  }
}

main().catch(err => {
  console.error('Error:', err);
  if (fs.existsSync('scratch_extract.py')) {
    fs.unlinkSync('scratch_extract.py');
  }
  process.exit(1);
});
