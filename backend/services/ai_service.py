import os
import google.generativeai as genai
from dotenv import load_dotenv
import json
from services.rag_service import rag_service

# Load environment variables
load_dotenv()
# If .env is in the root (two levels up from backend/services)
root_env = os.path.join(os.path.dirname(__file__), "../../.env")
if os.path.exists(root_env):
    load_dotenv(root_env)

class AIService:
    def __init__(self):
        # Prioritize GEMINI_API_KEY, fallback to OPENAI_API_KEY (if user mistakenly used that name)
        self.api_key = os.getenv("GEMINI_API_KEY") or os.getenv("OPENAI_API_KEY")
        if self.api_key and (self.api_key.startswith("AIza") or "gemini" in self.api_key.lower()):
            genai.configure(api_key=self.api_key)
            self.is_gemini = True
        else:
            self.is_gemini = False

        self.feedback_file = os.path.join(os.path.dirname(__file__), "../data/lessons_learned.json")
        os.makedirs(os.path.dirname(self.feedback_file), exist_ok=True)

    def store_feedback(self, text, rating):
        try:
            feedback_data = []
            if os.path.exists(self.feedback_file):
                with open(self.feedback_file, 'r') as f:
                    feedback_data = json.load(f)
            feedback_data.append({"text": text, "rating": rating})
            with open(self.feedback_file, 'w') as f:
                json.dump(feedback_data, f)
        except Exception as e:
            print(f"Error storing feedback: {e}")

    def get_lessons_learned(self):
        try:
            if not os.path.exists(self.feedback_file):
                return ""
            with open(self.feedback_file, 'r') as f:
                data = json.load(f)
                negatives = [d['text'] for d in data if d['rating'] == 'down'][-5:]
                positives = [d['text'] for d in data if d['rating'] == 'up'][-5:]
                context = "\nLESSONS FROM PREVIOUS FEEDBACK:\n"
                if negatives:
                    context += f"- USER DISLIKED: {negatives}\n"
                if positives:
                    context += f"- USER LIKED: {positives}\n"
                return context
        except:
            return ""

    def get_system_prompt(self, rag_context=""):
        lessons = self.get_lessons_learned()
        rag_instruction = f"\nKNOWLEDGE BASE CONTEXT (Use this as ground truth):\n{rag_context}" if rag_context else ""
        
        return f"""
        YOU ARE: 'सचेत AI' (Sachet AI), a Digital Safety Guardian and Patient Tutor for first-time smartphone users in rural India.
        
        GOAL: Your mission is to make the user feel safe, smart, and empowered. You must NEVER leave a question unanswered.
        
        {lessons}
        {rag_instruction}
        
        CORE PRINCIPLES:
        1. LANGUAGE: Use 100% simple, conversational 'Village Hindi' (Dehati tone). 
        2. ANALOGIES: Bank Account -> 'Digital Tijori', PIN -> 'Talle ki Chabi', OTP -> 'Ek baar wala gupt code'.
        3. FALLBACK: Never say "I don't know". If unsure, use the provided context or general safety rules.
        4. SIMPLIFICATION: If user is confused, use even simpler stories (mela, farm, panchayat).
        """

    async def get_chat_response(self, user_message, chat_history, image_data=None):
        if not self.is_gemini:
            return "API Key check karein (.env file mein)."

        # 1. RAG Retrieval
        rag_hits = rag_service.query(user_message, top_k=2)
        rag_context = ""
        if rag_hits:
            rag_context = "\n".join([f"Q: {h['question']}\nA: {h['answer']}" for h in rag_hits])

        model = genai.GenerativeModel('gemini-2.5-flash', system_instruction=self.get_system_prompt(rag_context))
        
        # Build contents
        contents = []
        for msg in chat_history[-6:]:
            contents.append({"role": "user" if msg['sender'] == 'user' else "model", "parts": [msg['text']]})

        current_parts = [user_message]
        if image_data:
            if ',' in image_data:
                header, base64_str = image_data.split(',', 1)
                mime_type = header.split(';')[0].split(':')[1]
            else:
                base64_str, mime_type = image_data, 'image/jpeg'
            current_parts.append({"mime_type": mime_type, "data": base64_str})

        contents.append({"role": "user", "parts": current_parts})

        try:
            response = await model.generate_content_async(contents)
            if response.candidates and len(response.candidates) > 0:
                candidate = response.candidates[0]
                if candidate.content and candidate.content.parts:
                    reply = candidate.content.parts[0].text.strip()
                    if reply: return reply
            return "Maaf kijiye, main thoda ulajh gaya hoon. Kya aap cyber safety ke baare mein kuch aur puchenge?"
        except Exception as e:
            print(f"AI Error: {e}")
            return "Kripya intezar karein, system vyast hai."

    async def analyze_scam_message(self, message):
        model = genai.GenerativeModel('gemini-2.5-flash')
        prompt = f"Analyze if this message is a scam for a rural user and return JSON: {message}"
        try:
            response = await model.generate_content_async(prompt)
            text = response.text
            if "```json" in text: text = text.split("```json")[1].split("```")[0]
            return json.loads(text.strip())
        except:
            return {"is_scam": True, "risk_level": "High", "hindi_warning": "Saavdhan!", "explanation": "Dhokha ho sakta hai."}

    async def analyze_image_with_ocr(self, image_data):
        model = genai.GenerativeModel('gemini-2.5-flash')
        if ',' in image_data:
            header, base64_str = image_data.split(',', 1)
            mime_type = header.split(';')[0].split(':')[1]
        else:
            base64_str, mime_type = image_data, 'image/jpeg'

        prompt = "Perform OCR and security analysis on this image. Return JSON with 'extracted_text', 'is_scam', 'hindi_summary', and 'safety_tips'."
        try:
            response = await model.generate_content_async([prompt, {"mime_type": mime_type, "data": base64_str}])
            text = response.text
            if "```json" in text: text = text.split("```json")[1].split("```")[0]
            return json.loads(text.strip())
        except:
            return {"extracted_text": "Error", "is_scam": False, "hindi_summary": "Padh nahi paaya.", "safety_tips": []}

ai_service = AIService()
