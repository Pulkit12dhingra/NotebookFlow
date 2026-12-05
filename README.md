# Workflow Visualizer

A local-first visual explorer for Python project structures. It renders a directory as an interactive workflow: folders become containers and Python files become tools that can be opened in a code sidebar.

## Features

- Interactive pan-and-zoom workspace with an Alteryx-inspired layout
- Recursive directory scanning and folder/container hierarchy
- Python file details including line count and file size
- Select a project directory from the browser UI
- FastAPI backend and static HTML/CSS/JavaScript frontend
- Included demo project for trying the visualizer

## Requirements

- Python 3.13+
- `uv` (recommended) or another Python environment manager

## Run locally

```bash
uv sync
uv run uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Open `frontend/index.html` in your browser. Alternatively, use `./start.sh` after creating the local `.venv` with `uv venv` and installing dependencies.

The API listens on loopback only by default because it can inspect local project files. Do not expose it to an untrusted network.

## API

- `GET /` — API information and default demo directory
- `GET /api/workflow?path=/absolute/project/path` — scan a project directory
- `GET /api/file/{relative_file_path}?base_path=/absolute/project/path` — read a Python file within the selected project

File reads are constrained to the selected project directory; symlinks are skipped during scans.

## Project layout

```text
workflow-visualizer/
├── backend/             # FastAPI endpoints and directory scanner
├── frontend/            # Static interactive workflow UI
├── test_demo_project/   # Small example project to visualize
├── pyproject.toml
├── uv.lock
└── start.sh
```

## Scope

This is a local developer utility, not a hosted multi-user service. The backend reads files from directories selected by the local user. Keep it bound to localhost and review any directory before opening it in the visualizer.
