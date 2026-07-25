const tabs = {
    dashboard: `
        <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-bold">Agenda de Tareas</h2>
            <button onclick="openTaskModal()" class="bg-blue-600 text-white px-3 py-1 rounded">+</button>
        </div>
        <div id="tasks" class="space-y-3"></div>
    `,
    calc: `
        <h2 class="text-2xl font-bold mb-6 text-gray-900">Calculadora de Notas</h2>
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Calificación Actual</label>
                <input id="current-grade" type="number" step="0.1" placeholder="Ej: 7.5" class="w-full border border-gray-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nota Meta</label>
                <input id="target-grade" type="number" step="0.1" placeholder="Ej: 8.0" class="w-full border border-gray-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Peso del Final (%)</label>
                <input id="final-weight" type="number" placeholder="Ej: 40" class="w-full border border-gray-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <button onclick="calculateGrade()" class="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition">Calcular Nota Necesaria</button>
            <div id="calc-result" class="mt-4 p-4 rounded-xl bg-gray-50 text-center hidden"></div>
        </div>
    `,
    flashcards: `<h2 class="text-2xl font-bold">Fichas</h2><p class="text-gray-500">Próximamente módulos de estudio activo.</p>`,
    pomodoro: `
        <h2 class="text-2xl font-bold mb-6 text-gray-900">Enfoque Pomodoro</h2>
        <div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center space-y-6">
            <div id="timer" class="text-6xl font-bold text-indigo-600">25:00</div>
            <div class="flex gap-3 justify-center">
                <button onclick="startPomodoro()" class="bg-indigo-600 text-white px-6 py-2 rounded-xl font-semibold">Iniciar</button>
                <button onclick="resetPomodoro()" class="bg-gray-200 text-gray-700 px-6 py-2 rounded-xl font-semibold">Reiniciar</button>
            </div>
        </div>
    `,
    schedules: `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-gray-900">Mi Horario</h2>
            <button onclick="openScheduleModal()" class="bg-indigo-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-indigo-700 transition">+</button>
        </div>
        
        <div class="bg-indigo-50 border-2 border-indigo-200 border-dashed rounded-2xl p-6 mb-6 text-center">
            <p class="text-indigo-800 font-semibold mb-2">¿Sincronizar automáticamente?</p>
            <p class="text-indigo-600 text-sm mb-4">Sube tu archivo CSV exportado.</p>
            <button onclick="document.getElementById('file-input').click()" class="bg-indigo-600 text-white px-6 py-2 rounded-xl font-semibold hover:bg-indigo-700 transition">Sincronizar CSV</button>
            <input type="file" id="file-input" class="hidden" accept=".csv" onchange="importCSV(event)">
        </div>

        <div id="schedule-list" class="space-y-4"></div>
    `
};

function showTab(id) { 
    document.getElementById('content').innerHTML = tabs[id]; 
    // Reset active style in bottom nav
    const buttons = document.querySelectorAll('nav button');
    buttons.forEach(btn => btn.classList.replace('text-indigo-600', 'text-gray-500'));
    
    if(id === 'dashboard') loadTasks();
    if(id === 'schedules') loadSchedules();
}

function toggleModal(show) { document.getElementById('modal').classList.toggle('hidden', !show); }

// --- Tasks Logic ---
async function loadTasks() {
    try {
        const res = await fetch('/api/tasks');
        const tasks = await res.json();
        document.getElementById('tasks').innerHTML = tasks.map(t => `
            <div class="bg-white p-4 rounded shadow flex justify-between items-center border-l-4 border-indigo-500">
                <div>
                    <p class="font-bold">${t.title}</p>
                    <p class="text-sm text-gray-500">${t.due_date}</p>
                </div>
            </div>
        `).join('');
    } catch (err) { console.error(err); }
}

function openTaskModal() {
    document.getElementById('modal-title').innerText = "Nueva Tarea";
    document.getElementById('modal-content').innerHTML = `
        <input id="task-title" type="text" placeholder="Título" class="w-full border p-3 rounded-xl">
        <input id="task-date" type="date" class="w-full border p-3 rounded-xl">
    `;
    document.getElementById('modal-save-btn').onclick = addTask;
    toggleModal(true);
}

async function addTask() {
    const data = { title: document.getElementById('task-title').value, due_date: document.getElementById('task-date').value, subject_id: 1 };
    
    console.log('Enviando tarea:', data);

    try {
        const response = await fetch('/api/tasks', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify(data) 
        });

        if (!response.ok) {
            throw new Error(`Error en la respuesta del servidor: ${response.status}`);
        }

        const result = await response.json();
        console.log('Respuesta del servidor:', result);
        
        toggleModal(false);
        loadTasks();
    } catch (error) {
        console.error('Error al guardar la tarea:', error);
        alert('Hubo un error al guardar la tarea. Revisa la consola.');
    }
}

// --- Schedules Logic ---
async function loadSchedules() {
    const res = await fetch('/api/schedules');
    const schedules = await res.json();
    const list = document.getElementById('schedule-list');
    
    if (schedules.length === 0) {
        list.innerHTML = `
            <div class="bg-indigo-50 border-2 border-indigo-200 border-dashed rounded-2xl p-6 mb-6 text-center">
                <p class="text-indigo-800 font-semibold mb-2">¡Tu horario está vacío!</p>
                <p class="text-indigo-600 text-sm mb-4">Sube una captura de pantalla y extraeremos tus clases automáticamente.</p>
                <input type="file" id="file-input" class="hidden" accept="image/*" onchange="processOCR(event)">
                <button onclick="document.getElementById('file-input').click()" class="bg-indigo-600 text-white px-6 py-2 rounded-xl font-semibold hover:bg-indigo-700 transition">Subir Captura</button>
                <div id="ocr-status" class="mt-4 text-sm text-gray-600"></div>
            </div>
        `;
    } else {
        list.innerHTML = `
            <div class="flex justify-between items-center mb-4">
                <h3 class="font-bold text-gray-700">Tus clases</h3>
                <button onclick="clearSchedules()" class="text-xs text-red-500 hover:underline">Limpiar y reimportar</button>
            </div>
            ${schedules.map(s => `
                <div class="bg-white p-4 rounded-xl shadow border-l-4 border-indigo-500">
                    <p class="font-bold text-lg">${s.day_of_week}</p>
                    <p class="text-indigo-600 font-semibold">${s.start_time} - ${s.end_time}</p>
                    <p class="text-gray-700">${s.professor} | ${s.classroom}</p>
                </div>
            `).join('')}
        `;
    }
}

async function processOCR(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const statusDiv = document.getElementById('ocr-status');
    statusDiv.innerText = "Procesando imagen (OCR)... esto puede tardar un poco.";
    
    try {
        const { data: { text } } = await Tesseract.recognize(file, 'spa');
        console.log('Texto extraído:', text);
        statusDiv.innerText = "¡Texto extraído! (Implementando lógica de parseo...)";
        // Aquí iría la lógica de parseo para convertir el texto a objetos JSON
    } catch (err) {
        console.error(err);
        statusDiv.innerText = "Error procesando la imagen.";
    }
}

function clearSchedules() {
    // Implementar lógica para borrar todos los horarios o recargar
    loadSchedules();
}


// --- Pomodoro Logic ---
let timerInterval;
let pTimeLeft = 1500;
function startPomodoro() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
        pTimeLeft--;
        const min = Math.floor(pTimeLeft/60).toString().padStart(2, '0');
        const sec = (pTimeLeft%60).toString().padStart(2, '0');
        document.getElementById('timer').innerText = `${min}:${sec}`;
        if (pTimeLeft <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            alert("¡Tiempo de enfoque terminado!");
        }
    }, 1000);
}
function resetPomodoro() {
    clearInterval(timerInterval);
    timerInterval = null;
    pTimeLeft = 1500;
    document.getElementById('timer').innerText = "25:00";
}

function calculateGrade() {
    const current = parseFloat(document.getElementById('current-grade').value);
    const target = parseFloat(document.getElementById('target-grade').value);
    const weight = parseFloat(document.getElementById('final-weight').value) / 100;
    if (isNaN(current) || isNaN(target) || isNaN(weight)) { alert('Completa los campos.'); return; }
    const needed = (target - (current * (1 - weight))) / weight;
    const resDiv = document.getElementById('calc-result');
    resDiv.classList.remove('hidden');
    resDiv.innerHTML = needed > 10 ? `Necesitas un <b>${needed.toFixed(1)}</b>.` : `Necesitas un <b>${needed.toFixed(1)}</b>.`;
}

showTab('dashboard');
