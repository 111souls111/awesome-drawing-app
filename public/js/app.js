const canvas = document.getElementById('drawingCanvas');
const ctx = canvas.getContext('2d');

let drawing = false;
let color = '#000';
let size = 5;
let lines = [];        // all finished strokes
let undoStack = [];    // history for undo
let currentStroke = []; // points being drawn now

// Start drawing
canvas.addEventListener('mousedown', e => {
    drawing = true;
    currentStroke = []; // start new stroke
    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
    currentStroke.push({ x: e.offsetX, y: e.offsetY, color, size });
});

// Draw while mouse moves
canvas.addEventListener('mousemove', e => {
    if (!drawing) return;
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Save point to current stroke only
    currentStroke.push({ x: e.offsetX, y: e.offsetY, color, size });
});

// Stop drawing
canvas.addEventListener('mouseup', () => {
    if (!drawing) return;
    drawing = false;

    // Add current stroke to all lines
    lines.push(...currentStroke);

    // Save state for undo
    undoStack.push([...lines]);

    ctx.beginPath();
    currentStroke = []; // reset current stroke
});

// UI Controls
document.getElementById('colorPicker').addEventListener('input', e => color = e.target.value);
document.getElementById('brushSize').addEventListener('input', e => size = e.target.value);

document.getElementById('undoBtn').addEventListener('click', () => {
    if (undoStack.length === 0) {
        lines = [];
        redraw();
        return;
    }

    // Remove last saved state
    undoStack.pop();

    // Restore lines to previous state
    lines = undoStack.length ? [...undoStack[undoStack.length - 1]] : [];
    redraw();
});

document.getElementById('clearBtn').addEventListener('click', () => {
    lines = [];
    undoStack = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});

// Save drawing
document.getElementById('saveBtn').addEventListener('click', async () => {
    const username = prompt('Enter your name:');
    const response = await fetch('/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, drawingData: lines })
    });
    const data = await response.json();
    alert('Drawing saved! ID: ' + data.id);
});

// Redraw function
function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (lines.length === 0) return;

    ctx.beginPath();
    ctx.moveTo(lines[0].x, lines[0].y);

    for (let i = 1; i < lines.length; i++) {
        const point = lines[i];
        ctx.strokeStyle = point.color;
        ctx.lineWidth = point.size;
        ctx.lineCap = 'round';
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
    }
}

// Load drawing
document.getElementById('loadBtn').addEventListener('click', async () => {
    const id = document.getElementById('loadId').value.trim();
    if (!id) return alert('Enter drawing ID');
    try {
        const response = await fetch(`/load/${id}`);
        if (!response.ok) throw new Error('Drawing not found');
        const data = await response.json();
        lines = data.data || [];
        undoStack.push([...lines]);
        redraw();
        alert(`Drawing loaded! By ${data.username}`);
    } catch (err) {
        alert(err.message);
    }
});
