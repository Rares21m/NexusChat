"""
Training script for the NexusChat Intent Classifier.
Run this script to train the TF-IDF + Logistic Regression model on the intent dataset.

Usage:
    python train_classifier.py

The trained model will be saved to ../models/intent_model.pkl
"""

import json
import os
import pickle
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.model_selection import cross_val_score, StratifiedKFold
from sklearn.metrics import classification_report, confusion_matrix


def load_dataset(path):
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    texts = []
    labels = []
    for intent in data['intents']:
        tag = intent['tag']
        for pattern in intent['patterns']:
            texts.append(pattern)
            labels.append(tag)

    return texts, labels


def train_model(texts, labels):
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(
            lowercase=True,
            max_features=5000,
            ngram_range=(1, 2),
            sublinear_tf=True,
            min_df=1
        )),
        ('clf', LogisticRegression(
            max_iter=1000,
            C=10,
            solver='lbfgs',
            random_state=42
        ))
    ])

    pipeline.fit(texts, labels)
    return pipeline


def evaluate_model(model, texts, labels):
    unique_labels = sorted(set(labels))

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    scores = cross_val_score(model, texts, labels, cv=cv, scoring='accuracy')

    print("=" * 60)
    print("MODEL EVALUATION RESULTS")
    print("=" * 60)
    print(f"\nCross-validation Accuracy: {scores.mean():.4f} (+/- {scores.std():.4f})")
    print(f"Individual folds: {[f'{s:.4f}' for s in scores]}")

    predictions = model.predict(texts)
    print(f"\nTraining Accuracy: {np.mean(np.array(predictions) == np.array(labels)):.4f}")

    print("\nClassification Report:")
    print(classification_report(labels, predictions, target_names=unique_labels))

    print("Confusion Matrix:")
    cm = confusion_matrix(labels, predictions, labels=unique_labels)
    header = f"{'':>15}" + "".join(f"{l:>12}" for l in unique_labels)
    print(header)
    for i, row in enumerate(cm):
        row_str = f"{unique_labels[i]:>15}" + "".join(f"{v:>12}" for v in row)
        print(row_str)

    return scores.mean()


def save_model(model, labels, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        pickle.dump({
            'model': model,
            'labels': sorted(set(labels))
        }, f)
    print(f"\nModel saved to: {path}")


def test_predictions(model):
    test_queries = [
        "My internet is so slow today",
        "How much does the premium plan cost",
        "I was charged twice this month",
        "How do I use my phone in France",
        "Help me set up my new router",
        "What IoT plans do you have",
        "Hello, I need help",
        "5G not working on my device",
        "Can I get a refund for last month",
        "Smart home device connectivity",
    ]

    print("\n" + "=" * 60)
    print("SAMPLE PREDICTIONS")
    print("=" * 60)

    for query in test_queries:
        probas = model.predict_proba([query])[0]
        labels = sorted(set(model.classes_))
        max_idx = np.argmax(probas)
        intent = model.classes_[max_idx]
        confidence = probas[max_idx]

        print(f"\n  Query: \"{query}\"")
        print(f"  Intent: {intent} ({confidence:.1%})")


def main():
    dataset_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'intent_dataset.json')
    model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'intent_model.pkl')

    print("Loading dataset...")
    texts, labels = load_dataset(dataset_path)
    print(f"Loaded {len(texts)} training examples across {len(set(labels))} intents")
    print(f"Intents: {sorted(set(labels))}")

    print("\nTraining model...")
    model = train_model(texts, labels)

    accuracy = evaluate_model(model, texts, labels)

    save_model(model, labels, model_path)

    test_predictions(model)

    print("\n" + "=" * 60)
    print("TRAINING COMPLETE")
    print("=" * 60)
    print(f"Cross-validation accuracy: {accuracy:.1%}")
    print(f"Model saved to: {model_path}")


if __name__ == '__main__':
    main()
