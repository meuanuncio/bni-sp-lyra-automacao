import urllib.request
import json
import ssl
import os
from google.oauth2 import service_account
from googleapiclient.discovery import build
import openpyxl

key_file = os.path.join(os.getcwd(), 'credentials.json', 'openclaw-sheets-bot-488501.json')
scopes = ['https://www.googleapis.com/auth/drive']

creds = service_account.Credentials.from_service_account_file(key_file, scopes=scopes)
drive_service = build('drive', 'v3', credentials=creds)

file_id = '1a8a70E2DxwJId7JkDEunSO3zCpZM8FFd'

print("Downloading file from Drive...")
request = drive_service.files().get_media(fileId=file_id)
file_path = 'downloaded_lista_presenca.xlsx'

with open(file_path, 'wb') as f:
    f.write(request.execute())

print("Downloaded successfully. Opening excel file...")
wb = openpyxl.load_workbook(file_path)
print("Sheet names:", wb.sheetnames)

for sheet_name in wb.sheetnames:
    ws = wb[sheet_name]
    print(f"\n--- SHEET: {sheet_name} (rows: {ws.max_row}, cols: {ws.max_column}) ---")
    for r in range(1, min(15, ws.max_row + 1)):
        row_vals = [ws.cell(r, c).value for c in range(1, min(15, ws.max_column + 1))]
        if any(row_vals):
            print(f"Row {r}: {row_vals}")
