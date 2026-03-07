from fpdf import FPDF
import os
from datetime import datetime
from app.db.database import get_company_context

class InvoicePDF(FPDF):
    main_font = "Arial" # Default fallback
    
    def header(self):
        self.set_font(self.main_font, 'B', 20)
        self.cell(0, 15, 'FAKTURA / DAŇOVÝ DOKLAD', border=0, ln=1, align='L')
        self.ln(5)

    def footer(self):
        self.set_y(-15)
        self.set_font(self.main_font, '', 8)
        self.set_text_color(128, 128, 128)
        self.cell(0, 10, f'Strana {self.page_no()}', 0, 0, 'C')

def generate_invoice_pdf(client_name: str, items: list, filename: str) -> str:
    # Získání profilu uživatele-vystavovatele
    seller = get_company_context("default") or {}
    
    seller_name = seller.get('company_name', 'Neuvedeno')
    seller_ico = seller.get('ico', 'Neuvedeno')
    seller_address = seller.get('address', 'Neuvedeno')
    seller_vat = seller.get('vat_regime', 'Neplátce')
    seller_bank = seller.get('bank_account', 'Neuvedeno')

    pdf = InvoicePDF()
    
    font_path = os.path.join(os.path.dirname(__file__), '..', 'utils', 'fonts', 'Roboto-Regular.ttf')
    font_bold_path = os.path.join(os.path.dirname(__file__), '..', 'utils', 'fonts', 'Roboto-Bold.ttf')
    
    if os.path.exists(font_path) and os.path.exists(font_bold_path):
        pdf.add_font("Roboto", "", font_path, uni=True)
        pdf.add_font("Roboto", "B", font_bold_path, uni=True)
        main_font = "Roboto"
    else:
        main_font = "Arial"

    pdf.main_font = main_font
    pdf.add_page()

    pdf.set_font(main_font, '', 10)
    
    # Dodavatel a Odběratel (Vedle sebe)
    # X starting points
    col1 = 15
    col2 = 110

    # Row 1: Nadpisy
    pdf.set_font(main_font, 'B', 12)
    pdf.set_text_color(60, 60, 60)
    pdf.set_xy(col1, pdf.get_y())
    pdf.cell(90, 8, "Dodavatel:")
    pdf.set_xy(col2, pdf.get_y())
    pdf.cell(90, 8, "Odběratel:")
    pdf.ln(8)
    
    # Row 2: Jména
    pdf.set_font(main_font, 'B', 11)
    pdf.set_text_color(0, 0, 0)
    pdf.set_xy(col1, pdf.get_y())
    pdf.cell(90, 6, seller_name)
    pdf.set_xy(col2, pdf.get_y())
    pdf.cell(90, 6, client_name)
    pdf.ln(6)

    # Row 3: Adresy
    pdf.set_font(main_font, '', 10)
    pdf.set_xy(col1, pdf.get_y())
    pdf.multi_cell(85, 5, seller_address)
    y_after_seller = pdf.get_y()
    
    pdf.set_xy(col2, pdf.get_y() - (pdf.get_y() - y_after_seller) - 5)
    pdf.multi_cell(85, 5, "Adresa neznámá") # TODO: V budoucnu z ARES
    y_after_client = pdf.get_y()

    current_y = max(y_after_seller, y_after_client)
    pdf.set_xy(15, current_y + 2)

    # Row 4: IČO / DIČ
    pdf.set_xy(col1, pdf.get_y())
    pdf.cell(90, 5, f"IČO: {seller_ico}")
    pdf.set_xy(col2, pdf.get_y())
    pdf.cell(90, 5, f"IČO: Není známo")
    pdf.ln(5)

    pdf.set_xy(col1, pdf.get_y())
    pdf.cell(90, 5, f"Režim DPH: {seller_vat}")
    pdf.ln(5)
    
    pdf.set_xy(col1, pdf.get_y())
    pdf.set_font(main_font, 'B', 10)
    pdf.cell(90, 5, f"Bankovní účet: {seller_bank}")
    pdf.set_font(main_font, '', 10)
    pdf.ln(15)

    # Dates
    pdf.set_font(main_font, '', 10)
    today = datetime.now()
    due_date = today
    pdf.cell(50, 6, 'Datum vystavení:')
    pdf.cell(50, 6, today.strftime('%d.%m.%Y'), ln=1)
    
    pdf.cell(50, 6, 'Datum splatnosti:')
    pdf.cell(50, 6, due_date.strftime('%d.%m.%Y'), ln=1)
    pdf.ln(10)

    # Table Header
    pdf.set_fill_color(240, 240, 240)
    pdf.set_font(main_font, 'B', 10)
    pdf.cell(90, 10, 'Popis položky', 1, 0, 'L', fill=True)
    pdf.cell(30, 10, 'Množství', 1, 0, 'C', fill=True)
    pdf.cell(30, 10, 'Cena/ks', 1, 0, 'C', fill=True)
    pdf.cell(40, 10, 'Celkem CZK', 1, 1, 'R', fill=True)

    # Table Content
    pdf.set_font(main_font, '', 10)
    total_amount = 0
    
    for item in items:
        desc = item.get('description', '')
        qty = float(item.get('quantity', 1))
        price = float(item.get('unit_price', 0))
        line_total = qty * price
        total_amount += line_total
        
        # Ošetření délky textu
        if len(desc) > 40:
            desc = desc[:37] + "..."
            
        pdf.cell(90, 10, desc, 1, 0, 'L')
        pdf.cell(30, 10, f"{qty:.2f}", 1, 0, 'C')
        pdf.cell(30, 10, f"{price:,.2f} Kč".replace(',', ' '), 1, 0, 'C')
        pdf.cell(40, 10, f"{line_total:,.2f} Kč".replace(',', ' '), 1, 1, 'R')

    pdf.ln(5)

    # Total
    pdf.set_font(main_font, 'B', 12)
    pdf.cell(150, 10, 'Celkem k úhradě:', 0, 0, 'R')
    pdf.cell(40, 10, f"{total_amount:,.2f} Kč".replace(',', ' '), 0, 1, 'R')
    
    pdf.ln(15)
    pdf.set_font(main_font, '', 10)
    pdf.cell(0, 5, f'Platbu prosím poukažte na účet: {seller_bank}', ln=1, align='C')
    pdf.cell(0, 5, 'Děkujeme za spolupráci.', ln=1, align='C')

    output_dir = "static"
    os.makedirs(output_dir, exist_ok=True)
    pdf_path = os.path.join(output_dir, filename)
    pdf.output(pdf_path)
    return f"/static/{filename}"
