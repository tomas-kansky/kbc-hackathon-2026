from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.api.endpoints import company, invoices, taxes, chat, dashboard
import os

app = FastAPI(title="Business Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("static", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

app.include_router(company.router, prefix="/api/company", tags=["Company"])
app.include_router(invoices.router, prefix="/api/invoices", tags=["Invoices"])
app.include_router(taxes.router, prefix="/api/taxes", tags=["Taxes"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])

@app.get("/")
def read_root():
    return {"message": "Welcome to Business Assistant API"}
