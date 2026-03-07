from fastapi import APIRouter
from app.db.database import get_invoices
from datetime import datetime
import time

router = APIRouter()

@router.get("/stats")
def get_dashboard_stats():
    invoices = get_invoices()
    
    total_revenue = sum(inv.get("total_amount", 0) for inv in invoices)
    count_total = len(invoices)
    
    # Calculate overdue
    overdue_count = 0
    overdue_amount = 0
    now_str = datetime.now().strftime("%Y-%m-%d")
    
    for inv in invoices:
        due_date = inv.get("due_date")
        status = inv.get("status", "vydaná")
        
        if status != "zaplaceno" and due_date and due_date < now_str:
            overdue_count += 1
            overdue_amount += inv.get("total_amount", 0)
            
    return {
        "total_revenue": total_revenue,
        "invoice_count": count_total,
        "overdue_count": overdue_count,
        "overdue_amount": overdue_amount,
        "recent_invoices": invoices[:5]  # Last 5
    }
