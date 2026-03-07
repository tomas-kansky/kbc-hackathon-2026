from datetime import datetime, date
import calendar

def generate_tax_deadlines(company_context: dict):
    """
    Generates tax deadlines for the current year based on company context.
    - VAT (DPH): Monthly or Quarterly
    - Control Statement (Kontrolní hlášení)
    - Income Tax (DPFO/DPPO)
    """
    deadlines = []
    current_year = datetime.now().year
    
    is_vat_payer = company_context.get("vat_regime") in ["Měsíční plátce", "Kvartální plátce"]
    vat_period = "month" if company_context.get("vat_regime") == "Měsíční plátce" else "quarter"
    
    # 1. Income Tax (General - 1.4. or 1.7. with advisor)
    deadlines.append({
        "title": "Daň z příjmů (přiznání)",
        "date": f"{current_year}-04-01",
        "description": "Standardní termín pro podání daňového přiznání.",
        "type": "INCOME_TAX"
    })
    
    # 2. VAT & Control Statement
    if is_vat_payer:
        if vat_period == "month":
            for month in range(1, 13):
                # Deadline is 25th of next month
                d_month = month + 1
                d_year = current_year
                if d_month > 12:
                    d_month = 1
                    d_year += 1
                
                deadline_date = f"{d_year}-{d_month:02d}-25"
                deadlines.append({
                    "title": f"DPH a Kontrolní hlášení ({month:02d}/{current_year})",
                    "date": deadline_date,
                    "description": "Termín pro podání přiznání k DPH a Kontrolního hlášení.",
                    "type": "VAT"
                })
        else: # Quarter
            for q in range(1, 5):
                # Deadline is 25th of month after quarter
                d_month = (q * 3) + 1
                d_year = current_year
                if d_month > 12:
                    d_month = 1
                    d_year += 1
                
                deadline_date = f"{d_year}-{d_month:02d}-25"
                deadlines.append({
                    "title": f"DPH a Kontrolní hlášení ({q}. kvartál)",
                    "date": deadline_date,
                    "description": "Kvartální termín pro DPH a KH.",
                    "type": "VAT"
                })
                
    return deadlines
