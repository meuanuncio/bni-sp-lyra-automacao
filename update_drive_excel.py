import os
import openpyxl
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

print("Loading excel workbook...")
wb = openpyxl.load_workbook(file_path)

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
    # Copy sheet '245' as template for '247'
    ws_template = wb['245']
    ws_247 = wb.copy_worksheet(ws_template)
    ws_247.title = '247'
    # Move '247' to the front (index 0)
    wb._sheets.remove(ws_247)
    wb._sheets.insert(0, ws_247)

# Set headers for meeting 247
ws_247['A1'] = "     LYRA     Lista de Presença"
ws_247['B2'] = "Nome dos membros"
ws_247['C2'] = "Reunião nº 247 -   Presencial Data:  19/08/2026"
ws_247['D2'] = "Horário de chegada"

# Clear existing member rows from row 3 to max_row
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
    
    # Copy formatting from row 3 of template sheet 245 if available
    ws_245 = wb['245']
    if ws_245.cell(3, 1).font: cell_a.font = copy(ws_245.cell(3, 1).font)
    if ws_245.cell(3, 2).font: cell_b.font = copy(ws_245.cell(3, 2).font)

print(f"Sheet '247' updated with {len(membros)} members!")

# 2. Also update master list 'Página2' if present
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
    print(f"Sheet 'Página2' updated with {len(membros)} members!")

updated_file_path = 'updated_lista_presenca.xlsx'
wb.save(updated_file_path)
print("Saved local updated excel file.")

# 3. Upload back to Google Drive
print(f"Uploading updated file back to Google Drive (fileId: {file_id})...")
media = MediaFileUpload(updated_file_path, mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', resumable=True)

updated_drive_file = drive_service.files().update(
    fileId=file_id,
    media_body=media,
    fields='id, name, modifiedTime'
).execute()

print("Google Drive file updated successfully!")
print("Updated File Details:", updated_drive_file)
