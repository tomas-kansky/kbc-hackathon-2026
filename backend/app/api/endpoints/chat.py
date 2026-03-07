from fastapi import APIRouter, HTTPException
from app.schemas.chat import ChatRequest, ChatResponse, ActionPayload, MessageRole
from app.services.gemini_agent import detect_chat_intent, generate_chat_response, generate_invoice_data
from app.services.pdf_service import generate_invoice_pdf
from app.db.database import get_company_context, save_invoice, get_chat_history, save_chat_message, clear_chat_history
import time
import traceback

router = APIRouter()

@router.get("/history")
def get_history():
    try:
        # Pevně zadrátovaný uživatel pro tento prototyp
        history = get_chat_history("default")
        # Odebereme _id pro bezpečný návrat (už jsme udělali jako string, ale pro čistotu frontendu)
        for h in history:
            h.pop('_id', None)
        return {"messages": history}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/history")
def delete_history():
    try:
        clear_chat_history("default")
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/message", response_model=ChatResponse)
def handle_chat_message(request: ChatRequest):
    try:
        user_msg = request.message
        context = get_company_context("default") or {}
        context_str = context.get('master_prompt', 'Žádný detailní kontext zatím neexistuje.')
        
        # 0. Uložit dotaz do databáze (předpokládáme single user environment, ID: 'default')
        save_chat_message("default", "user", user_msg)
        
        # 1. Zjistit záměr textu od uživatele
        intent_model = request.model
        intent = detect_chat_intent(user_msg, model=intent_model)
        
        # 2. Reakce podle záměru
        if intent == "CREATE_INVOICE":
            # Potřebuje fakturu -> Vygenerujeme data pro formulář
            invoice_data = generate_invoice_data(user_msg, context_str, model=intent_model)
            client_name = invoice_data.get('client_name', 'Neznámý klient')
            
            reply_text = f"Tady je návrh faktury pro **{client_name}**. Můžeš si ji zkontrolovat a upravit v našem editoru."
            action = ActionPayload(type="DRAFT_INVOICE", data={
                "label": "Upravit a vystavit fakturu",
                "client_name": client_name,
                "items": invoice_data.get('items', []),
                "total_amount": invoice_data.get("total_amount", 0),
                "due_date": invoice_data.get("due_date"),
                "email_draft": invoice_data.get('email_draft', '')
            })
            
            save_chat_message("default", "assistant", reply_text, action.dict())
            return ChatResponse(reply=reply_text, action=action)
            
        elif intent == "RECORD_EXPENSE":
            # 3. Zpracovat daňovou uznatelnost přes AI a nabídnout redirect na checker
            import re
            amount_match = re.search(r'(\d+)', user_msg)
            amount = float(amount_match.group(1)) if amount_match else 0
            
            from app.services.gemini_agent import check_tax_deductibility
            tax_advice = check_tax_deductibility(user_msg, amount, context_str, model=intent_model)
            
            is_deductible = tax_advice.get('is_deductible', False)
            reasoning = tax_advice.get('reasoning', 'Nepodařilo se mi náklad podrobně zanalyzovat.')
            
            status_text = "✅ Daňově uznatelné" if is_deductible else "❌ Nedaňový náklad"
            reply_text = f"Výsledek analýzy: **{status_text}**\n\n{reasoning}\n\nPro uložení do evidence nebo další detaily využij nástroj níže."
            
            action = ActionPayload(type="REDIRECT", data={
                "path": "/taxes/checker", 
                "label": "Detail analýzy a evidence",
                "metadata": {
                    "description": user_msg,
                    "amount": amount,
                    "is_deductible": is_deductible,
                    "reasoning": reasoning
                }
            })
            save_chat_message("default", "assistant", reply_text, action.dict())
            return ChatResponse(reply=reply_text, action=action)
            
        else:
            # Běžná konverzace (intenty GENERAL)
            # Pokud se uživatel ptá na termíny nebo uznatelnost, nabídneme příslušný nástroj
            msg_lower = user_msg.lower()
            tax_keywords = ['termín', 'přiznání', 'dph', 'splatnost', 'kalendář', 'kdy mám', 'daně']
            check_keywords = ['uznatelnost', 'uznatelný', 'náklad', 'výdaj', 'můžu si dát', 'do daní']
            
            action = None
            if any(kw in msg_lower for kw in tax_keywords):
                action = ActionPayload(type="REDIRECT", data={"path": "/taxes/calendar", "label": "Otevřít Daňový kalendář"})
            elif any(kw in msg_lower for kw in check_keywords):
                action = ActionPayload(type="REDIRECT", data={"path": "/taxes/checker", "label": "Uznatelnost nákladů"})
            
            
            new_msg = MessageRole(role="user", content=user_msg)
            reply_text = generate_chat_response(request.history + [new_msg], context_str, model=intent_model)
            save_chat_message("default", "assistant", reply_text, action.dict() if action else None)
            return ChatResponse(reply=reply_text, action=action)

    except Exception as e:
        traceback.print_exc()
        error_msg = str(e)
        
        # Detekce specifických AI chyb (503, 429)
        is_retryable = "503" in error_msg or "UNAVAILABLE" in error_msg or "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg
        
        if is_retryable:
            model_info = f" ({intent_model or 'default'})"
            friendly_msg = f"Omlouvám se, ale AI model{model_info} je momentálně přetížený nebo nedostupný (Chyba 503/429). Zkuste to prosím za okamžik znovu."
            if "429" in error_msg:
                friendly_msg = f"Omlouvám se, dosáhli jsme limitu požadavků pro model{model_info}. Zkuste to prosím za chvíli znovu. ☕"
            
            save_chat_message("default", "assistant", friendly_msg, {"type": "RETRY", "data": {"label": "Zkusit znovu", "smaller_model": True}})
            return ChatResponse(
                reply=friendly_msg,
                action=ActionPayload(type="RETRY", data={"label": "Zkusit znovu", "smaller_model": True})
            )
            
        raise HTTPException(status_code=500, detail=str(e))
