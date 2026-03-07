from pydantic import BaseModel

class InvoiceRequest(BaseModel):
    text_input: str

class InvoiceResponse(BaseModel):
    pdf_url: str
    email_draft: str
