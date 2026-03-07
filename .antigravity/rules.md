# Antigravity Agent Rules: Asistent pro podnikání (Hackathon Edition)

## 🎯 1. Kontext Projektu a Cíl
- **Projekt:** AI Asistent pro podnikatele (Core: Iniciace firmy, Generování faktur, Daňová agenda).
- **Mód:** HACKATHON. Máme jen 7 hodin! Rychlost doručení a "Happy Path" mají absolutní přednost před dokonalou architekturou, edge-casy a test coverage.
- **Pravidlo č. 1:** Pokud je nějaká funkce příliš složitá na implementaci (např. složitý výpočet daní), NAPIŠ MOCK DATA (natvrdo zadrátované odpovědi). Potřebujeme funkční demo pro porotu.

## 🛠️ 2. Tech Stack (Zákon)
- **Backend:** Python 3.11+, FastAPI (striktně asynchronní `async def`), Pydantic v2.
- **Frontend:** React 18+, Vite, TypeScript (TSX), Tailwind CSS, Shadcn/ui (nebo Lucide ikony).
- **Databáze:** MongoDB (přes `motor` pro async Python nebo standardní `pymongo`).
- **Infrastruktura:** Docker & Docker Compose.

## 🐍 3. Backend Pravidla (Python / FastAPI)
- **Typování:** Používej striktní Type Hints a Pydantic modely pro VŠECHNY requesty a response. Tohle je kritické pro integraci s AI (Structured Outputs).
- **Struktura:** Žádná přehnaná abstrakce. Drž logiku blízko endpointů (routerů). Pro hackathon stačí soubory `main.py`, `models.py`, `database.py`, `ai_services.py`.
- **Zpracování chyb:** Vracej čitelné HTTP errory (např. `HTTPException(status_code=400, detail="...")`), aby na ně Frontend mohl snadno reagovat.
- **AI Integrace:** Při volání LLM API (Gemini/OpenAI) vždy používej system prompty a vynucuj odpovědi ve formátu JSON.

## ⚛️ 4. Frontend Pravidla (React / TSX)
- **Komponenty:** Používej výhradně funkční komponenty a React Hooks.
- **Stylování:** VŠECHNO stylování se dělá přes Tailwind CSS inline třídy. Nevytvářej žádné `.css` nebo `.scss` soubory, pokud to není absolutně nutné pro globální setup.
- **Stav (State):** Používej `useState` a `useEffect`. Nepřidávej Redux ani Zustand, pokud to není nezbytně nutné (ztráta času).
- **TypeScript:** Definuj `interface` pro všechny API response. Nepoužívej `any`, pokud nejsi v časové tísni a něco nehoří.

## 🤖 5. Chování Agenta (Antigravity Directives)
- **Krok za krokem:** Než napíšeš kód, vygeneruj "Artifact" nebo krátký plán, co jdeš udělat. Až po schválení piš kód.
- **Logování pro sebereflexi:** Když píšeš složitou logiku na backendu, přidej `print()` statements. Antigravity umí číst terminál – když to spadne, díky logům to rychleji fixneš.
- **Omezený Scope:** Upravuj JEN soubory, které souvisí s tvým aktuálním úkolem. Nedělej globální refaktoring!
- **Když se zasekneš:** Pokud se ti 2x po sobě nepodaří opravit chybu, ZASTAV SE. Napiš do chatu shrnutí problému a počkej na lidského operátora. Nezkoušej hádat naslepo.

## 🌿 6. Git Flow
- Vždy pracuj na nové branchi: `feat/<název-funkce>` nebo `fix/<název-chyby>`.
- Commity dělej často a s jasným popisem (např. `feat: add invoice pydantic model`).

## Programovací Styl
- Použij instrukce v `instructions.md` jak psát čistý, čitelný a udržitelný kód.