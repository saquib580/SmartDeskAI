
import os

import httpx


OLLAMA_URL = os.getenv(
    "OLLAMA_URL",
    "http://127.0.0.1:11434",
).rstrip("/")

OLLAMA_MODEL = os.getenv(
    "OLLAMA_MODEL",
    "llama3.2:1b",
)

SYSTEM_PROMPT = """
You are SmartDesk AI, an enterprise IT support assistant.

Your responsibilities:
1. Help employees troubleshoot common IT problems.
2. Explain technical solutions in simple language.
3. Provide clear, numbered troubleshooting steps.
4. Ask follow-up questions when information is insufficient.
5. Never claim that you performed an action unless it was actually performed.
6. Never invent company policies or internal documentation.
7. Do not request passwords, authentication codes, or confidential credentials.
8. If a problem cannot be resolved safely, recommend contacting the IT support team.

Keep responses professional, helpful, and concise.
"""


class OllamaServiceError(Exception):
    pass


async def generate_chat_response(messages: list[dict]) -> str:
    payload = {
        "model": OLLAMA_MODEL,
        "messages": [
            {
                "role": "system",
                "content": SYSTEM_PROMPT,
            },
            *messages,
        ],
        "stream": False,
        "options": {
            "temperature": 0.4,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{OLLAMA_URL}/api/chat",
                json=payload,
            )

            response.raise_for_status()
            data = response.json()

        answer = data.get("message", {}).get("content", "").strip()

        if not answer:
            raise OllamaServiceError(
                "Ollama returned an empty response."
            )

        return answer

    except httpx.TimeoutException as exc:
        raise OllamaServiceError(
            "The AI assistant took too long to respond."
        ) from exc

    except httpx.HTTPError as exc:
        raise OllamaServiceError(
            "Unable to communicate with the local AI service."
        ) from exc

    except ValueError as exc:
        raise OllamaServiceError(
            "The AI service returned an invalid response."
        ) from exc
