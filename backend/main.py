"""FastAPI backend for visualizing Python project as Alteryx workflow."""

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pathlib import Path
from typing import Dict, Any, Optional

app = FastAPI(title="Workflow Visualizer")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Default base directory
DEFAULT_BASE_DIR = Path(__file__).parent.parent / "test_demo_project"


def extract_code_info(file_path: Path) -> Dict[str, Any]:
    """Extract basic info from Python file."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        return {
            "lines": len(content.splitlines()),
            "size": len(content)
        }
    except Exception as e:
        return {
            "lines": 0,
            "size": 0,
            "error": str(e)
        }


def scan_directory(base_path: Path, current_path: Path = None) -> Dict[str, Any]:
    """Recursively scan directory and build workflow structure."""
    if current_path is None:
        current_path = base_path
    
    relative_path = current_path.relative_to(base_path)
    
    result = {
        "name": current_path.name,
        "path": str(relative_path),
        "type": "workflow" if current_path == base_path else "container",
        "tools": [],
        "containers": []
    }
    
    items = sorted(current_path.iterdir(), key=lambda x: (not x.is_dir(), x.name))
    
    for item in items:
        if item.is_symlink():
            continue
        if item.name.startswith('.') or item.name == '__pycache__':
            continue
            
        if item.is_file() and item.suffix == '.py':
            code_info = extract_code_info(item)
            tool = {
                "name": item.name,
                "path": str(item.relative_to(base_path)),
                "type": "tool",
                "code_info": code_info
            }
            result["tools"].append(tool)
        
        elif item.is_dir():
            container = scan_directory(base_path, item)
            result["containers"].append(container)
    
    return result


@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "Workflow Visualizer API", "default_base_dir": str(DEFAULT_BASE_DIR)}


@app.get("/api/workflow")
async def get_workflow(path: Optional[str] = Query(None, description="Custom directory path to visualize")):
    """Get the complete workflow structure."""
    try:
        # Use custom path if provided, otherwise use default
        if path:
            base_dir = Path(path).expanduser().resolve()
        else:
            base_dir = DEFAULT_BASE_DIR
        
        if not base_dir.exists():
            return JSONResponse(
                status_code=404,
                content={"error": f"Directory not found: {base_dir}"}
            )
        
        if not base_dir.is_dir():
            return JSONResponse(
                status_code=400,
                content={"error": f"Path is not a directory: {base_dir}"}
            )
        
        workflow = scan_directory(base_dir)
        workflow["base_path"] = str(base_dir)
        return workflow
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )


@app.get("/api/file/{file_path:path}")
async def get_file_content(file_path: str, base_path: Optional[str] = Query(None)):
    """Get the content of a specific file."""
    try:
        # Use custom base path if provided
        if base_path:
            base_dir = Path(base_path).expanduser().resolve()
        else:
            base_dir = DEFAULT_BASE_DIR
        
        base_dir = base_dir.resolve()
        requested_path = Path(file_path)
        if requested_path.is_absolute():
            return JSONResponse(
                status_code=400,
                content={"error": "File path must be relative to the selected project directory"}
            )

        full_path = (base_dir / requested_path).resolve()
        try:
            full_path.relative_to(base_dir)
        except ValueError:
            return JSONResponse(
                status_code=403,
                content={"error": "Access outside the selected project directory is not allowed"}
            )

        if not full_path.exists() or not full_path.is_file():
            return JSONResponse(
                status_code=404,
                content={"error": "File not found"}
            )
        
        with open(full_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        return {
            "path": file_path,
            "content": content,
            "code_info": extract_code_info(full_path)
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
