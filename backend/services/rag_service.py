import os
import json
import numpy as np
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()
# If .env is in the root (two levels up from backend/services)
root_env = os.path.join(os.path.dirname(__file__), "../../.env")
if os.path.exists(root_env):
    load_dotenv(root_env)

class RAGService:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY") or os.getenv("OPENAI_API_KEY")
        if self.api_key:
            genai.configure(api_key=self.api_key)
        
        self.kb_path = os.path.join(os.path.dirname(__file__), "../data/knowledge_base.json")
        self.cache_path = os.path.join(os.path.dirname(__file__), "../data/embeddings_cache.npy")
        self.knowledge_base = []
        self.embeddings = None
        self._load_and_embed()

    def _load_and_embed(self):
        try:
            if not os.path.exists(self.kb_path):
                print(f"KB not found at {self.kb_path}")
                return

            with open(self.kb_path, "r", encoding="utf-8") as f:
                self.knowledge_base = json.load(f)

            if not self.knowledge_base:
                return

            # Check if cache exists
            if os.path.exists(self.cache_path):
                self.embeddings = np.load(self.cache_path)
                if len(self.embeddings) == len(self.knowledge_base):
                    print(f"RAG: Loaded {len(self.embeddings)} items from cache.")
                    return

            # Batch embed questions
            questions = [item["question"] for item in self.knowledge_base]
            
            # Simple in-memory embedding store
            # For 100 items, we can just use numpy
            response = genai.embed_content(
                model="models/gemini-embedding-001",
                content=questions,
                task_type="retrieval_document"
            )
            
            self.embeddings = np.array(response['embedding'])
            np.save(self.cache_path, self.embeddings)
            print(f"RAG: Embedded {len(questions)} items and saved to cache.")
            
        except Exception as e:
            print(f"RAG Initialization Error: {e}")

    def query(self, user_query: str, top_k: int = 1) -> List[Dict]:
        if self.embeddings is None or not self.knowledge_base:
            return []

        try:
            # Embed user query
            query_embedding = genai.embed_content(
                model="models/gemini-embedding-001",
                content=user_query,
                task_type="retrieval_query"
            )['embedding']

            # Cosine similarity
            dot_product = np.dot(self.embeddings, query_embedding)
            norm_q = np.linalg.norm(query_embedding)
            norm_e = np.linalg.norm(self.embeddings, axis=1)
            similarities = dot_product / (norm_e * norm_q)

            # Get top indices
            top_indices = np.argsort(similarities)[-top_k:][::-1]
            
            results = []
            for idx in top_indices:
                if similarities[idx] > 0.6:  # Threshold
                    results.append(self.knowledge_base[idx])
            
            return results
        except Exception as e:
            print(f"RAG Query Error: {e}")
            return []

rag_service = RAGService()
