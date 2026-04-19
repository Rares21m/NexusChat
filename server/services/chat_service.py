"""
Chat service that orchestrates the NexusChat ML pipeline.
Flow: User message → Intent Classification → RAG Retrieval → Prompt Augmentation → OpenAI Generation
"""

from openai import OpenAI


SYSTEM_PROMPT = """You are NexusChat, a friendly and knowledgeable AI support assistant specializing in telecommunications and connectivity. 

Your capabilities:
- Help users troubleshoot network and connectivity issues
- Explain billing, plans, and account-related topics
- Guide users through device setup and configuration
- Provide information about IoT and smart connectivity solutions
- Answer general questions about telecom technology

Guidelines:
- Be concise but thorough
- Use simple language, avoid excessive jargon
- When troubleshooting, provide step-by-step instructions
- If you don't know something, say so honestly
- Be warm and professional

{context_section}"""


def build_context_section(intent_result, rag_results):
    parts = []

    if intent_result and intent_result.get('confidence', 0) > 0.3:
        parts.append(
            f"The user's query has been classified as '{intent_result['intent']}' "
            f"with {intent_result['confidence']:.0%} confidence."
        )

    if rag_results:
        parts.append("\nRelevant knowledge base articles:")
        for i, article in enumerate(rag_results, 1):
            parts.append(
                f"\n[Article {i}: {article['title']}]\n{article['content']}"
            )

    if parts:
        return "Context from internal systems:\n" + "\n".join(parts)
    return ""


def generate_response(message, history, api_key, intent_result, rag_results):
    context = build_context_section(intent_result, rag_results)
    system_message = SYSTEM_PROMPT.format(
        context_section=context if context else "No additional context available."
    )

    messages = [{"role": "system", "content": system_message}]

    for entry in history[-10:]:
        messages.append({
            "role": entry.get("role", "user"),
            "content": entry.get("content", "")
        })

    messages.append({"role": "user", "content": message})

    try:
        client = OpenAI(api_key=api_key)
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,
            max_tokens=800,
            temperature=0.7
        )
        return response.choices[0].message.content
    except Exception as e:
        error_msg = str(e)
        if "api_key" in error_msg.lower() or "authentication" in error_msg.lower():
            return "⚠️ Invalid API key. Please check your OpenAI API key in Settings."
        elif "rate_limit" in error_msg.lower():
            return "⚠️ Rate limit exceeded. Please wait a moment and try again."
        else:
            return f"⚠️ Error generating response: {error_msg}"
