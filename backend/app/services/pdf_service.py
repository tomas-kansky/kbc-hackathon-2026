from jinja2 import Environment, FileSystemLoader
from weasyprint import HTML
import time
from datetime import datetime
from pathlib import Path
from typing import Optional
from app.db.database import get_company_context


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
