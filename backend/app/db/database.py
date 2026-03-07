from pymongo import MongoClient
from app.core.config import settings

client = MongoClient(settings.MONGODB_URL)
db = client['business_assistant']
company_collection = db['companies']
invoice_collection = db['invoices']

def save_company_context(user_id: str, data: dict):
    company_collection.update_one(
        {"user_id": user_id},
        {"$set": data},
        upsert=True
    )

def get_company_context(user_id: str):
    return company_collection.find_one({"user_id": user_id})

def delete_company_context(user_id: str):
    company_collection.delete_one({"user_id": user_id})

def save_invoice(data: dict):
    invoice_collection.insert_one(data)

def get_invoices():
    return list(invoice_collection.find().sort("created_at", -1))
