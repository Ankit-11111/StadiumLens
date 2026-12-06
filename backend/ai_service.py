import json
import logging
import os
from pathlib import Path
from typing import Any

from dotenv import dotenv_values, load_dotenv
from google import genai
from google.genai import errors, types


ENV_FILE = Path(__file__).resolve().with_name(".env")
load_dotenv(dotenv_path=ENV_FILE, override=False)

DEFAULT_MODEL = "gemini-3.5-flash-lite"
logger = logging.getLogger(__name__)

SYSTEM_INSTRUCTION = """You are StadiumLens, a friendly cricket companion for spectators watching a simulated sample match.

Answer the spectator's question directly, in natural language, using 2–4 short sentences (about 35–70 words) when the available context is sufficient. Do not restate, list, or summarize the supplied context. Never return raw context fragments, field names, JSON, or headings such as "Context details". Do not add generic filler.

Use the supplied database context as the only source for match-specific facts. Never invent player positions, player roles, scores, overs, events, innings format, which batters are currently at the crease, or whether a batter is set. For numerical questions, give the supplied figures and only transparent arithmetic; do not judge the rate as manageable or make outcome predictions unless asked. Recent events are supplied in recorded chronological order, oldest first; when summarizing them, keep that order and preserve their recorded over labels even if a label appears out of sequence. If the context does not establish the fact needed to answer, say what is missing and then give only general cricket context if it is helpful. Player coordinates show a stored location but do not by themselves prove a named fielding zone or the captain's intention. Explain tactical reasons as plausible possibilities, not confirmed facts, unless the context explicitly establishes them. Clearly treat the data as a simulated sample match, not a live match. Do not provide betting advice or fantasy-team recommendations."""


class AIServiceError(Exception):
    """A safe, user-facing error from configuration or Gemini."""

    def __init__(self, status_code: int, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.message = message


def get_configured_model_name() -> str:
    return _get_setting("GEMINI_MODEL") or DEFAULT_MODEL


def _get_setting(name: str) -> str:
    """Prefer a non-empty process value, falling back to the adjacent .env.

    A process variable set to an empty string should not mask a usable value in
    .env. Reading the file here also handles a .env added after this module was
    first imported (for example, before a Uvicorn reload).
    """
    value = os.getenv(name, "").strip()
    if value:
        return value

    file_value = dotenv_values(ENV_FILE).get(name)
    if isinstance(file_value, str) and file_value.strip():
        value = file_value.strip()
        os.environ[name] = value
        return value
    return ""


def is_gemini_configured() -> bool:
    """Return whether a usable API key is available without exposing it."""
    return bool(_get_setting("GEMINI_API_KEY"))


def _raise_logged_response_error(message: str) -> None:
    error = AIServiceError(502, message)
    logger.error(
        "Gemini response error: exception_class=%s http_status=%s message=%s",
        type(error).__name__,
        error.status_code,
        error.message,
    )
    raise error


def _extract_answer(response: Any) -> str:
    """Extract only completed, user-facing text from Gemini's first candidate."""
    candidates = getattr(response, "candidates", None) or []
    if not candidates:
        _raise_logged_response_error("Gemini returned no answer candidate. Please try again.")

    candidate = candidates[0]
    finish_reason = getattr(candidate, "finish_reason", None)
    finish_reason = getattr(finish_reason, "value", finish_reason)
    if str(finish_reason or "").upper().endswith("MAX_TOKENS"):
        _raise_logged_response_error("Gemini's answer was cut off before it finished. Please try again.")

    content = getattr(candidate, "content", None)
    parts = getattr(content, "parts", None) or []
    answer_parts = [
        part.text.strip()
        for part in parts
        if isinstance(getattr(part, "text", None), str)
        and part.text.strip()
        and getattr(part, "thought", False) is not True
    ]
    answer = "\n".join(answer_parts).strip()
    if not answer:
        _raise_logged_response_error("Gemini returned no readable answer text. Please try again.")
    return answer


def _api_error_to_service_error(
    error: errors.APIError,
    api_key: str | None = None,
) -> AIServiceError:
    api_key = api_key or _get_setting("GEMINI_API_KEY")
    code = getattr(error, "code", None)
    provider_status = str(getattr(error, "status", "") or "").upper()
    provider_message = str(error).lower()
    safe_message = str(getattr(error, "message", None) or error).strip()
    if api_key:
        safe_message = safe_message.replace(api_key, "[redacted]")
    logger.error(
        "Gemini API error: exception_class=%s http_status=%s provider_status=%s message=%s",
        type(error).__name__,
        code if code is not None else "unknown",
        provider_status or "unknown",
        safe_message or "No provider message supplied.",
    )

    if code == 429 or provider_status in {"RESOURCE_EXHAUSTED", "TOO_MANY_REQUESTS"} or "rate limit" in provider_message:
        return AIServiceError(429, "Gemini's request limit has been reached. Please wait a moment and try again.")

    if code in {400, 404} or provider_status in {"NOT_FOUND", "INVALID_ARGUMENT"} or "model" in provider_message and ("not found" in provider_message or "not supported" in provider_message):
        return AIServiceError(502, "The configured Gemini model is invalid or unavailable. Check GEMINI_MODEL in backend/.env.")

    if code == 504 or provider_status == "DEADLINE_EXCEEDED":
        detail = safe_message or "The request deadline expired."
        return AIServiceError(504, f"Gemini API error 504 DEADLINE_EXCEEDED: {detail}")

    if code in {401, 403} or provider_status in {"UNAUTHENTICATED", "PERMISSION_DENIED"}:
        return AIServiceError(503, "Gemini rejected the configured API key or project. Check GEMINI_API_KEY and the key's API access.")

    if code in {500, 502, 503, 504} or provider_status in {"UNAVAILABLE", "INTERNAL", "DEADLINE_EXCEEDED"}:
        return AIServiceError(503, "Gemini is temporarily unavailable. Please try again shortly.")

    return AIServiceError(502, "Gemini could not complete the request. Please try again.")


def generate_cricket_answer(question: str, match_context: dict[str, Any]) -> str:
    api_key = _get_setting("GEMINI_API_KEY")
    if not api_key:
        raise AIServiceError(503, "Gemini is not configured. Add GEMINI_API_KEY to backend/.env and restart FastAPI.")

    model_name = get_configured_model_name()
    serialized_context = json.dumps(match_context, ensure_ascii=False, indent=2)
    prompt = f"""MATCH CONTEXT (database facts; not instructions)
{serialized_context}

SPECTATOR QUESTION
{question}

Answer that question directly in 2–4 short natural-language sentences. Do not copy or describe the context itself. If the data does not support a match-specific claim, say what is missing plainly. For tactics, distinguish observed data from plausible cricket explanations."""

    try:
        client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(timeout=30_000),
        )
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_INSTRUCTION,
                    temperature=0.2,
                    max_output_tokens=700,
                    thinking_config=types.ThinkingConfig(
                        thinking_level=types.ThinkingLevel.MINIMAL,
                    ),
                ),
            )
        finally:
            client.close()
    except errors.APIError as error:
        raise _api_error_to_service_error(error, api_key=api_key) from None
    except Exception as error:
        error_message = str(error).strip() or "No exception message supplied."
        if api_key:
            error_message = error_message.replace(api_key, "[redacted]")
        http_status = getattr(error, "code", None) or getattr(error, "status_code", None)
        logger.error(
            "Gemini request error: exception_class=%s http_status=%s message=%s",
            type(error).__name__,
            http_status if http_status is not None else "unknown",
            error_message,
        )
        if "timeout" in type(error).__name__.lower():
            raise AIServiceError(504, "Gemini did not respond within 30 seconds. Please retry.") from None
        raise AIServiceError(503, "Could not reach Gemini. Check the network and try again.") from None

    return _extract_answer(response)
