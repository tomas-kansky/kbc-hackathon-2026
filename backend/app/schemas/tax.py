from pydantic import BaseModel
from typing import List

class ExpenseQuery(BaseModel):
    description: str
    amount: float

class ExpenseResponse(BaseModel):
    is_deductible: bool
    reasoning: str
