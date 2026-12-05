const API_BASE = 'http://localhost:8000';
let workflowData = null;
let currentBasePath = null;

// Pan and Zoom variables
let scale = 1;
let translateX = 0;
let translateY = 0;
let isPanning = false;
let startX = 0;
let startY = 0;

// Fetch and render workflow
async function loadWorkflow(customPath = null) {
    try {
        let url = `${API_BASE}/api/workflow`;
        if (customPath) {
            url += `?path=${encodeURIComponent(customPath)}`;
        }
        
        const response = await fetch(url);
        workflowData = await response.json();
        
        if (workflowData.error) {
            document.getElementById('workflow-canvas').innerHTML = 
                `<div class="error">${workflowData.error}</div>`;
            return;
        }
        
        currentBasePath = workflowData.base_path;
        renderWorkflow(workflowData);
    } catch (error) {
        console.error('Error loading workflow:', error);
        document.getElementById('workflow-canvas').innerHTML = 
            '<div class="error">Failed to load workflow. Make sure the backend is running.</div>';
    }
}

// Open directory picker
function openDirectoryPicker() {
    const picker = document.getElementById('directory-picker');
    picker.click();
}

// Handle directory selection
function handleDirectorySelect(event) {
    const files = event.target.files;
    if (files.length > 0) {
        // Get the directory path from the first file
        const firstFile = files[0];
        const pathParts = firstFile.webkitRelativePath.split('/');
        
        // Get the full path by removing the relative part
        // Note: Web API doesn't give us full filesystem path for security reasons
        // So we'll use a prompt as fallback
        const dirName = pathParts[0];
        
        const fullPath = prompt(
            `Please enter the full path to the directory "${dirName}":`,
            ''
        );
        
        if (fullPath) {
            loadWorkflow(fullPath);
            document.getElementById('current-path').textContent = fullPath;
        }
    }
}

// Render the workflow structure
function renderWorkflow(data) {
    const canvas = document.getElementById('workflow-canvas');
    canvas.innerHTML = '';

    const workflowDiv = document.createElement('div');
    workflowDiv.className = 'workflow';
    
    // Workflow header
    const header = document.createElement('div');
    header.className = 'workflow-header';
    header.innerHTML = `
        <h2>📁 ${data.name}</h2>
        <span class="badge">Workflow</span>
    `;
    workflowDiv.appendChild(header);

    // Render tools in root
    if (data.tools && data.tools.length > 0) {
        const toolsContainer = document.createElement('div');
        toolsContainer.className = 'tools-container';
        data.tools.forEach(tool => {
            toolsContainer.appendChild(createToolElement(tool));
        });
        workflowDiv.appendChild(toolsContainer);
    }

    // Render containers (subdirectories)
    if (data.containers && data.containers.length > 0) {
        data.containers.forEach(container => {
            workflowDiv.appendChild(createContainerElement(container));
        });
    }

    canvas.appendChild(workflowDiv);
}

// Create a container element (subdirectory)
function createContainerElement(container) {
    const containerDiv = document.createElement('div');
    containerDiv.className = 'container';
    
    const header = document.createElement('div');
    header.className = 'container-header';
    header.innerHTML = `
        <h3>📦 ${container.name}</h3>
        <span class="badge">Container</span>
    `;
    containerDiv.appendChild(header);

    if (container.tools && container.tools.length > 0) {
        const toolsContainer = document.createElement('div');
        toolsContainer.className = 'tools-container';
        container.tools.forEach(tool => {
            toolsContainer.appendChild(createToolElement(tool));
        });
        containerDiv.appendChild(toolsContainer);
    }

    // Recursively render nested containers
    if (container.containers && container.containers.length > 0) {
        container.containers.forEach(subContainer => {
            containerDiv.appendChild(createContainerElement(subContainer));
        });
    }

    return containerDiv;
}

// Create a tool element (Python file)
function createToolElement(tool) {
    const toolDiv = document.createElement('div');
    toolDiv.className = 'tool';
    toolDiv.onclick = () => showToolDetails(tool);

    const icon = getToolIcon(tool);
    const stats = tool.code_info || {};
    
    toolDiv.innerHTML = `
        <div class="tool-icon">${icon}</div>
        <div class="tool-name">${tool.name}</div>
        <div class="tool-stats">
            ${stats.lines ? `<span>📏 ${stats.lines} lines</span>` : ''}
        </div>
    `;

    return toolDiv;
}

// Get icon based on file type/content
function getToolIcon(tool) {
    const name = tool.name.toLowerCase();
    
    if (name.includes('main')) return '🚀';
    if (name.includes('config')) return '⚙️';
    if (name.includes('utils')) return '🔧';
    if (name.includes('loader')) return '📥';
    if (name.includes('processor')) return '⚡';
    if (name.includes('model') || name.includes('classifier')) return '🤖';
    if (name.includes('base')) return '🏗️';
    if (name === '__init__.py') return '📦';
    
    return '📄';
}

// Show tool details in sidebar
async function showToolDetails(tool) {
    const sidebar = document.getElementById('sidebar');
    const content = document.getElementById('sidebar-content');
    
    sidebar.classList.add('active');
    
    content.innerHTML = '<div class="loading">Loading...</div>';
    
    try {
        let url = `${API_BASE}/api/file/${tool.path}`;
        if (currentBasePath) {
            url += `?base_path=${encodeURIComponent(currentBasePath)}`;
        }
        
        const response = await fetch(url);
        const data = await response.json();
        
        const info = data.code_info || {};
        
        let html = `
            <h3>${getToolIcon(tool)} ${tool.name}</h3>
            <p class="tool-path">${tool.path}</p>
            ${info.lines ? `<p class="tool-info">📏 ${info.lines} lines</p>` : ''}
            <hr>
            <div class="section">
                <h4>📄 Python Code</h4>
                <pre><code>${escapeHtml(data.content)}</code></pre>
            </div>
        `;

        content.innerHTML = html;
        
    } catch (error) {
        content.innerHTML = '<div class="error">Failed to load tool details</div>';
        console.error('Error loading tool details:', error);
    }
}

// Close sidebar
function closeSidebar() {
    document.getElementById('sidebar').classList.remove('active');
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Pan and Zoom functionality
function initPanZoom() {
    const container = document.getElementById('canvas-container');
    const canvas = document.getElementById('workflow-canvas');
    
    // Mouse wheel zoom
    container.addEventListener('wheel', (e) => {
        e.preventDefault();
        
        const delta = e.deltaY > 0 ? 0.9 : 1.1;
        const newScale = Math.min(Math.max(0.1, scale * delta), 3);
        
        // Zoom towards mouse cursor
        const rect = container.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const scaleChange = newScale / scale;
        translateX = mouseX - (mouseX - translateX) * scaleChange;
        translateY = mouseY - (mouseY - translateY) * scaleChange;
        
        scale = newScale;
        updateTransform();
    });
    
    // Mouse pan
    container.addEventListener('mousedown', (e) => {
        // Only pan with middle mouse or space + left click
        if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
            e.preventDefault();
            isPanning = true;
            startX = e.clientX - translateX;
            startY = e.clientY - translateY;
            container.style.cursor = 'grabbing';
        }
    });
    
    container.addEventListener('mousemove', (e) => {
        if (isPanning) {
            translateX = e.clientX - startX;
            translateY = e.clientY - startY;
            updateTransform();
        }
    });
    
    container.addEventListener('mouseup', () => {
        isPanning = false;
        container.style.cursor = 'default';
    });
    
    container.addEventListener('mouseleave', () => {
        isPanning = false;
        container.style.cursor = 'default';
    });
}

function updateTransform() {
    const canvas = document.getElementById('workflow-canvas');
    canvas.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
    
    const zoomLevel = document.getElementById('zoom-level');
    zoomLevel.textContent = `${Math.round(scale * 100)}%`;
}

function zoomIn() {
    scale = Math.min(scale * 1.2, 3);
    updateTransform();
}

function zoomOut() {
    scale = Math.max(scale * 0.8, 0.1);
    updateTransform();
}

function resetView() {
    scale = 1;
    translateX = 0;
    translateY = 0;
    updateTransform();
}

// Load workflow on page load
document.addEventListener('DOMContentLoaded', () => {
    loadWorkflow();
    initPanZoom();
});
