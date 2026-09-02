import os
import openpyxl
from openpyxl.drawing.image import Image
from copy import copy
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

key_file = os.path.join(os.getcwd(), 'credentials.json', 'openclaw-sheets-bot-488501.json')
scopes = ['https://www.googleapis.com/auth/drive']

creds = service_account.Credentials.from_service_account_file(key_file, scopes=scopes)
drive_service = build('drive', 'v3', credentials=creds)

file_id = '1a8a70E2DxwJId7JkDEunSO3zCpZM8FFd'
file_path = 'downloaded_lista_presenca.xlsx'

print("Loading original excel workbook...")
wb = openpyxl.load_workbook(file_path)

ws_245 = wb['245']

# Extract BNI Logo image bytes from sheet 245
if getattr(ws_245, '_images', None) and len(ws_245._images) > 0:
    img_bytes = ws_245._images[0].ref.getvalue()
    with open('bni_logo.png', 'wb') as f:
        f.write(img_bytes)
    print("Logo extracted and saved to bni_logo.png")

# Updated 48 members from 19/08 Mapa de Referências (Pages 2 & 3) in alphabetical order
membros = [
    'Adauri Carvalho',
    'Adélia Maia',
    'Alexandre Costa',
    'Ana Cathalanni',
    'Ana Paula Salzedas',
    'Anderson Itapetininga',
    'André Sales',
    'Beatriz Paslar',
    'Beth Matias',
    'Bruna Bitencourte',
    'Bruno Dantas',
    'Cristiane Angélico',
    'Danilo Giovani Galluzzi',
    'Davi Santos',
    'Denilson Moura',
    'Diego Feiten',
    'Emerson Camilo',
    'Fabio Lima',
    'Fabíola Davoglio',
    'Gabriela Jaciuk',
    'Gabriela Pontes',
    'Helder Gouvea',
    'Hiago Rufino',
    'João Raposo',
    'Juliana Sueyasu',
    'Lisbeth Sanchez',
    'Luciana Spinardi',
    'Marcelo Couceiro',
    'Marcelo Spínola',
    'Marco Antônio Trentin',
    'Marco Aurélio de Lima Souza',
    'Marcos Aurélio Santos',
    'Marcus Spaini',
    'Mariana Hampshire',
    'Marianne Zasso',
    'Mauricio Fudo',
    'Miyako Kohata',
    'Renan Silveira',
    'Renato Spedo',
    'Renato Zanoni',
    'Rodrigo Gomes',
    'Ronaldo Silva',
    'Sergio Kenji Yokoyama',
    'Sueidh Valdivia',
    'Tatiana Meletti',
    'Taylor Miranda',
    'Vanessa Nascimento',
    'Wellington Gusmão'
]

# 1. Create or update sheet '247'
if '247' in wb.sheetnames:
    ws_247 = wb['247']
else:
    ws_247 = wb.copy_worksheet(ws_245)
    ws_247.title = '247'
    wb._sheets.remove(ws_247)
    wb._sheets.insert(0, ws_247)

# Set headers for meeting 247
ws_247['A1'] = "     LYRA     Lista de Presença"
ws_247['B2'] = "Nome dos membros"
ws_247['C2'] = "Reunião nº 247 -   Presencial Data:  19/08/2026"
ws_247['D2'] = "Horário de chegada"

# Copy column widths and row heights from 245
for col in ['A', 'B', 'C', 'D', 'E']:
    if col in ws_245.column_dimensions:
        ws_247.column_dimensions[col].width = ws_245.column_dimensions[col].width

for r in range(1, 60):
    if r in ws_245.row_dimensions:
        ws_247.row_dimensions[r].height = ws_245.row_dimensions[r].height

# Clear existing member rows from row 3 onwards
for r in range(3, max(100, ws_247.max_row + 1)):
    ws_247.cell(row=r, column=1).value = None
    ws_247.cell(row=r, column=2).value = None
    ws_247.cell(row=r, column=3).value = None
    ws_247.cell(row=r, column=4).value = None

# Populate 48 members
for idx, nome in enumerate(membros, 1):
    r = idx + 2 # row 3 onwards
    cell_a = ws_247.cell(row=r, column=1, value=float(idx))
    cell_b = ws_247.cell(row=r, column=2, value=nome)
    
    # Copy formatting from template cell row 3
    if ws_245.cell(3, 1).font: cell_a.font = copy(ws_245.cell(3, 1).font)
    if ws_245.cell(3, 2).font: cell_b.font = copy(ws_245.cell(3, 2).font)
    if ws_245.cell(3, 1).border: cell_a.border = copy(ws_245.cell(3, 1).border)
    if ws_245.cell(3, 2).border: cell_b.border = copy(ws_245.cell(3, 2).border)
    if ws_245.cell(3, 1).alignment: cell_a.alignment = copy(ws_245.cell(3, 1).alignment)
    if ws_245.cell(3, 2).alignment: cell_b.alignment = copy(ws_245.cell(3, 2).alignment)

# Re-attach logo image to cell A1 of sheet 247
if os.path.exists('bni_logo.png'):
    logo = Image('bni_logo.png')
    logo.width = 45
    logo.height = 30
    ws_247.add_image(logo, 'A1')
    print("Logo image added to cell A1 of sheet '247'")

# Also check other sheets and ensure they keep logo image
for sname in wb.sheetnames:
    ws = wb[sname]
    if sname not in ['Página1', 'Página2', 'Table 1']:
        if not getattr(ws, '_images', None) or len(ws._images) == 0:
            if os.path.exists('bni_logo.png'):
                img = Image('bni_logo.png')
                img.width = 45
                img.height = 30
                ws.add_image(img, 'A1')

# 2. Also update master list 'Página2'
if 'Página2' in wb.sheetnames:
    ws_p2 = wb['Página2']
    ws_p2['A1'] = 'Nº'
    ws_p2['B1'] = 'Nome'
    for r in range(2, max(100, ws_p2.max_row + 1)):
        ws_p2.cell(row=r, column=1).value = None
        ws_p2.cell(row=r, column=2).value = None
    for idx, nome in enumerate(membros, 1):
        ws_p2.cell(row=idx+1, column=1, value=float(idx))
        ws_p2.cell(row=idx+1, column=2, value=nome)

updated_file_path = 'updated_lista_presenca_with_logo.xlsx'
wb.save(updated_file_path)
print("Saved updated excel file with logo.")

# 3. Upload back to Google Drive
print(f"Uploading updated file to Google Drive (fileId: {file_id})...")
media = MediaFileUpload(updated_file_path, mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', resumable=True)

updated_drive_file = drive_service.files().update(
    fileId=file_id,
    media_body=media,
    fields='id, name, modifiedTime'
).execute()

print("Google Drive file updated successfully with logo!")
print("Updated File Details:", updated_drive_file)
