// Gerenciador de Tema (Claro / Escuro) com Persistência

var isDarkMode = false;

function initTheme() {
    var saved = localStorage.getItem('petri_theme');
    if (saved) {
        isDarkMode = (saved === 'dark');
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        isDarkMode = true;
    } else {
        isDarkMode = false;
    }
    applyTheme(false);
}

function toggleTheme() {
    isDarkMode = !isDarkMode;
    localStorage.setItem('petri_theme', isDarkMode ? 'dark' : 'light');
    applyTheme(true);
}

function applyTheme(showFeedback = true) {
    if (isDarkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.body.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        document.body.setAttribute('data-theme', 'light');
    }

    var btn = document.getElementById('buttonToggleTheme');
    if (btn) {
        btn.innerHTML = isDarkMode ? `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="4"/>
                <path d="M12 2v2"/>
                <path d="M12 20v2"/>
                <path d="m4.93 4.93 1.41 1.41"/>
                <path d="m17.66 17.66 1.41 1.41"/>
                <path d="M2 12h2"/>
                <path d="M20 12h2"/>
                <path d="m6.34 17.66-1.41 1.41"/>
                <path d="m19.07 4.93-1.41 1.41"/>
            </svg>
        ` : `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
        `;
        btn.title = isDarkMode ? "Alternar para Tema Claro" : "Alternar para Tema Escuro";
    }

    if (typeof renderReachabilityVisualization === 'function' && currentTreeData) {
        renderReachabilityVisualization(false);
    }

    if (showFeedback && typeof showToast === 'function') {
        showToast(isDarkMode ? "Tema Escuro ativado" : "Tema Claro ativado", "info", 1500);
    }
}

// Inicializa o tema imediatamente
initTheme();
