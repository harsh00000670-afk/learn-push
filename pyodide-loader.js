// =============================================================
// 🚀 PYLAB IDE ENGINE - ULTIMATE EDITION (v1.0)
// =============================================================

const app = {
    // --- STATE VARIABLES ---
    pyodide: null,
    isReady: false,
    editor: null,
    runCount: 0,           // 💰 Ad Counter
    fontSizes: [14, 16, 18, 20, 12], // Font options
    currentFontIdx: 0,
    
    // --- 1. INITIALIZATION ---
    init: async function() {
        // A. Setup CodeMirror (Mobile Paste Fix Applied 🛠️)
        this.editor = CodeMirror.fromTextArea(document.getElementById("code-input"), {
            mode: "python",
            theme: "dracula",
            lineNumbers: true,
            indentUnit: 4,
            matchBrackets: true,
            autoCloseBrackets: true, // 🤖 Auto () {}
            styleActiveLine: true,
              // 📱 Fix for Gboard/Mobile pasting
            extraKeys: {"Ctrl-Space": "autocomplete"}
        });

        // Default Code
        const defaultCode = "# Welcome to PyLab 🧪\n# Run code without internet!\n\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nx = np.linspace(0, 10, 100)\ny = np.sin(x)\n\nplt.plot(x, y)\nplt.title('Hello PyLab Graph')\nplt.show()\n";
        this.editor.setValue(defaultCode);

        // B. Start Pyodide Engine
        this.log(">> System: Initializing PyLab Engine...", 'sys');
        
        try {
            if (!window.loadPyodide) {
                this.log(">> Network: Downloading Core Engine...", 'sys');
                await this.loadScript("https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js");
            }

            this.log(">> Engine: Booting Python 3.11...", 'sys');
            this.pyodide = await loadPyodide({
                stdout: (text) => this.log(text),
                stderr: (text) => this.log(text, 'error')
            });

            // C. Load Heavyweights & Micropip
            this.log(">> Modules: Loading NumPy, Pandas, Matplotlib...", 'sys');
            await this.pyodide.loadPackage(["numpy", "matplotlib", "pandas", "micropip"]);

            // D. Setup Plotting Logic (plt.show -> JS)
            await this.pyodide.runPythonAsync(`
                import matplotlib.pyplot as plt
                import io, base64, js
                
                def custom_show():
                    buf = io.BytesIO()
                    plt.savefig(buf, format='png', bbox_inches='tight', dpi=100)
                    buf.seek(0)
                    img_str = 'data:image/png;base64,' + base64.b64encode(buf.read()).decode('UTF-8')
                    js.app.displayGraph(img_str)
                    plt.clf()
                
                plt.show = custom_show
            `);

            // E. Setup Input Patch (Prompt)
            await this.pyodide.runPythonAsync(`
                import js, builtins
                def input(p=""):
                    val = js.prompt(p if p else "Input required")
                    return val if val is not None else ""
                builtins.input = input
            `);

            this.isReady = true;
            document.getElementById('status').innerText = "Ready";
            document.getElementById('status').className = "status-pill ready";
            this.log(">> System: Ready to Code! 🚀", 'sys');

        } catch (err) {
            this.log("CRITICAL ERROR: " + err.message, 'error');
            document.getElementById('status').innerText = "Error";
        }
    },

    // --- 2. RUN LOGIC (With Ads & Loader) ---
    run: async function() {
        if (!this.isReady) { alert("Engine starting... Please wait!"); return; }

        // 💰 AD STRATEGY: 1 in 5 runs
        this.runCount++;
        if (this.runCount % 5 === 0) {
            this.showAd();
            return; // Stop execution for Ad
        }

        await this.executeCode();
    },

    // Actual Code Execution function
    executeCode: async function() {
        const code = this.editor.getValue();
        
        // UI Updates
        document.getElementById('status').innerText = "Running...";
        document.getElementById('status').className = "status-pill busy";
        document.getElementById('loader-overlay').style.display = 'flex'; // Show Pac-Man ᗧ•••
        
        // 🧹 Clear Console before run
        document.getElementById('console-output').innerHTML = "";
        this.switchTab('output');
        
        // Delay slightly to let UI update
        await new Promise(r => setTimeout(r, 50));

        try {
            await this.pyodide.runPythonAsync("plt.clf()"); // Clear old plots
            let result = await this.pyodide.runPythonAsync(code);
            if (result !== undefined) this.log(result);
        } catch (err) {
            this.log(err, 'error');
        } finally {
            // Cleanup
            document.getElementById('status').innerText = "Ready";
            document.getElementById('status').className = "status-pill ready";
            document.getElementById('loader-overlay').style.display = 'none'; // Hide Pac-Man
        }
    },

    // --- 3. GRAPH & UI FEATURES ---
    
    displayGraph: function(imgSrc) {
        const img = document.getElementById('plot-img');
        const emptyMsg = document.getElementById('empty-msg');
        const dlBtn = document.getElementById('dl-graph-btn');
        
        img.src = imgSrc;
        img.style.display = 'block';
        if(emptyMsg) emptyMsg.style.display = 'none';
        if(dlBtn) dlBtn.style.display = 'flex'; // Show download button
        
        this.switchTab('graph'); 
    },

    downloadGraph: function() {
        const img = document.getElementById('plot-img');
        if (!img.src || img.src.includes('#')) return;
        
        // Simple name prompt
        let name = prompt("Name your graph file:", "my_plot");
        if (!name) return;
        
        const link = document.createElement('a');
        link.download = name + ".png";
        link.href = img.src;
        link.click();
    },

    triggerSearch: function() {
        this.switchTab('code');
        this.editor.execCommand('find'); // Requires search.js addon
    },

    toggleFontSize: function() {
        this.currentFontIdx = (this.currentFontIdx + 1) % this.fontSizes.length;
        const newSize = this.fontSizes[this.currentFontIdx];
        
        document.querySelector('.CodeMirror').style.fontSize = newSize + 'px';
        this.editor.refresh();
        this.log(`>> UI: Font size set to ${newSize}px`, 'sys');
    },

    installPkg: async function() {
        let pkg = prompt("Enter library name (e.g., scipy, beautifulsoup4):");
        if (!pkg) return;

        this.log(`>> Installer: Downloading ${pkg}...`, 'sys');
        this.switchTab('output');
        
        try {
            await this.pyodide.loadPackage("micropip");
            await this.pyodide.runPythonAsync(`
                import micropip
                await micropip.install('${pkg}')
            `);
            this.log(`>> Success: ${pkg} installed! ✅`, 'sys');
        } catch (e) {
            this.log(`>> Error: Could not install ${pkg}.`, 'error');
        }
    },

    // --- 4. TAB MANAGEMENT (With Glitch Fix) ---
    switchTab: function(name) {
        // Hide all
        document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        
        // Show target
        document.getElementById(name === 'code' ? 'code-content' : (name === 'graph' ? 'graph-content' : 'output-content')).classList.add('active');
        document.getElementById('tab-' + name).classList.add('active');

        // 🔥 FIX: Invisible Code Glitch
        if(name === 'code' && this.editor) {
            setTimeout(() => this.editor.refresh(), 10);
        }
    },

    // --- 5. MODAL SYSTEM (Save & Ads) ---
    showSaveModal: function() {
        document.getElementById('save-modal').style.display = 'flex';
        document.getElementById('filename-input').focus();
    },

    closeModals: function() {
        document.querySelectorAll('.modal-overlay').forEach(el => el.style.display = 'none');
    },

    confirmSave: function() {
        let filename = document.getElementById('filename-input').value.trim();
        if (!filename) filename = "untitled";
        if (!filename.endsWith(".py")) filename += ".py";

        const code = this.editor.getValue();
        const blob = new Blob([code], { type: 'text/x-python' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        
        this.closeModals();
        this.log(`>> Saved: ${filename}`, 'sys');
    },

    // Ad Logic
    showAd: function() {
        document.getElementById('ad-overlay').style.display = 'flex';
        this.log(">> Sponsor: Viewing Ad Break...", 'sys');
    },

    closeAd: function() {
        document.getElementById('ad-overlay').style.display = 'none';
        this.executeCode(); // Resume execution
    },

    // --- 6. UTILITIES ---
    log: function(msg, type='info') {
        const el = document.getElementById('console-output');
        const div = document.createElement('div');
        div.className = type === 'error' ? 'log-err' : (type === 'sys' ? 'log-sys' : 'log-info');
        div.innerText = (typeof msg === 'object') ? JSON.stringify(msg) : msg;
        el.appendChild(div);
        el.scrollTop = el.scrollHeight;
    },

    loadScript: function(url) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = url;
            script.onload = resolve;
            script.onerror = () => reject(new Error("Script Load Failed"));
            document.head.appendChild(script);
        });
    },
    
    toggleMenu: function() {
        const menu = document.getElementById("dropdown-menu");
        if(menu) menu.classList.toggle("show");
    },
    
    uploadCode: function() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.py, .txt';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (event) => {
                this.editor.setValue(event.target.result);
                this.log(`>> Loaded: ${file.name}`, 'sys');
                this.switchTab('code');
            };
            reader.readAsText(file);
        };
        input.click(); 
    },
    
    clearConsole: function() {
        document.getElementById('console-output').innerHTML = "";
        this.log(">> Console Cleared.", 'sys');
        this.switchTab('output');
    }
};

// Initialize
window.onload = () => app.init();
window.app = app;

// Global Click Listener for Menu
window.onclick = function(event) {
    if (!event.target.matches('.icon-menu') && !event.target.matches('.dot')) {
        const dropdowns = document.getElementsByClassName("dropdown-content");
        for (let i = 0; i < dropdowns.length; i++) {
            if (dropdowns[i].classList.contains('show')) {
                dropdowns[i].classList.remove('show');
            }
        }
    }
}
