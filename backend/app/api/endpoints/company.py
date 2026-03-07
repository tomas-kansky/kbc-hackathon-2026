from fastapi import APIRouter, HTTPException
from app.schemas.company import CompanyCreate
from app.services.gemini_agent import generate_master_prompt_response

router = APIRouter()

# In-memory storage for demonstration purposes
COMPANY_CONTEXT = {}

@router.post("/setup")
def setup_company(company: CompanyCreate):
    try:
        response_data = generate_master_prompt_response(company.model_dump())
        COMPANY_CONTEXT['current'] = {
            "ico": company.ico,
            "vat_regime": company.vat_regime,
            "main_services": company.main_services,
            "master_prompt": response_data.get('master_prompt', ''),
        }
        return {
            "status": "success",
            "audit_notes": response_data.get('audit_notes', ''),
            "master_prompt": response_data.get('master_prompt', '')
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/context")
def get_company_context():
    return COMPANY_CONTEXT.get('current', None)
