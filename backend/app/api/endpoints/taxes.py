from fastapi import APIRouter, HTTPException
from app.schemas.tax import ExpenseQuery, ExpenseResponse
from app.services.gemini_agent import check_tax_deductibility
from app.db.database import get_company_context, get_tax_deadlines, save_tax_deadlines
from app.services.tax_service import generate_tax_deadlines

router = APIRouter()

@router.get("/deadlines")
def get_deadlines():
    try:
        user_id = "default"  # Assuming single user for now
        deadlines = get_tax_deadlines(user_id)
        
        # If no deadlines, generate them once
        if not deadlines:
            context = get_company_context(user_id)
            if context:
                new_deadlines = generate_tax_deadlines(context)
                save_tax_deadlines(user_id, new_deadlines)
                deadlines = new_deadlines
                
        return deadlines
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/check-expense", response_model=ExpenseResponse)
def check_expense(query: ExpenseQuery):
    try:
        context = get_company_context("default") or {}
        context_str = context.get('master_prompt', 'Žádný kontext.')
        
        result = check_tax_deductibility(query.description, query.amount, context_str)
        
        return ExpenseResponse(
            is_deductible=result.get('is_deductible', False),
            reasoning=result.get('reasoning', '')
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
