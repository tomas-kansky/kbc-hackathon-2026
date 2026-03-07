from fastapi import APIRouter, HTTPException
from app.schemas.company import CompanyCreate, AresResponse
from app.utils.nace import get_nace_description, search_nace_activities
from app.services.gemini_agent import generate_master_prompt_response
from app.db.database import save_company_context, get_company_context, delete_company_context
import requests

router = APIRouter()

@router.get("/ares/{ico}", response_model=AresResponse)
def get_ares_data(ico: str):
    url = f"https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/{ico}"
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            data = response.json()
            company_name = data.get("obchodniJmeno", "")
            sidlo = data.get("sidlo", {})
            mesto = sidlo.get("nazevObce", "")
            ulice = sidlo.get("nazevUlice", "") or sidlo.get("nazevObce", "")
            cislo_popisne = sidlo.get("cisloPopisne", "") or sidlo.get("cisloDomovni", "")
            cislo_orientacni = sidlo.get("cisloOrientacni", "")
            psc = sidlo.get("psc", "")
            
            co = f"/{cislo_orientacni}" if cislo_orientacni else ""
            address = f"{ulice} {cislo_popisne}{co}, {psc} {mesto}"
            dic = data.get("dic", None)
            is_vat_payer = data.get("seznamRegistraci", {}).get("stavZdrojeDph") == "AKTIVNI"
            
            nace_codes = data.get("czNace", [])
            activities = [{"code": code, "description": get_nace_description(code)} for code in nace_codes]
            
            return AresResponse(
                ico=ico,
                company_name=company_name,
                address=address,
                dic=dic,
                is_vat_payer=is_vat_payer,
                activities=activities
            )
        elif response.status_code == 404:
            raise HTTPException(status_code=404, detail="IČO nenalezeno v ARES")
        else:
            raise HTTPException(status_code=500, detail="Chyba při komunikaci s ARES")
    except requests.exceptions.RequestException:
        raise HTTPException(status_code=500, detail="Nepodařilo se připojit k ARES")

@router.get("/nace/search")
def search_nace(q: str):
    """
    Vyhledá CZ-NACE činnosti podle textu.
    """
    return search_nace_activities(q)

@router.post("/setup")
def setup_company(company: CompanyCreate):
    try:
        dump = company.model_dump()
        response_data = generate_master_prompt_response(dump)
        data_to_save = {
            "ico": company.ico,
            "company_name": company.company_name,
            "address": company.address,
            "vat_regime": company.vat_regime,
            "bank_account": company.bank_account,
            "main_services": company.main_services,
            "activities": [a.model_dump() for a in company.activities],
            "selected_activities": company.selected_activities,
            "master_prompt": response_data.get('master_prompt', ''),
            "audit_notes": response_data.get('audit_notes', '')
        }
        save_company_context("default", data_to_save)
        
        return {
            "status": "success",
            "audit_notes": data_to_save['audit_notes'],
            "master_prompt": data_to_save['master_prompt']
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/context")
def get_company_context_endpoint():
    ctx = get_company_context("default")
    if ctx:
        ctx.pop("_id", None) # remove ObjectId for JSON serialization
        return ctx
    return None

@router.delete("/reset")
def reset_company_context():
    delete_company_context("default")
    return {"status": "success", "message": "Kontext firmy a uživatele smazán"}
