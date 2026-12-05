# Implementation Notes

The current version presents a Python project as an interactive workflow. Directories are shown as containers and Python files as tools. The backend returns basic file metadata (line count and character count) and serves selected source files to the frontend.

## Current implementation

- FastAPI backend with workflow scanning and file-content endpoints
- Static JavaScript, HTML and CSS frontend
- Directory selection and custom project scanning
- Included `test_demo_project` fixture for local validation
- Generated logs, virtual environments and OS metadata excluded from Git

## Local API safety

- The development server binds to `127.0.0.1` by default.
- File reads are restricted to paths resolved within the selected project directory.
- Symlink entries are skipped during directory scans.
- CORS does not enable credentialed cross-origin requests.

## Run

```bash
uv sync
uv run uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Open `frontend/index.html` in a browser. The API is intended for local developer use and should not be exposed to untrusted networks.
