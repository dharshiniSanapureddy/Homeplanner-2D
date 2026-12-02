import os
import httpx
from ..schemas import OllamaBriefRequest

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5:7b")


async def check_ollama_status() -> dict:
    """Check if local Ollama daemon is reachable and which local Qwen/Llama models exist."""
    try:
        async with httpx.AsyncClient(timeout=2.0) as client:
            resp = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
            if resp.status_code == 200:
                models = [m.get("name") for m in resp.json().get("models", [])]
                return {
                    "connected": True,
                    "endpoint": OLLAMA_BASE_URL,
                    "configured_model": OLLAMA_MODEL,
                    "available_models": models,
                    "mode": "Local Ollama Active",
                }
    except Exception:
        pass

    return {
        "connected": False,
        "endpoint": OLLAMA_BASE_URL,
        "configured_model": OLLAMA_MODEL,
        "available_models": ["qwen2.5:7b", "llama3.1:8b"],
        "mode": "Offline Parametric Engine (Ollama Standby)",
    }


async def generate_architectural_brief(req: OllamaBriefRequest) -> dict:
    """Generate a design brief via local Ollama if online, else deterministic local brief."""
    prompt = (
        f"Provide a concise 3-bullet architectural planning brief for '{req.project_name}', "
        f"a {req.style} home on a {req.plot_width_ft}x{req.plot_length_ft} ft plot with "
        f"{req.bedrooms} bedrooms. Vastu enabled: {req.vastu_enabled}."
    )
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            resp = await client.post(
                f"{OLLAMA_BASE_URL}/api/generate",
                json={"model": OLLAMA_MODEL, "prompt": prompt, "stream": False},
            )
            if resp.status_code == 200:
                text = resp.json().get("response", "").strip()
                if text:
                    return {"source": f"Ollama ({OLLAMA_MODEL})", "brief": text}
    except Exception:
        pass

    vastu_line = (
        "Orient primary entrance North or East, keeping kitchen in the South-East Agni zone and Master Suite in the South-West."
        if req.vastu_enabled
        else "Prioritize solar orientation and cross-ventilation corridors across living and sleeping zones."
    )
    return {
        "source": "Local Architectural Rule Engine",
        "brief": (
            f"• Spatial Massing: On a {req.plot_width_ft}×{req.plot_length_ft} ft plot, {req.style} zoning places active social spaces along the frontage and {req.bedrooms} quiet bedrooms toward the rear setback.\n"
            f"• Daylight & Orientation: {vastu_line}\n"
            f"• Structural Efficiency: Align wet-wall plumbing stacks vertically to reduce MEP cost by ~12%."
        ),
    }
