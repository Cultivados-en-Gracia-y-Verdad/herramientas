"""Read the OpenAI key on demand without exporting it or running shell code."""
from getpass import getpass
import os
from pathlib import Path
import re
import sys

LOCAL = Path.home() / "Library" / "Application Support" / "MACULA" / ".env"
PROJECT = Path(__file__).resolve().with_name(".env")


def read_key(path):
    try:
        contents = path.read_bytes().decode("utf-8-sig")
    except FileNotFoundError:
        return ""
    except UnicodeError:
        raise ValueError("Save the OpenAI .env as plain UTF-8 text.") from None
    matches = []
    for line in contents.splitlines():
        match = re.fullmatch(r"\s*(?:export\s+)?OPENAI_API_KEY\s*=\s*(.*?)\s*", line)
        if match:
            value = match.group(1).partition("#")[0].strip()
            if len(value) >= 2 and value[0] in ("'", '"') and value[-1] == value[0]:
                value = value[1:-1]
            matches.append(value)
    if len(matches) > 1:
        raise ValueError(f"Keep only one OPENAI_API_KEY entry in {path}.")
    return matches[0] if matches else ""


def api_key():
    key = os.getenv("OPENAI_API_KEY") or read_key(LOCAL) or read_key(PROJECT)
    if not key:
        if not sys.stdin.isatty():
            raise ValueError("Set OPENAI_API_KEY in .env before running verification.")
        key = getpass("OpenAI API key (hidden, for this run only) ")
    if not re.fullmatch(r"[a-zA-Z0-9_-]+", key):
        raise ValueError("Invalid OpenAI API key format. Check your OPENAI_API_KEY entry.")
    return key
