from jinja2 import Environment, FileSystemLoader
from weasyprint import HTML
import os
import time
from datetime import datetime
from pathlib import Path
from app.db.database import get_company_context

def generate_invoice_pdf(client_name: str, items: list, filename: str) -> str:
    # Získání profilu uživatele-vystavovatele
    seller = get_company_context("default") or {}
    
    # Příprava dat pro šablonu
    items_formatted = [
        {
            "name": i.get("description", ""),
            "price": float(i.get("unit_price", 0)),
            "quantity": float(i.get("quantity", 1)),
        }
        for i in items
    ]

    subtotal = sum(i["price"] * i["quantity"] for i in items_formatted)
    # Režim může být "Plátce DPH" nebo "Neplátce"
    is_vat_payer = "Plátce" in seller.get("vat_regime", "")
    vat_rate = seller.get("vat_rate", 21) if is_vat_payer else 0
    vat = subtotal * (vat_rate / 100)
    total = subtotal + vat

    invoice_data = {
        "company": {
            "name": seller.get('company_name', 'Neuvedeno'),
            "address": seller.get('address', 'Neuvedeno'),
            "city": "", 
            "ico": seller.get('ico', 'Neuvedeno'),
            "dic": seller.get('dic') or (('CZ' + seller.get('ico', '')) if is_vat_payer else "")
        },
        "customer": {
            "name": client_name,
            "address": "Adresa neznámá",
            "city": "",
            "ico": "Není známo",
            "dic": ""
        },
        "payment": {
            "bank_name": seller.get('bank_name', 'Banka neuvedena'),
            "account": seller.get('bank_account', 'Neuvedeno').split('/')[0] if '/' in seller.get('bank_account', '') else seller.get('bank_account', 'Neuvedeno'),
            "bank_code": seller.get('bank_account', '').split('/')[1] if '/' in seller.get('bank_account', '') else "",
            "iban": seller.get('iban', ''), 
        },
        "invoice": {
            "number": f"2024{int(time.time()) % 10000:04d}",
            "issue_date": datetime.now().strftime('%d.%m.%Y'),
            "due_date": datetime.now().strftime('%d.%m.%Y'), 
            "note": "Děkujeme za spolupráci."
        },
        "items": items_formatted,
        "subtotal": subtotal,
        "vat": vat,
        "vat_rate": vat_rate,
        "total": total
    }

    # Načtení šablony
    template_dir = Path(__file__).resolve().parents[1] / "templates"
    env = Environment(loader=FileSystemLoader(str(template_dir)))
    template = env.get_template("invoice_template.html")

    html_content = template.render(**invoice_data)

    # Generování PDF
    output_dir = Path("static")
    output_dir.mkdir(exist_ok=True)
    pdf_path = output_dir / filename

    HTML(string=html_content).write_pdf(str(pdf_path))

    return f"/static/{filename}"
