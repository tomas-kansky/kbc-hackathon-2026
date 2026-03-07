from google import genai
from pydantic import BaseModel
from typing import Type, TypeVar
from app.core.config import settings
import json

T = TypeVar('T', bound=BaseModel)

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
    prompt += f"Režim DPH: {company_data.get('vat_regime')}\n"
    prompt += f"Hlavní služby: {', '.join(company_data.get('main_services', []))}\n\n"
    prompt += "Vygeneruj master prompt (instrukce), které si asistent uloží pro budoucí komunikaci. Také zkontroluj volenou kombinaci formy a režimu DPH, atd. (základní audit) a vrať to jako shrnutí ve strukturovaném JSON s klíči: 'master_prompt' (text) a 'audit_notes' (text)."
    
    response = client.models.generate_content(
        model='gemini-2.5-flash',
        contents=prompt,
        config=genai.types.GenerateContentConfig(
            system_instruction=sys_instruct,
            response_mime_type="application/json",
            temperature=0.2
        ),
    )
    return json.loads(response.text)

def generate_invoice_data(text_input: str, company_data: str) -> dict:
    client = get_gemini_client()
    sys_instruct = f"Jsi finanční asistent. Kontext tvé oblsluhované firmy: {company_data}\nTvým úkolem je extrahovat data z textu a vytvořit z nich fakturu."
    
    prompt = f"Vytvoř fakturační údaje z tohoto textu: '{text_input}'.\nVrať JSON objekt s klíči:\n- 'client_name' (jméno/firma klienta)\n- 'items' (pole objektů s 'description', 'quantity', 'unit_price')\n- 'email_draft' (návrh e-mailu pro klienta s poděkováním a zasláním faktury v češtině)."
    
    response = client.models.generate_content(
        model='gemini-2.5-flash',
        contents=prompt,
        config=genai.types.GenerateContentConfig(
            system_instruction=sys_instruct,
            response_mime_type="application/json",
            temperature=0.1
        ),
    )
    return json.loads(response.text)

def check_tax_deductibility(description: str, amount: float, company_data: str) -> dict:
    client = get_gemini_client()
    sys_instruct = f"Jsi daňový expert pro české OSVČ a s.r.o. Kontext obsluhované firmy: {company_data}\nPoskytni radu o daňové uznatelnosti nákladu (podle zákona o daních z příjmů)."
    
    prompt = f"Zhodnoť daňovou uznatelnost tohoto nákladu: '{description}' v hodnotě {amount} Kč.\nVrať JSON objekt s klíči:\n- 'is_deductible' (boolean)\n- 'reasoning' (krátké vysvětlení proč ano/ne, případně na co si dát pozor)."
    
    response = client.models.generate_content(
        model='gemini-2.5-flash',
        contents=prompt,
        config=genai.types.GenerateContentConfig(
            system_instruction=sys_instruct,
            response_mime_type="application/json",
            temperature=0.2
        ),
    )
    return json.loads(response.text)
