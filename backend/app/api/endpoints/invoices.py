from fastapi import APIRouter, HTTPException
from app.schemas.invoice import InvoiceRequest, InvoiceResponse
from app.services.gemini_agent import generate_invoice_data
from app.services.pdf_service import generate_invoice_pdf
from app.db.database import get_company_context, save_invoice, get_unique_clients
import time

router = APIRouter()

@router.post("/generate", response_model=InvoiceResponse)
def generate_invoice(request: InvoiceRequest):
    try:
        context = get_company_context("default") or {}
        context_str = context.get('master_prompt', 'Žádný kontext.')
        
        # 1. Parse text -> JSON
        invoice_data = generate_invoice_data(request.text_input, context_str)
        
        # 2. Generate PDF
        client_name = invoice_data.get('client_name', 'Neznámý klient')
        items = invoice_data.get('items', [])
        
        filename = f"invoice_{int(time.time())}.pdf"
        pdf_url = generate_invoice_pdf(client_name, items, filename)
        
        # 3. Persist
        save_invoice({
            "client_name": client_name,
            "total_amount": invoice_data.get("total_amount", 0),
            "due_date": invoice_data.get("due_date"),
            "pdf_url": pdf_url,
            "status": "vydaná",
            "created_at": time.time()
        })

        return InvoiceResponse(
            pdf_url=pdf_url,
            email_draft=invoice_data.get('email_draft', '')
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/save-final")
def save_final_invoice(data: dict):
    try:
        client_name = data.get('client_name')
        client_ico = data.get('client_ico')
        client_address = data.get('client_address')
        client_dic = data.get('client_dic')
        items = data.get('items', [])
        due_date = data.get('due_date')

        filename = f"invoice_final_{int(time.time())}.pdf"
        pdf_url = generate_invoice_pdf(
            client_name,
            items,
            filename,
            client_ico=client_ico,
            client_address=client_address,
            client_dic=client_dic,
            due_date=due_date,
        )

        save_invoice({
            "client_name": client_name,
            "client_ico": client_ico,
            "total_amount": sum(item.get('quantity', 0) * item.get('unit_price', 0) for item in items),
            "due_date": due_date,
            "pdf_url": pdf_url,
            "status": "vydaná",
            "created_at": time.time()
        })

        return {"pdf_url": pdf_url}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/clients")
def get_clients():
    """Získá seznam všech historických klientů pro našeptávač."""
    try:
        clients = get_unique_clients()
        # Odstraníme prázdné nebo 'Neznámý klient'
        valid_clients = [c for c in clients if c and c != 'Neznámý klient']
        return valid_clients
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
