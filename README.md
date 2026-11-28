# NotebookFlow — Jupyter Notebook Workflow Visualiser

View-Python is an experimental web application for visualising Python notebook code as a directed acyclic graph (DAG). It parses notebook cells, infers dependencies from variable definitions and uses, and presents the resulting workflow in an interactive graph editor.

The project also includes an experimental workflow runner that executes cells in dependency order.

> **Status: Experimental learning project.** The application is not hardened for deployment or use with untrusted notebooks. Its workflow execution endpoint runs Python code on the server.

## Features

- Upload Jupyter `.ipynb` notebooks.
- Parse code cells and infer relationships between cells using Python's AST.
- Visualise cells and inferred dependencies with Cytoscape.js.
- Add, edit, delete and connect workflow nodes in the browser.
- Run selected cells or execute a graph in topological order.
- Keep disconnected graph components in separate execution environments.
- Return per-cell or per-node execution logs.

## Architecture

| Area | Files | Responsibility |
|---|---|---|
| API and execution | `backend/main.py` | FastAPI routes, notebook uploads, graph execution and static page serving |
| Dependency analysis | `backend/parser.py` | AST-based collection of names defined and used in each cell |
| Frontend | `frontend/` | HTML, CSS and JavaScript graph editor |
| Example data | `sample_data/` | Example notebook and CSV files |
| Uploaded notebooks | `uploads/` | Runtime upload destination |
| Dependencies | `requirements.txt`, `pyproject.toml`, `uv.lock` | Python environment definitions |
| Commands | `Makefile` | Local development run and Git helper targets |

## How dependency inference works

1. The parser removes empty cells and parses each remaining code cell with Python's `ast` module.
2. It collects names defined and loaded by each cell.
3. It creates a directed edge from an earlier cell to a later cell when a name defined in the earlier cell is used by the later cell.
4. The frontend renders the nodes and edges as an editable graph.

This is a lightweight heuristic, not a complete model of Python execution. Dynamic imports, mutation, indirect dependencies, control flow, notebook magics and many other language behaviours can make inferred edges incomplete or inaccurate.

## Run locally

Use a supported Python environment, install the dependencies, and start the FastAPI development server:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
make run
```

Then open the local address printed by Uvicorn (normally `http://127.0.0.1:8000`).

The repository declares Python 3.13 or newer in `pyproject.toml`. The lockfile and requirements file should be treated as the dependency references for the environment being tested.

## API overview

| Route | Purpose |
|---|---|
| `POST /api/graph` | Infer a graph from a list of code cells |
| `POST /api/upload` | Upload an `.ipynb` file and return an inferred graph |
| `POST /api/run` | Execute a list of cells sequentially |
| `POST /api/run_graph` | Execute graph nodes in dependency order |

## Important security limitations

**Do not expose this application to the public internet or use it with untrusted notebooks.**

- The `/api/run` and `/api/run_graph` endpoints execute submitted Python code using `exec` and `eval` in the server process. This is arbitrary code execution, not a sandbox.
- The upload endpoint writes user-supplied notebook content to the server filesystem. It does not currently enforce upload size limits, generate a safe server-side filename, or provide authentication.
- The application has no authentication, authorization, per-user isolation, execution timeout, resource limits or network restrictions.
- Uploaded notebooks and code may contain secrets or personal data. Treat them as sensitive and do not upload material you are not authorised to process.
- The upload handler should validate notebook structure and safely handle malformed input and filenames before writing files.

A safer successor should run code in disposable, isolated containers or another hardened execution service with strict CPU, memory, time, filesystem and network controls. It should also add authentication, upload validation, size limits, safe filenames, cleanup policies and tests.

## Known limitations

- AST-based dependency inference is heuristic and may miss or overstate relationships.
- The topological sorter appends cyclic nodes rather than reporting a cycle as an error, so the resulting execution order may not represent a valid DAG.
- The upload route stores the original filename under `uploads/`; filename sanitisation and collision handling need improvement.
- The frontend describes edits as not yet saved; there is no persistent workspace or notebook export workflow.
- `sample_data/data_gen.ipynb` also appears under `uploads/`, so the example notebook is duplicated in the repository.
- There is no automated test suite visible in the repository tree.

## Project context

This repository explores how notebook code can be represented as a visual workflow, edited as a graph and executed according to inferred dependencies. It is retained as an experimental prototype and a useful starting point for further work on notebook tooling, dependency analysis and isolated execution.
