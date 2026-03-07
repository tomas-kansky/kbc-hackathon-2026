from pydantic import BaseModel
from typing import List, Optional

class CompanyBase(BaseModel):
    ico: str
    company_name: Optional[str] = None
    address: Optional[str] = None
    vat_regime: str
    main_services: List[str]

class CompanyCreate(CompanyBase):
    pass

class AresResponse(BaseModel):
    ico: str
    company_name: str
    address: str
    dic: Optional[str] = None
