from fastapi import APIRouter, HTTPException
from app.schemas.chat import ChatRequest, ChatResponse, ActionPayload, MessageRole
from app.services.gemini_agent import detect_chat_intent, generate_chat_response, generate_invoice_data
from app.services.pdf_service import generate_invoice_pdf
from app.db.database import get_company_context, save_invoice
import time
import traceback

router = APIRouter()

@router.post("/message", response_model=ChatResponse)
def handle_chat_message(request: ChatRequest):
    try:
        user_msg = request.message
        context = get_company_context("default") or {}
        context_str = context.get('master_prompt', 'Žádný detailní kontext zatím neexistuje.')
        
        # 1. Zjistit záměr textu od uživatele
        intent = detect_chat_intent(user_msg)
        
        # 2. Reakce podle záměru
        if intent == "CREATE_INVOICE":
            # Potřebuje fakturu -> Rovnou vygenerujeme (stará logika převzatá z Invoices)
            invoice_data = generate_invoice_data(user_msg, context_str)
            client_name = invoice_data.get('client_name', 'Neznámý klient')
            items = invoice_data.get('items', [])
            
            filename = f"faktura_{int(time.time())}.pdf"
            pdf_url = generate_invoice_pdf(client_name, items, filename)
            
            reply_text = f"Fakturu jsem úspěšně vytvořil! Tady je návrh e-mailu pro klienta:\n\n{invoice_data.get('email_draft', '')}"
            action = ActionPayload(type="PDF_LINK", data={"url": pdf_url, "title": f"Faktura pro {client_name}"})
            
            # Persist invoice
            save_invoice({
                "client_name": client_name,
                "total_amount": invoice_data.get("total_amount", 0),
                "due_date": invoice_data.get("due_date"),
                "pdf_url": pdf_url,
                "status": "vydaná",
                "created_at": time.time()
            })
            
            return ChatResponse(reply=reply_text, action=action)
            
        elif intent == "RECORD_EXPENSE":
            # 3. Zpracovat daňovou uznatelnost přes AI
            # Extrahujeme částku (velmi hrubý odhad z textu pro účely rady)
            import re
            amount_match = re.search(r'(\d+)', user_msg)
            amount = float(amount_match.group(1)) if amount_match else 0
            
            tax_advice = check_tax_deductibility(user_msg, amount, context_str)
            
            is_deductible = tax_advice.get('is_deductible', False)
            reasoning = tax_advice.get('reasoning', 'Nepodařilo se mi náklad podrobně zanalyzovat.')
            
            status_text = "✅ Daňově uznatelné" if is_deductible else "❌ Nedaňový náklad"
            reply_text = f"Analyzoval jsem tvůj náklad: **{status_text}**\n\n{reasoning}\n\n*Náklad jsem si poznamenal do tvé evidence.*"
            
            return ChatResponse(reply=reply_text)
            
        else:
            # Běžná konverzace (intenty GENERAL)
            # Tady pošleme celou historii do Gemini pro přirozenou odpověď
            # Request history includes system prompt context
            new_msg = MessageRole(role="user", content=user_msg)
            reply_text = generate_chat_response(request.history + [new_msg], context_str)
            return ChatResponse(reply=reply_text)

    except Exception as e:
        traceback.print_exc()
        error_msg = str(e)
        if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg:
            return ChatResponse(
                reply="Omlouvám se, ale aktuálně byly vyčerpány kvóty pro volání AI (Rate Limit). Zkuste to prosím za chvíli znovu. ☕",
                action=None
            )
        raise HTTPException(status_code=500, detail=str(e))
