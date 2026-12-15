# Verblume v2 — Literary Publishing & Social Reader

![Stack](https://shields.ioTypeScript-React-3178C6?logo=typescript&logoColor=white) ![Type](https://shields.ioBackend-Python_API-3776AB) ![Build](https://shields.iobuild-passing-brightgreen)

Full-stack literary publishing platform and social reader engineered with a TypeScript frontend and asynchronous Python REST APIs.

## Key Features

- **Distraction-Free Reader** — responsive typography, chapter navigation, and personal bookshelves.
- **Social Literary Feeds** — real-time author updates, reviews, and inline reader discussions.
- **Async Python Backend** — high-concurrency REST API with structured relational data models.

## System Architecture

| Module | Responsibility |
| :--- | :--- |
| `frontend/` | TypeScript reader workspace, feeds, and shelves |
| `main.py` | Asynchronous Python API server and authentication |
| `models/` | Relational schemas for books, chapters, and comments |

## Quick Start

```bash
git clone https://github.comverblume-v2.git
cd verblume-v2
python main.py
```
