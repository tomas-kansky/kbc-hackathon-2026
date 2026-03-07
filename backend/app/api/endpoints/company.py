from fastapi import APIRouter, HTTPException
from app.schemas.company import CompanyCreate
from app.services.gemini_agent import generate_master_prompt_response
from app.db.database import save_company_context, get_company_context

router = APIRouter()

@router.post("/setup")
def setup_company(company: CompanyCreate):
    try:
        response_data = generate_master_prompt_response(company.model_dump())
        data_to_save = {
            "ico": company.ico,
            "vat_regime": company.vat_regime,
            "main_services": company.main_services,
            "master_prompt": response_data.get('master_prompt', ''),
        }
        save_company_context("default", data_to_save)
        
        return {
            "status": "success",
            "audit_notes": response_data.get('audit_notes', ''),
            "master_prompt": response_data.get('master_prompt', '')
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/context")
def get_company_context_endpoint():
    ctx = get_company_context("default")
    if ctx:
        ctx.pop("_id", None) # remove ObjectId for JSON serialization
    return ctx
