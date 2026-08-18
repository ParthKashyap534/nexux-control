// src/static/js/main.js

document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize UI Components
    const topology = new TopologyGraph("d3-canvas");
    const grid = new TelemetryGrid("ag-grid-container");
    const termBox = document.getElementById("terminal-output");

    // 2. Terminal Logger Helper
    function logSys(msg, isError = false) {
        const line = document.createElement("div");
        const time = new Date().toISOString().split('T')[1].slice(0,-1);
        line.innerHTML = `<span style="color:var(--text-muted)">[${time}]</span> ${msg}`;
        if(isError) {
            line.style.color = "var(--red)";
            line.style.textShadow = "0 0 5px var(--red-glow)";
        }
        termBox.appendChild(line);
        termBox.scrollTop = termBox.scrollHeight;
        
        // Keep terminal clean
        if(termBox.childElementCount > 50) termBox.removeChild(termBox.firstChild);
    }

    logSys("Booting Nexus UI... Connecting to FastAPI WebSocket.");

    // 3. WebSocket Connection (Hardcoded to point to your FastAPI backend on port 8888)
    const wsUrl = "ws://127.0.0.1:8888/ws/stream";
    let ws = new WebSocket(wsUrl);

    ws.onopen = () => logSys("WebSocket Handshake Complete. Engine listening.");
    ws.onerror = (e) => logSys(`WebSocket Error: Cannot connect to PyTorch engine. Is python run_server.py running?`, true);
    ws.onclose = () => logSys("Connection lost. PyTorch Engine offline.", true);

    ws.onmessage = (event) => {
        const payload = JSON.parse(event.data);
        
        // Feed AG Grid
        grid.insertData(payload);

        // Feed D3 Topology and Terminal
        if(payload.is_anomaly) {
            topology.triggerAnomaly(payload.service);
            logSys(`ANOMALY DETECTED IN ${payload.service} | Loss: ${payload.loss_score} | Latency: ${payload.latency}ms`, true);
        } else {
            topology.triggerNormal(payload.service);
        }
    };
});
// --- NEW: Function to send manual attacks to the FastAPI backend ---
    window.launchAttack = function(serviceName) {
        logSys(`[COMMAND] Executing manual threat injection on ${serviceName}...`, true);
        
        fetch(`http://127.0.0.1:8888/api/attack/${serviceName}`, {
            method: 'POST'
        }).catch(err => logSys(`Failed to reach API: ${err}`, true));
    };