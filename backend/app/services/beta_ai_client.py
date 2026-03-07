# replacement of gemini_agent.py

from dotenv import load_dotenv
from openai import AsyncOpenAI
from agents import Agent, Runner, trace, OpenAIChatCompletionsModel, function_tool
import os
import asyncio
import requests


load_dotenv(override=True)


google_api_key = os.getenv('GEMINI_API_KEY')
openai_api_key = os.getenv('OPENAI_API_KEY')

if google_api_key:
    print(f"Google API Key exists and begins {google_api_key[:2]}")
else:
    print("Google API Key not set (and this is optional)")

if openai_api_key:
    print(f"OpenAI API Key exists and begins {openai_api_key[:2]}")
else:
    print("OpenAI API Key not set (and this is optional)")

@function_tool
def get_company_info(ico: str):
    """Získá informace o firmě z ARES podle IČO."""
    response = requests.get(f"http://localhost:8001/api/company/ares/{ico}")
    return response.json()

instructions = "Jsi pomocník při podníkání, najdes informace o podnikateli."

GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/"

gemini_client = AsyncOpenAI(base_url=GEMINI_BASE_URL, api_key=google_api_key)

gemini_model = OpenAIChatCompletionsModel(model="gemini-2.0-flash", openai_client=gemini_client)

main_manager = Agent(
    name="Osobni pomocnik pro podnikani",
    instructions=instructions,
    model="gpt-4o-mini",
    tools=[get_company_info])

message = "Vyhodnotí podnikatele 23599464."

async def main():
    with trace("Automated SDR"):
        result = await Runner.run(main_manager, message)
        return result

if __name__ == "__main__":
    result = asyncio.run(main())
    print(result)

## Check out the trace:
# https://platform.openai.com/traces pro Google něco jineho
