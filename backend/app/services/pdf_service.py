from jinja2 import Environment, FileSystemLoader
from weasyprint import HTML
import time
from datetime import datetime
from pathlib import Path
from typing import Optional
from app.db.database import get_company_context

def generate_cz_iban(bank_account_str: str) -> str:
    """Konvertuje CZ cislo uctu typu 123456-1234567890/0100 na IBAN"""
    if not bank_account_str or '/' not in bank_account_str:
        return ""
    try:
        account_part, bank_code = bank_account_str.split('/', 1)
        prefix = "000000"
        if '-' in account_part:
            prefix, account_part = account_part.split('-', 1)
        
        prefix = prefix.zfill(6)
        account_part = account_part.zfill(10)
        bank_code = bank_code.zfill(4)
        
        bban = bank_code + prefix + account_part
        numeric_bban = bban + "123500"  # C=12, Z=35 -> 1235 + 00
        
        remainder = int(numeric_bban) % 97
        check_digits = 98 - remainder
        return f"CZ{check_digits:02d}{bban}"
    except Exception:
        return ""

def generate_invoice_pdf(
    client_name: str,
    items: list,
    filename: str,
    client_ico: Optional[str] = None,
    client_address: Optional[str] = None,
    client_dic: Optional[str] = None,
    due_date: Optional[str] = None,
) -> str:
    # Získání profilu uživatele-vystavovatele
    seller = get_company_context("default") or {}

    # Příprava položek
    items_formatted = [
        {
            "name": i.get("description", ""),
            "price": float(i.get("unit_price", 0)),
            "quantity": float(i.get("quantity", 1)),
        }
        for i in items
    ]

    subtotal = sum(i["price"] * i["quantity"] for i in items_formatted)
    is_vat_payer = "Plátce" in seller.get("vat_regime", "")
    vat_rate = int(seller.get("vat_rate", 21)) if is_vat_payer else 0
    vat = subtotal * (vat_rate / 100)
    total = subtotal + vat

    # Datum splatnosti – převod z ISO na český formát
    if due_date:
        try:
            due_date_fmt = datetime.strptime(due_date, "%Y-%m-%d").strftime("%d.%m.%Y")
        except Exception:
            due_date_fmt = due_date
    else:
        due_date_fmt = datetime.now().strftime("%d.%m.%Y")

    invoice_data = {
        "company": {
            "name": seller.get("company_name", "Neuvedeno"),
            "address": seller.get("address", "Neuvedeno"),
            "city": "",
            "ico": seller.get("ico", "Neuvedeno"),
            "dic": seller.get("dic") or (("CZ" + seller.get("ico", "")) if is_vat_payer else ""),
        },
        "customer": {
            "name": client_name,
            "address": client_address or "",
            "city": "",
            "ico": client_ico or "",
            "dic": client_dic or "",
        },
        "payment": {
            "bank_name": seller.get("bank_name", "Banka neuvedena"),
            "account": seller.get("bank_account", "").split("/")[0] if "/" in seller.get("bank_account", "") else seller.get("bank_account", ""),
            "bank_code": seller.get("bank_account", "").split("/")[1] if "/" in seller.get("bank_account", "") else "",
            "iban": seller.get("iban", ""),
        },
        "invoice": {
            "number": f"2024{int(time.time()) % 10000:04d}",
            "issue_date": datetime.now().strftime("%d.%m.%Y"),
            "due_date": due_date_fmt,
            "note": "Děkujeme za spolupráci.",
        },
        "items": items_formatted,
        "subtotal": subtotal,
        "vat": vat,
        "vat_rate": vat_rate,
        "total": total,
    }
    import qrcode
    from io import BytesIO
    import base64

    # Generovani SPAYD stringu pro CZ QR platbu
    # Format: SPD*1.0*ACC:{IBAN}*AM:{AMOUNT}*CC:CZK*MSG:{MSG}
    # Pokud je IBAN k dispozici, jinak nemuzeme platny QR vygenerovat
    iban = seller.get('iban', '').strip().replace(' ', '')
    if not iban:
        bank_acc = seller.get('bank_account', '').strip().replace(' ', '')
        iban = generate_cz_iban(bank_acc)
        
    spayd_string = ""
    qr_base64 = ""
    if iban:
        amount_str = f"{total:.2f}"
        vs = invoice_data["invoice"]["number"]
        spayd_string = f"SPD*1.0*ACC:{iban}*AM:{amount_str}*CC:CZK*X-VS:{vs}*MSG:Faktura {vs}"
        
        qr = qrcode.QRCode(version=1, box_size=5, border=2)
        qr.add_data(spayd_string)
        qr.make(fit=True)
        img = qr.make_image(fill_color="black", back_color="white")
        
        buffered = BytesIO()
        img.save(buffered, format="PNG")
        qr_base64 = base64.b64encode(buffered.getvalue()).decode('utf-8')

    invoice_data["qr_base64"] = qr_base64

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
