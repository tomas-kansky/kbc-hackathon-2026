from pydantic import BaseModel
from typing import List, Optional

class NaceActivity(BaseModel):
    code: str
    description: str

class CompanyBase(BaseModel):
    ico: str
    company_name: Optional[str] = None
    address: Optional[str] = None
    bank_account: Optional[str] = None
    vat_regime: str
    main_services: List[str]
    activities: List[NaceActivity] = []
    selected_activities: List[str] = []

class CompanyCreate(CompanyBase):
    pass

class AresResponse(BaseModel):
    ico: str
    company_name: str
    address: str
    dic: Optional[str] = None
    is_vat_payer: bool = False
    activities: List[NaceActivity] = []
