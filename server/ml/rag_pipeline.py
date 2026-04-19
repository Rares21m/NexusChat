"""
RAG (Retrieval-Augmented Generation) Pipeline for NexusChat.
Uses sentence-transformers to embed knowledge base articles and FAISS for fast vector search.
Retrieves the most relevant articles for a given user query to provide context to the LLM.
"""

import json
import os
import numpy as np

try:
    from sentence_transformers import SentenceTransformer
    HAS_SENTENCE_TRANSFORMERS = True
except ImportError:
    HAS_SENTENCE_TRANSFORMERS = False

try:
    import faiss
    HAS_FAISS = True
except ImportError:
    HAS_FAISS = False


class RAGPipeline:
    def __init__(self, kb_path=None, model_name='all-MiniLM-L6-v2'):
        if kb_path is None:
            kb_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'knowledge_base.json')

        self.articles = []
        self.embeddings = None
        self.index = None
        self.model = None
        self.ready = False

        self._load_knowledge_base(kb_path)
        self._initialize(model_name)

    def _load_knowledge_base(self, kb_path):
        if os.path.exists(kb_path):
            with open(kb_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                self.articles = data.get('articles', [])

    def _initialize(self, model_name):
        if not self.articles:
            print("[RAG] No articles loaded, pipeline will return empty results")
            return

        if not HAS_SENTENCE_TRANSFORMERS:
            print("[RAG] sentence-transformers not installed. Install with: pip install sentence-transformers")
            print("[RAG] Falling back to keyword-based search")
            self.ready = True
            return

        print(f"[RAG] Loading embedding model: {model_name}")
        self.model = SentenceTransformer(model_name)

        texts = [
            f"{a['title']}. {a['content']}"
            for a in self.articles
        ]
        print(f"[RAG] Embedding {len(texts)} articles...")
        self.embeddings = self.model.encode(texts, show_progress_bar=False, normalize_embeddings=True)

        if HAS_FAISS:
            dimension = self.embeddings.shape[1]
            self.index = faiss.IndexFlatIP(dimension)
            self.index.add(np.array(self.embeddings).astype('float32'))
            print(f"[RAG] FAISS index built with {self.index.ntotal} vectors")
        else:
            print("[RAG] FAISS not installed, using numpy cosine similarity")

        self.ready = True
        print("[RAG] Pipeline ready")

    def retrieve(self, query, top_k=3):
        if not self.ready or not self.articles:
            return []

        if self.model is None:
            return self._keyword_search(query, top_k)

        query_embedding = self.model.encode([query], normalize_embeddings=True).astype('float32')

        if self.index is not None:
            scores, indices = self.index.search(query_embedding, min(top_k, len(self.articles)))
            results = []
            for score, idx in zip(scores[0], indices[0]):
                if idx < len(self.articles):
                    article = self.articles[idx].copy()
                    article['relevance_score'] = round(float(score), 4)
                    results.append(article)
            return results
        else:
            similarities = np.dot(self.embeddings, query_embedding.T).flatten()
            top_indices = np.argsort(similarities)[::-1][:top_k]
            results = []
            for idx in top_indices:
                article = self.articles[idx].copy()
                article['relevance_score'] = round(float(similarities[idx]), 4)
                results.append(article)
            return results

    def _keyword_search(self, query, top_k=3):
        query_words = set(query.lower().split())
        scored = []
        for article in self.articles:
            text = f"{article['title']} {article['content']}".lower()
            score = sum(1 for word in query_words if word in text)
            if score > 0:
                scored.append((score, article))
        scored.sort(key=lambda x: x[0], reverse=True)
        results = []
        for score, article in scored[:top_k]:
            article_copy = article.copy()
            article_copy['relevance_score'] = round(score / max(len(query_words), 1), 4)
            results.append(article_copy)
        return results
