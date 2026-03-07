from fastapi import APIRouter, HTTPException
from app.schemas.tax import ExpenseQuery, ExpenseResponse
from app.services.gemini_agent import check_tax_deductibility
from app.api.endpoints.company import COMPANY_CONTEXT

router = APIRouter()

@router.post("/check-expense", response_model=ExpenseResponse)
def check_expense(query: ExpenseQuery):
    try:
        context = COMPANY_CONTEXT.get('current', {})
        context_str = context.get('master_prompt', 'Žádný kontext.')
        
        result = check_tax_deductibility(query.description, query.amount, context_str)
        
        return ExpenseResponse(
            is_deductible=result.get('is_deductible', False),
            reasoning=result.get('reasoning', '')
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
