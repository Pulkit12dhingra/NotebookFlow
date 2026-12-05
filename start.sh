#!/bin/bash

# Start the Workflow Visualizer

echo "🚀 Starting Workflow Visualizer..."
echo ""

# Check if virtual environment is activated
if [[ "$VIRTUAL_ENV" == "" ]]; then
    echo "⚠️  Virtual environment not activated. Activating..."
    if [ -d ".venv" ]; then
        source .venv/bin/activate
    else
        echo "❌ No .venv found. Please create a virtual environment first."
        exit 1
    fi
fi

# Start the backend server
echo "📡 Starting FastAPI backend on http://localhost:8000..."
uvicorn backend.main:app --reload &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Open the frontend in default browser
echo "🌐 Opening frontend in browser..."
if command -v open &> /dev/null; then
    # macOS
    open "frontend/index.html"
elif command -v xdg-open &> /dev/null; then
    # Linux
    xdg-open "frontend/index.html"
else
    echo "📂 Please open frontend/index.html in your browser"
fi

echo ""
echo "✅ Workflow Visualizer is running!"
echo "   Backend: http://localhost:8000"
echo "   Frontend: frontend/index.html"
echo ""
echo "Press Ctrl+C to stop the server"

# Wait for Ctrl+C
trap "echo ''; echo '🛑 Stopping server...'; kill $BACKEND_PID; exit 0" INT
wait $BACKEND_PID
