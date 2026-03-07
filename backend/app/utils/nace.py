# CZ-NACE fallback dictionary pro Hackathon (zkrácená verze zaměřená na nejčastější byznysy)
# Pro plnou produkci by se tahalo přes ARES Číselníky API nebo z plné DB.

NACE_MAPPING = {
    "A": "Zemědělství, lesnictví, rybářství",
    "B": "Těžba a dobývání",
    "C": "Zpracovatelský průmysl",
    "D": "Výroba a rozvod elektřiny, plynu, tepla a klimatizovaného vzduchu",
    "E": "Zásobování vodou; činnosti související s odpady",
    "F": "Stavebnictví",
    "G": "Velkoobchod a maloobchod; opravy a údržba motorových vozidel",
    "H": "Doprava a skladování",
    "I": "Ubytování, stravování a pohostinství",
    "J": "Informační a komunikační činnosti",
    "K": "Peněžnictví a pojišťovnictví",
    "L": "Činnosti v oblasti nemovitostí",
    "M": "Profesní, vědecké a technické činnosti",
    "N": "Administrativní a podpůrné činnosti",
    "O": "Veřejná správa a obrana; povinné sociální zabezpečení",
    "P": "Vzdělávání",
    "Q": "Zdravotní a sociální péče",
    "R": "Kulturní, zábavní a rekreační činnosti",
    "S": "Ostatní činnosti",
    "41200": "Výstavba bytových a nebytových budov",
    "43": "Specializované stavební činnosti",
    "45": "Velkoobchod, maloobchod a opravy motorových vozidel",
    "47": "Maloobchod",
    "47910": "Maloobchod prostřednictvím internetu",
    "56": "Stravování a pohostinství",
    "62": "Činnosti v oblasti informačních technologií",
    "62010": "Programování",
    "62020": "Poradenství v oblasti informačních technologií",
    "69": "Právní a účetnické činnosti",
    "70220": "Poradenství v oblasti řízení",
    "73": "Reklama a průzkum trhu",
    "74200": "Fotografické služby",
    "855": "Ostatní vzdělávání",
    "9602": "Kadeřnické a kosmetické služby",
}

def get_nace_description(code: str) -> str:
    # Zkusíme najít přesný kód
    if code in NACE_MAPPING:
        return NACE_MAPPING[code]
    
    # Zkusíme najít podle kategorie (obecnější, např. '62010' spadá pod '62')
    # Use 2 digits prefix
    if len(code) >= 2 and code[:2] in NACE_MAPPING:
        return NACE_MAPPING[code[:2]]
        
    return f"Nespecifikovaná činnost ({code})"
