import json
import os

# CZ-NACE fallback dictionary pro Hackathon (zkrácená verze zaměřená na nejčastější byznysy)
# Pro plnou produkci se nyní tahá z nace.json (1765+ kódů).
NACE_MAPPING = {
    "10": "Výroba potravinářských výrobků",
    "41": "Výstavba budov",
    "43": "Specializované stavební činnosti",
    "45": "Velkoobchod, maloobchod a opravy motorových vozidel",
    "46": "Velkoobchod, kromě motorových vozidel",
    "47": "Maloobchod",
    "49": "Pozemní a potrubní doprava",
    "52": "Skladování a vedlejší činnosti v dopravě",
    "53": "Poštovní a kurýrní činnosti",
    "56": "Stravování a pohostinství",
    "58": "Vydavatelské činnosti",
    "62": "Informační technologie",
    "63": "Informační služby",
    "69": "Právní a účetnické činnosti",
    "70": "Činnosti vedení podniků; poradenství v oblasti řízení",
    "73": "Reklama a průzkum trhu",
    "74": "Ostatní profesní, vědecké a technické činnosti",
    "77": "Činnosti v oblasti pronájmu a operativního leasingu",
    "82": "Administrativní, kancelářské a jiné podpůrné činnosti pro podnikání",
    "85": "Vzdělávání",
    "96": "Ostatní osobní služby",
}

# Načtení rozšířeného číselníku z JSONu
_EXTENDED_MAPPING = {}
try:
    _json_path = os.path.join(os.path.dirname(__file__), "nace.json")
    if os.path.exists(_json_path):
        with open(_json_path, 'r', encoding='utf-8') as f:
            _EXTENDED_MAPPING = json.load(f)
except Exception:
    pass

def get_nace_description(code: str) -> str:
    # 1. Zkusíme rozšířený číselník
    if code in _EXTENDED_MAPPING:
        return _EXTENDED_MAPPING[code]
    
    # 2. Zkusíme lokální fallback mapping
    if code in NACE_MAPPING:
        return NACE_MAPPING[code]
    
    # 3. Zkusíme najít podle kategorie (např. '62010' spadá pod '62')
    if len(code) >= 2 and code[:2] in _EXTENDED_MAPPING:
        return _EXTENDED_MAPPING[code[:2]]
    
    if len(code) >= 2 and code[:2] in NACE_MAPPING:
        return NACE_MAPPING[code[:2]]
        
    return f"Nespecifikovaná činnost ({code})"
