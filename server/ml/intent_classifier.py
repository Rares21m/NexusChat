"""
Intent Classifier for NexusChat.
Uses TF-IDF vectorization + Logistic Regression to classify user messages
into intent categories (network_issue, billing, plan_info, roaming, device_setup, iot, general).
"""

import json
import os
import pickle
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline


class IntentClassifier:
    def __init__(self, model_path=None):
        self.model = None
        self.labels = []
        if model_path is None:
            model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'intent_model.pkl')
        self.model_path = model_path
        self._load_model()

    def _load_model(self):
        if os.path.exists(self.model_path):
            with open(self.model_path, 'rb') as f:
                saved = pickle.load(f)
                self.model = saved['model']
                self.labels = saved['labels']

    def predict(self, text):
        if self.model is None:
            return {"intent": "general", "confidence": 0.0, "all_intents": {}}

        probabilities = self.model.predict_proba([text])[0]
        max_idx = np.argmax(probabilities)
        intent = self.labels[max_idx]
        confidence = float(probabilities[max_idx])

        all_intents = {
            self.labels[i]: round(float(probabilities[i]), 4)
            for i in range(len(self.labels))
        }
        all_intents = dict(sorted(all_intents.items(), key=lambda x: x[1], reverse=True))

        return {
            "intent": intent,
            "confidence": round(confidence, 4),
            "all_intents": all_intents
        }
