from fastapi import APIRouter, HTTPException
from app.schemas.invoice import InvoiceRequest, InvoiceResponse
from app.services.gemini_agent import generate_invoice_data
from app.services.pdf_service import generate_invoice_pdf
from app.api.endpoints.company import COMPANY_CONTEXT
import time

router = APIRouter()

@router.post("/generate", response_model=InvoiceResponse)
def generate_invoice(request: InvoiceRequest):
    try:
        context = COMPANY_CONTEXT.get('current', {})
        context_str = context.get('master_prompt', 'Žádný kontext.')
        
        # 1. Parse text -> JSON
        invoice_data = generate_invoice_data(request.text_input, context_str)
        
        # 2. Generate PDF
        client_name = invoice_data.get('client_name', 'Neznámý klient')
        items = invoice_data.get('items', [])
        
        filename = f"invoice_{int(time.time())}.pdf"
        pdf_url = generate_invoice_pdf(client_name, items, filename)
        
        return InvoiceResponse(
            pdf_url=pdf_url,
            email_draft=invoice_data.get('email_draft', '')
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
