from pydantic import BaseModel
from typing import List

class CompanyBase(BaseModel):
    ico: str
    vat_regime: str
    main_services: List[str]

class CompanyCreate(CompanyBase):
    pass
