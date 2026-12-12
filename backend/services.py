import io
import os
import re
import time
import uuid
import zipfile
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta
import httpx
from jose import jwt
from passlib.context import CryptContext

SECRET_KEY = os.getenv("SECRET_KEY", "super_secret_verblume_key")
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
_giga_cache = {"token": "", "expires_at": 0.0}


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    to_encode["exp"] = datetime.utcnow() + timedelta(days=7)
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def split_plain_to_chapters(text: str) -> list[dict]:
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    ch_re = re.compile(r"^(глава|часть|пролог|эпилог|chapter|part)\b.*", re.IGNORECASE)
    chapters, cur_title, cur_paras = [], "Глава 1", []
    for ln in lines:
        if len(ln) < 80 and ch_re.match(ln):
            if cur_paras:
                html = "".join(f"<p>{p}</p>" for p in cur_paras)
                chapters.append({"title": cur_title, "content_html": html, "chars_count": sum(len(p) for p in cur_paras)})
                cur_paras = []
            cur_title = ln
        else:
            cur_paras.append(ln)
    if cur_paras:
        html = "".join(f"<p>{p}</p>" for p in cur_paras)
        chapters.append({"title": cur_title, "content_html": html, "chars_count": sum(len(p) for p in cur_paras)})
    return chapters


def parse_book_bytes(filename: str, raw_bytes: bytes) -> tuple[str, list[dict]]:
    low = filename.lower()
    title = os.path.splitext(filename)[0]
    if low.endswith((".fb2", ".fb2.zip", ".zip")):
        xml_data = raw_bytes
        if low.endswith(".zip"):
            with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
                fb2s = [n for n in zf.namelist() if n.lower().endswith(".fb2")]
                if not fb2s:
                    raise ValueError("В ZIP-архиве нет .fb2 файла")
                xml_data = zf.read(fb2s[0])
        root = ET.fromstring(xml_data)
        t_el = root.find(".//{*}book-title")
        if t_el is not None and t_el.text:
            title = t_el.text.strip()
        body = root.find(".//{*}body")
        sections = body.findall("{*}section") if body is not None else []
        chapters = []
        for idx, sec in enumerate(sections, 1):
            st = sec.find("{*}title")
            ch_t = re.sub(r"\s+", " ", "".join(st.itertext()).strip()) if st is not None else f"Глава {idx}"
            paras = [f"<p>{''.join(p.itertext()).strip()}</p>" for p in sec.findall(".//{*}p") if "".join(p.itertext()).strip()]
            if paras:
                html = "".join(paras)
                chapters.append({"title": ch_t, "content_html": html, "chars_count": len(re.sub(r"<[^>]+>", "", html))})
        return title, chapters
    if low.endswith(".docx"):
        with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
            root = ET.fromstring(zf.read("word/document.xml"))
        paras = ["".join(t.text for t in p.findall(".//{*}t") if t.text).strip() for p in root.findall(".//{*}p")]
        return title, split_plain_to_chapters("\n".join(p for p in paras if p))
    if low.endswith(".txt"):
        try:
            txt = raw_bytes.decode("utf-8")
        except UnicodeDecodeError:
            txt = raw_bytes.decode("cp1251", errors="replace")
        return title, split_plain_to_chapters(txt)
    raise ValueError("Поддерживаются только .txt, .docx, .fb2, .fb2.zip")


async def ask_gigachat(prompt: str, context: str = "") -> str:
    raw_key = os.getenv("GIGACHAT_AUTH_KEY", "").strip()
    auth_key = raw_key[6:].strip() if raw_key.lower().startswith("basic ") else raw_key
    if not auth_key:
        return "Задайте GIGACHAT_AUTH_KEY в .env для работы ИИ-ассистента."
    now = time.time()
    async with httpx.AsyncClient(verify=False, timeout=30.0) as client:
        if not _giga_cache["token"] or now >= _giga_cache["expires_at"] - 60:
            r = await client.post(
                "https://sberbank.ru",
                data={"scope": os.getenv("GIGACHAT_SCOPE", "GIGACHAT_API_PERS")},
                headers={"Authorization": f"Basic {auth_key}", "RqUID": str(uuid.uuid4())},
            )
            r.raise_for_status()
            d = r.json()
            _giga_cache["token"] = d["access_token"]
            _giga_cache["expires_at"] = d.get("expires_at", (now + 1700) * 1000) / 1000.0
        res = await client.post(
            "https://sberbank.ru",
            headers={"Authorization": f"Bearer {_giga_cache['token']}"},
            json={
                "model": os.getenv("GIGACHAT_MODEL", "GigaChat"),
                "messages": [
                    {"role": "system", "content": "Ты литературный ИИ-помощник Verblume. Пиши выразительно и по делу."},
                    {"role": "user", "content": f"{prompt}\n\nКонтекст:\n{context[-3000:]}"},
                ],
                "temperature": 0.75,
            },
        )
        res.raise_for_status()
        return res.json()["choices"][0]["message"]["content"].strip()
