from google import genai
from pydantic import BaseModel
from typing import Type, TypeVar
from app.core.config import settings
import json
import os

T = TypeVar('T', bound=BaseModel)
MODEL_NAME = 'gemini-2.5-flash'

def get_system_prompt() -> str:
    path = os.path.join(os.path.dirname(__file__), '..', 'settings', 'ai_system_prompt.md')
    if os.path.exists(path):
        with open(path, 'r', encoding='utf-8') as f:
            return f.read()
    return "Jsi asistent pro české podnikatele."

def get_gemini_client():
    if not settings.GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY is missing in environment variables.")
    return genai.Client(api_key=settings.GEMINI_API_KEY)

def generate_master_prompt_response(company_data: dict) -> dict:
    client = get_gemini_client()
    sys_instruct = "Jsi asistent pro české podnikatele. Tvojí rolí je pomáhat jim s byznysem, administrativou a daněmi s ohledem na české právo a zvyklosti."
    
    # Enhanced prompt incorporating ARES data
    prompt = f"Firma poskytla tyto údaje:\n"
    prompt += f"Název/Jméno: {company_data.get('company_name', 'Neuvedeno')}\n"
    prompt += f"Sídlo: {company_data.get('address', 'Neuvedeno')}\n"
    prompt += f"IČO: {company_data.get('ico')}\n"
    prompt += f"Bankovní účet: {company_data.get('bank_account', 'Neuvedeno')}\n"
    prompt += f"Režim DPH: {company_data.get('vat_regime')}\n"
    prompt += f"Hlavní služby: {', '.join(company_data.get('main_services', []))}\n\n"
    try:
        response = client.models.generate_content(
            model=model or MODEL_NAME,
            contents=prompt,
            config=genai.types.GenerateContentConfig(
                system_instruction=f"Jsi asistent pro české podnikatele. {sys_instruct}",
                response_mime_type="application/json",
                temperature=0.2
            ),
        )
        try:
            return json.loads(response.text)
        except json.JSONDecodeError:
            return {
                "master_prompt": f"Jsi asistent pro firmu {company_data.get('company_name')}. Pomáhej jim s těmito službami: {', '.join(company_data.get('main_services', []))}.",
                "audit_notes": "Nepodařilo se vygenerovat automatický audit, ale základní údaje jsou uloženy."
            }
    except Exception as e:
        # Return fallback data instead of crashing setup
        return {
            "master_prompt": f"Jsi asistent pro firmu {company_data.get('company_name')}.",
            "audit_notes": "Služba pro audit je dočasně nedostupná, ale vaše nastavení bylo uloženo."
        }

def generate_invoice_data(text_input: str, company_data: str, model: str = None) -> dict:
    client = get_gemini_client()
    sys_instruct = f"Jsi finanční asistent. Kontext tvé oblsluhované firmy: {company_data}\nTvým úkolem je extrahovat data z textu a vytvořit z nich fakturu."
    
    prompt = f"Vytvoř fakturační údaje z tohoto textu: '{text_input}'.\nVrať JSON objekt s klíči:\n- 'client_name' (jméno/firma klienta)\n- 'items' (pole objektů s 'description', 'quantity', 'unit_price')\n- 'total_amount' (celková částka jako číslo)\n- 'due_date' (datum splatnosti ve formátu RRRR-MM-DD, pokud není uvedeno, odhadni 14 dní od teď)\n- 'email_draft' (návrh e-mailu pro klienta s poděkováním a zasláním faktury v češtině)."
    
    response = client.models.generate_content(
        model=model or MODEL_NAME,
        contents=prompt,
        config=genai.types.GenerateContentConfig(
            system_instruction=get_system_prompt() + f"\nNavíc: {sys_instruct}",
            response_mime_type="application/json",
            temperature=0.1
        ),
    )
    return json.loads(response.text)

def check_tax_deductibility(description: str, amount: float, company_data: str, model: str = None) -> dict:
    client = get_gemini_client()
    sys_instruct = f"Jsi špičkový daňový poradce pro České podnikatele (OSVČ i firmy). Kontext tvého klienta: {company_data}\nTvým úkolem je posoudit daňovou uznatelnost nákladu podle Zákona o daních z příjmů a Zákona o DPH."
    
    prompt = f"""Zhodnoť velmi podrobně daňovou uznatelnost tohoto nákladu: '{description}' v hodnotě {amount} Kč.
    Zaměř se na:
    1. Daň z příjmů (uznatelnost podle § 24 odst. 1).
    2. Nárok na odpočet DPH (pokud je plátce).
    3. Specifická rizika nebo nutnost prokázání souvislosti s podnikáním.
    
    Vrať JSON objekt s klíči:
    - 'is_deductible' (boolean)
    - 'reasoning' (profesionální vysvětlení v češtině, max 3-4 věty)
    """
    
    response = client.models.generate_content(
        model=model or MODEL_NAME,
        contents=prompt,
        config=genai.types.GenerateContentConfig(
            system_instruction=get_system_prompt() + f"\nNavíc: {sys_instruct}",
            response_mime_type="application/json",
            temperature=0.2
        ),
    )
    return json.loads(response.text)

def detect_chat_intent(user_msg: str, model: str = None) -> str:
    client = get_gemini_client()
    sys_instruct = """Jsi chytrý orchestrátor. Přečti si zprávu uživatele a urči jeho ZÁMĚR.
    Máš k dispozici tyto záměry (intenty):
    - CREATE_INVOICE : Uživatel tě žádá o vystavení nebo vygenerování faktury za nějakou práci nebo dodání zboží.
    - RECORD_EXPENSE : Uživatel hlásí nějaký náklad/výdaj (např. nákup notebooku, oběd) a ptá se na daně nebo to chce zaúčtovat.
    - GENERAL : Jakákoliv jiná diskuse, dotaz na daně, podnikání, nebo běžný pozdrav.
    
    Vrať čistě JSON s klíčem 'intent'.
    """
    
    prompt = f"Analyzuj tuto zprávu: '{user_msg}'"
    
    response = client.models.generate_content(
        model=model or MODEL_NAME,
        contents=prompt,
        config=genai.types.GenerateContentConfig(
            system_instruction=get_system_prompt() + f"\nNavíc: {sys_instruct}",
            response_mime_type="application/json",
            temperature=0.0
        ),
    )
    
    try:
        data = json.loads(response.text)
        return data.get('intent', 'GENERAL')
    except:
        return 'GENERAL'

def generate_chat_response(messages: list, context_str: str, model: str = None) -> str:
    client = get_gemini_client()
    sys_instruct = f"Jsi inteligentní byznys asistent pro české OSVČ a firmy. Vystupuješ profesionálně, ale přátelsky. Kontext firmy: {context_str}"
    
    # Pre-format history
    chat_history = []
    for msg in messages:
        # Pydantic schemas
        role = "user" if msg.role == "user" else "model"
        chat_history.append({"role": role, "parts": [{"text": msg.content}]})
        
    response = client.models.generate_content(
        model=model or MODEL_NAME,
        contents=chat_history,
        config=genai.types.GenerateContentConfig(
            system_instruction=get_system_prompt() + f"\nNavíc: {sys_instruct}",
            temperature=0.7
        ),
    )
    
    return response.text

