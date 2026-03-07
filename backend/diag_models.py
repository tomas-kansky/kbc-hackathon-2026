from google import genai
import os
import sys

# Try to find API key
api_key = os.environ.get("GEMINI_API_KEY")
if not api_key:
    # Try to import from app if possible
    try:
        sys.path.append(os.getcwd())
        from app.core.config import settings
        api_key = settings.GEMINI_API_KEY
    except:
        pass

if not api_key:
    print("No API key found")
    sys.exit(1)

client = genai.Client(api_key=api_key)
with open("model_list.txt", "w") as f:
    f.write("Available models:\n")
    try:
        for m in client.models.list():
            f.write(f"{m.name}\n")
    except Exception as e:
        f.write(f"Error listing models: {str(e)}\n")
