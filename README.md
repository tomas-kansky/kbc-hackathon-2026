# AI Asistent pro podnikání 🚀

Moderní webová aplikace (Proof of Concept) vytvořená pro zjednodušení administrativy a byznysu českých podnikatelů (OSVČ a s.r.o.). Kombinuje React frontend, FastAPI backend a AI model Google Gemini pro automatizaci agendy.

## 🌟 Hlavní funkce
Aplikace se dělí do tří hlavních sekcí:

1. **Firma (Setup)** - Inicializace parametrů podnikání (IČO, režim DPH, zaměření). AI funguje jako auditor, zkontroluje základní nastavení a vygeneruje tzv. "Master Prompt" – sadu trvalých instrukcí, díky kterým si bude asistent napříč aplikací už dál pamatovat kontext tvého byznysu.
2. **Faktury (Generování)** - Z jediné volné věty (např. *"Vyfakturuj firmě XYZ 40 hodin programování ve Vue za 1000 Kč"*) AI pochopí kontext, vytěží strukturovaná data, vygeneruje PDF s fakturou a napíše připravený draft e-mailu pro klienta.
3. **Daňová agenda (Náklady)** - Načítá kontext z Master Promptu. AI vyhodnocuje daňovou uznatelnost vašich nákladů na základě české legislativy a s ohledem na váš specifický předmět podnikání.

## 🛠️ Architektura a technologie
Projekt je rozdělený na oddělený frontend a backend a kompletně zkontejnerizovaný pomocí Dockeru.

- **Frontend:** React, TypeScript, Vite, Vanilla CSS. Běží na portu `3000`.
- **Backend:** Python, FastAPI, Pydantic, FPDF2 (na generování PDF). Běží na portu `8001` (změněno z 8000 kvůli prevenci konfliktů).
- **AI Integrace:** Google Gemini (`gemini-2.5-flash`), využívající system instructions a JSON mód pro strukturovaný výstup.

---

## 🚀 Jak aplikaci spustit (Docker)

Nejjednodušší a doporučený způsob spuštění je pomocí Docker Compose, který se postará o vybudování a spuštění obou kontejnerů najednou.

### 1. Požadavky
- Nainstalovaný [Docker](https://www.docker.com/) a `docker-compose`.
- API klíč pro Google Gemini (dostupný přes [Google AI Studio](https://aistudio.google.com/)).

### 2. Konfigurace prostředí
V kořenu projektu přejmenujte (nebo zkopírujte) soubor `.env.example` na `.env` a vložte do něj svůj Gemini klíč:

```bash
# Uvnitř souboru .env:
GEMINI_API_KEY=tvuj_skutecny_klic_zde
```

### 3. Sestavení a spuštění
Otevřete terminál v kořenové složce projektu a spusťte:

```bash
docker-compose up --build -d
```
_Parametr `-d` spustí kontejnery na pozadí (detached mode)._

### 4. Otevření aplikace
Po úspěšném spuštění kontejnerů najdete:
- **Frontend aplikaci:** [http://localhost:3000](http://localhost:3000) (zde probíhá uživatelská interakce)
- **Backend API dokumentaci (Swagger):** [http://localhost:8001/docs](http://localhost:8001/docs)

### Vypnutí aplikace
Pro zastavení kontejnerů spusťte v kořenové složce:
```bash
docker-compose down
```

---

*Vyvinuto v rámci KBC Hackathonu 2026.*
