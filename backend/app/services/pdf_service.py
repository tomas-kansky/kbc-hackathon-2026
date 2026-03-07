from fpdf import FPDF
import os

def generate_invoice_pdf(client_name: str, items: list, filename: str):
    pdf = FPDF()
    pdf.add_page()
    
    # Try using default font, maybe unistring replace if chars break without proper ttf, 
    # but for hackathon demo simple ascii/latin1 transliteration or generic sans will work best if TTF isn't loaded.
        
    pdf.set_font("Arial", 'B', 16)
    pdf.cell(200, 10, txt="FAKTURA / INVOICE", ln=1, align='C')
    pdf.ln(10)
    
    pdf.set_font("Arial", '', 12)
    pdf.cell(100, 10, txt=f"Odběratel (Client): {client_name}", ln=1)
    
    pdf.ln(10)
    
    # Table header
    pdf.set_font("Arial", 'B', 12)
    pdf.cell(100, 10, txt="Polozka", border=1)
    pdf.cell(30, 10, txt="Mnozstvi", border=1)
    pdf.cell(60, 10, txt="Cena celkem (CZK)", border=1, ln=1)
    
    # Table items
    pdf.set_font("Arial", '', 12)
    total = 0
    for item in items:
        # Simplistic ASCII transliteration for basic FPDF Arial support to avoid encoding errors
        desc = item.get('description', '').replace('č','c').replace('ř','r').replace('ž','z').replace('š','s').replace('ý','y').replace('á','a').replace('í','i').replace('é','e').replace('ú','u').replace('ů','u')
        desc = desc.replace('Č','C').replace('Ř','R').replace('Ž','Z').replace('Š','S').replace('Ý','Y').replace('Á','A').replace('Í','I').replace('É','E').replace('Ú','U')
        qty = item.get('quantity', 1)
        price = item.get('unit_price', 0)
        line_total = qty * price
        total += line_total
        
        pdf.cell(100, 10, txt=str(desc), border=1)
        pdf.cell(30, 10, txt=str(qty), border=1)
        pdf.cell(60, 10, txt=f"{line_total:.2f}", border=1, ln=1)
        
    pdf.ln(10)
    pdf.set_font("Arial", 'B', 12)
    pdf.cell(130, 10, txt="CELKEM / TOTAL:", border=0, align='R')
    pdf.cell(60, 10, txt=f"{total:.2f} CZK", border=0)
    
    # Save the PDF to a temporary/public folder
    output_dir = "static"
    os.makedirs(output_dir, exist_ok=True)
    pdf_path = os.path.join(output_dir, filename)
    pdf.output(pdf_path)
    return f"/static/{filename}"
