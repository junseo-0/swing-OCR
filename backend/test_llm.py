from services.llm_client import summarize_text
from dotenv import load_dotenv
import os

load_dotenv()

print("Testing Gemini connection...")
key = os.getenv("GEMINI_API_KEY")
print(f"Key loaded: {key[:10]}..." if key else "Key NOT loaded")

try:
    result = summarize_text("This is a test text to verify the OpenAI integration.")
    with open("test_result.json", "w", encoding="utf-8") as f:
        f.write(result)
    print("Result saved to test_result.json")
except Exception as e:
    print("Error:", e)
