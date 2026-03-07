from pymongo import MongoClient
from app.core.config import settings

client = MongoClient(settings.MONGODB_URL)
db = client['business_assistant']
company_collection = db['companies']
invoice_collection = db['invoices']
tax_deadlines_collection = db['tax_deadlines']

def save_company_context(user_id: str, data: dict):
    company_collection.update_one(
        {"user_id": user_id},
        {"$set": data},
        upsert=True
    )

def get_company_context(user_id: str):
    res = company_collection.find_one({"user_id": user_id})
    if res:
        res["_id"] = str(res["_id"])
    return res

def delete_company_context(user_id: str):
    company_collection.delete_one({"user_id": user_id})

def save_invoice(data: dict):
    invoice_collection.insert_one(data)

def get_invoices():
    docs = list(invoice_collection.find().sort("created_at", -1))
    for doc in docs:
        doc["_id"] = str(doc["_id"])
    return docs

def get_unique_clients():
    """Vrátí seznam unikátních názvů klientů (odběratelů) z historie faktur."""
    return invoice_collection.distinct("client_name")

def save_tax_deadlines(user_id: str, deadlines: list):
    tax_deadlines_collection.delete_many({"user_id": user_id})
    if deadlines:
        for d in deadlines:
            d["user_id"] = user_id
        tax_deadlines_collection.insert_many(deadlines)
        for d in deadlines:
            if "_id" in d:
                d["_id"] = str(d["_id"])

def get_tax_deadlines(user_id: str):
    docs = list(tax_deadlines_collection.find({"user_id": user_id}).sort("date", 1))
    for doc in docs:
        doc["_id"] = str(doc["_id"])
    return docs

chat_collection = db['chat_history']

def get_chat_history(user_id: str):
    """Vrátí chronologicky uspořádanou historii chatu pro daného uživatele."""
    docs = list(chat_collection.find({"user_id": user_id}).sort("created_at", 1))
    for doc in docs:
        doc["_id"] = str(doc["_id"])
    return docs

def save_chat_message(user_id: str, role: str, content: str, action: dict = None):
    """Uloží jednu zprávu do historie."""
    import time
    msg = {
        "user_id": user_id,
        "role": role,
        "content": content,
        "created_at": time.time()
    }
    if action:
        msg["action"] = action
    chat_collection.insert_one(msg)

def clear_chat_history(user_id: str):
    """Smaže veškerou historii chatu pro uživatele."""
    chat_collection.delete_many({"user_id": user_id})
