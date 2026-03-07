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
            # Potřebuje fakturu -> Vygenerujeme data pro formulář
            invoice_data = generate_invoice_data(user_msg, context_str)
            client_name = invoice_data.get('client_name', 'Neznámý klient')
            
            reply_text = f"Tady je návrh faktury pro **{client_name}**. Můžeš si ji zkontrolovat a upravit v našem editoru."
            action = ActionPayload(type="DRAFT_INVOICE", data={
                "client_name": client_name,
                "items": invoice_data.get('items', []),
                "total_amount": invoice_data.get("total_amount", 0),
                "due_date": invoice_data.get("due_date"),
                "email_draft": invoice_data.get('email_draft', '')
            })
            
            return ChatResponse(reply=reply_text, action=action)
            
        elif intent == "RECORD_EXPENSE":
            # 3. Zpracovat daňovou uznatelnost přes AI a nabídnout redirect na checker
            import re
            amount_match = re.search(r'(\d+)', user_msg)
            amount = float(amount_match.group(1)) if amount_match else 0
            
            from app.services.gemini_agent import check_tax_deductibility
            tax_advice = check_tax_deductibility(user_msg, amount, context_str)
            
            is_deductible = tax_advice.get('is_deductible', False)
            reasoning = tax_advice.get('reasoning', 'Nepodařilo se mi náklad podrobně zanalyzovat.')
            
            status_text = "✅ Daňově uznatelné" if is_deductible else "❌ Nedaňový náklad"
            reply_text = f"Analyzoval jsem tvůj náklad: **{status_text}**\n\n{reasoning}\n\nPro podrobnější analýzu a uložení do evidence můžeš přejít na nástroj **Uznatelnost nákladů**."
            
            action = ActionPayload(type="REDIRECT", data={"path": "/taxes/checker"})
            return ChatResponse(reply=reply_text, action=action)
            
        else:
            # Běžná konverzace (intenty GENERAL)
            # Pokud se uživatel ptá na termíny, nabídneme kalendář
            tax_keywords = ['termín', 'přiznání', 'dph', 'splatnost', 'kalendář', 'kdy mám', 'daně']
            if any(kw in user_msg.lower() for kw in tax_keywords):
                new_msg = MessageRole(role="user", content=user_msg)
                reply_text = generate_chat_response(request.history + [new_msg], context_str)
                action = ActionPayload(type="REDIRECT", data={"path": "/taxes/calendar"})
                return ChatResponse(reply=reply_text, action=action)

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
