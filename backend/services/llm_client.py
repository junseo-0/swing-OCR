import google.generativeai as genai
import os
import json

def summarize_text(text: str) -> str:
    """
    Summarizes the given text using Google Gemini 2.0 Flash.
    Returns a JSON string.
    """
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("OPENAI_API_KEY") # Support both for smoother migration if user forgot to rename
    if not api_key:
        return json.dumps({"error": "API Key not found in environment variables."})

    genai.configure(api_key=api_key)

    system_instruction = (
        "당신은 정부지원사업 공고문을 분석하여 사용자를 위한 '체크리스트'를 생성하는 AI 전문가입니다.\n"
        "제공된 텍스트를 분석하여 아래 요구사항에 맞춰 **반드시 유효한 JSON 형식**으로만 출력하십시오.\n\n"
        "# 데이터 추출 원칙\n"
        "1. **모든 키(Key)와 값(Value)은 '한국어'로 출력하십시오.**\n"
        "2. **접수기간**: 시작일과 마감일(시간 포함)을 파악하여 \"YYYY-MM-DD HH:MM ~ YYYY-MM-DD HH:MM\" 형식의 **단일 문자열**로 병합하십시오. 시작일이 명시되지 않은 경우 마감일 위주로 작성하십시오.\n"
        "3. **제출서류**: 공고문에 명시된 서류명, 필수 여부, 파일 형식(PDF/HWP 등), 비고(서식 번호, 주의사항)를 추출하십시오.\n"
        "4. 정보가 없으면 null 또는 \"정보 없음\"으로 표기하십시오.\n\n"
        "# 출력 JSON 예시 (Schema)\n"
        "{\n"
        "  \"사업_기본정보\": {\n"
        "    \"사업명\": \"공고문에 명시된 정확한 사업명\",\n"
        "    \"소관부처_전문기관\": \"예: 산업통상자원부 / 한국산업기술진흥원\",\n"
        "    \"공고번호\": \"공고번호 또는 null\"\n"
        "  },\n"
        "  \"주요_일정\": {\n"
        "    \"접수기간\": \"2026-01-19 09:00 ~ 2026-02-12 18:00\",\n"
        "    \"평가기간\": \"2026년 3월 예정 (문서 내용 기반)\",\n"
        "    \"협약체결_예상일\": \"2026년 4월 이후\"\n"
        "  },\n"
        "  \"접수_방법\": {\n"
        "    \"시스템명\": \"범부처통합연구지원시스템(IRIS) 등\",\n"
        "    \"제출방식\": \"온라인 접수, 우편 접수 불가 등\"\n"
        "  },\n"
        "  \"제출서류_체크리스트\": [\n"
        "    {\n"
        "      \"연번\": 1,\n"
        "      \"서류명\": \"연구개발계획서\",\n"
        "      \"필수여부\": \"필수\",\n"
        "      \"제출형식\": \"HWP 및 PDF\",\n"
        "      \"관련서식\": \"서식 1호\",\n"
        "      \"비고\": \"신청 기관장 및 연구책임자 직인 날인 필수\"\n"
        "    }\n"
        "  ]\n"
        "}"
    )

    generation_config = {
        "temperature": 0.2,
        "top_p": 0.95,
        "top_k": 64,
        "max_output_tokens": 8192,
        "response_mime_type": "application/json",
    }

    try:
        model = genai.GenerativeModel(
            model_name="gemini-2.0-flash",
            generation_config=generation_config,
            system_instruction=system_instruction
        )

        chat_session = model.start_chat(history=[])
        response = chat_session.send_message(f"다음 텍스트를 분석하여 JSON 형식을 반환해줘:\n\n{text[:100000]}")
        
        return response.text
    except Exception as e:
        return json.dumps({"error": f"Error during summarization: {str(e)}"})
