# 🧠 NexusChat

> AI-powered customer support chatbot with a **custom-trained NLP pipeline** — intent classification, RAG-based knowledge retrieval, and intelligent response generation.

![React](https://img.shields.io/badge/React-18-61dafb?logo=react)
![Python](https://img.shields.io/badge/Python-3.10+-3776ab?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.5-f7931e?logo=scikit-learn)
![License](https://img.shields.io/badge/License-MIT-green)

##  Features

-  **Custom Intent Classifier** — Trained TF-IDF + Logistic Regression model that detects user intent (network issues, billing, device setup, IoT, etc.)
-  **RAG Pipeline** — Sentence-transformers embeddings + FAISS vector search for semantic knowledge retrieval
-  **Modern Chat UI** — Dark/light themes, glassmorphism, smooth animations
-  **Voice Input** — Browser-native speech recognition (Web Speech API)
-  **Persistent Conversations** — Chat history saved in localStorage
-  **Intent Badges** — Each response shows the detected intent with confidence score
-  **Source Attribution** — Shows which knowledge base articles informed the response

## Architecture

```
User Message
    ↓
┌─────────────────────────────────────────────┐
│  FastAPI Backend                            │
│                                             │
│  1. Intent Classifier (scikit-learn)        │
│     → Detects: billing, network, IoT, etc.  │
│                                             │
│  2. RAG Pipeline (sentence-transformers)    │
│     → Embeds query → FAISS search           │
│     → Retrieves relevant KB articles        │
│                                             │
│  3. Chat Service                            │
│     → Augments prompt with intent + docs    │
│     → Sends to OpenAI for generation        │
└─────────────────────────────────────────────┘
    ↓
AI Response + Intent Badge + Sources
```

## Getting Started

### Prerequisites

- **Node.js 18+** — [nodejs.org](https://nodejs.org)
- **Python 3.10+** — [python.org](https://python.org)
- **OpenAI API Key** — [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

### 1. Clone & Install Frontend

```bash
git clone https://github.com/YOUR_USERNAME/nexus-chat.git
cd nexus-chat
npm install
```

### 2. Install Python Dependencies

```bash
cd server
pip install -r requirements.txt
```

### 3. Train the Intent Classifier

```bash
cd server/ml
python train_classifier.py
```

You should see output like:
```
Cross-validation Accuracy: 0.8500 (+/- 0.05)
Model saved to: ../models/intent_model.pkl
```

### 4. Start the Backend

```bash
cd server
python main.py
```

Server starts at `http://localhost:3001`

### 5. Start the Frontend

```bash
# In the project root
npm run dev
```

Open `http://localhost:5173` and set your OpenAI API key in Settings (⚙️).

## Training the Model

The intent classifier is trained on a dataset of ~200 labeled examples across 7 categories:

| Intent | Examples | Description |
|--------|----------|-------------|
| `network_issue` | 30 | Connectivity and speed problems |
| `billing` | 28 | Payments, invoices, charges |
| `plan_info` | 28 | Plan details, upgrades |
| `roaming` | 25 | International usage |
| `device_setup` | 28 | SIM, eSIM, router config |
| `iot` | 25 | IoT/M2M connectivity |
| `general` | 25 | Greetings, general queries |

To retrain with additional data, edit `server/data/intent_dataset.json` and re-run the training script.

## Tech Stack

**Frontend:** React 18 · Vite · Vanilla CSS · Web Speech API

**Backend:** Python · FastAPI · scikit-learn · sentence-transformers · FAISS · OpenAI API

**ML Pipeline:**
- **Intent Classification:** TF-IDF vectorization + Logistic Regression (multinomial)
- **Knowledge Retrieval:** all-MiniLM-L6-v2 embeddings → FAISS IndexFlatIP
- **Response Generation:** OpenAI GPT-3.5-turbo with augmented context

## Project Structure

```
nexus-chat/
├── src/                          # React frontend
│   ├── components/               # UI components
│   │   ├── ChatWindow.jsx        # Message display + welcome screen
│   │   ├── ChatInput.jsx         # Text input + voice button
│   │   ├── Message.jsx           # Chat bubble with intent badge
│   │   ├── Sidebar.jsx           # Conversation history
│   │   ├── VoiceButton.jsx       # Speech recognition
│   │   ├── SettingsPanel.jsx     # API key + theme settings
│   │   └── TypingIndicator.jsx   # Animated loading dots
│   ├── utils/                    # API client + localStorage helpers
│   ├── App.jsx                   # Main application
│   └── index.css                 # Design system
├── server/                       # Python backend
│   ├── ml/                       # ML pipeline
│   │   ├── intent_classifier.py  # Intent prediction
│   │   ├── rag_pipeline.py       # Semantic search
│   │   └── train_classifier.py   # Training script
│   ├── services/
│   │   └── chat_service.py       # Response orchestration
│   ├── data/                     # Training data + knowledge base
│   ├── models/                   # Saved trained models
│   └── main.py                   # FastAPI server
└── README.md
```

## Future Improvements

- [ ] Fine-tune a small transformer (DistilBERT) for intent classification
- [ ] Add multi-language support
- [ ] Implement streaming responses (SSE)
- [ ] Add conversation export (JSON/PDF)
- [ ] Deploy with Docker Compose
- [ ] Add WebSocket for real-time communication

## License

MIT License — feel free to use and modify.
