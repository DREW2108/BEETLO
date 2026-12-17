
/* =====================================================
   BEETLO
   MAIN APPLICATION
   Version 1.0
===================================================== */


/* =====================================================
   01. DATABASE
===================================================== */

const STORAGE_KEYS = {
    profile: "beetlo_profile",
    workouts: "beetlo_workouts",
    theme: "beetlo_theme",
    mode: "beetlo_mode",
    customColor: "beetlo_custom_color",
    xp: "beetlo_xp",
    notifications: "beetlo_notifications",
    lastReminderDate: "beetlo_last_reminder_date"
};

let profile = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.profile) || "null"
);

let workouts = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.workouts) || "[]"
);

let totalXP = Number(
    localStorage.getItem(STORAGE_KEYS.xp) || 0
);

let currentPage = "dashboard";


function saveProfile() {
    localStorage.setItem(
        STORAGE_KEYS.profile,
        JSON.stringify(profile)
    );
}

function saveWorkouts() {
    localStorage.setItem(
        STORAGE_KEYS.workouts,
        JSON.stringify(workouts)
    );
}

function saveXP() {
    localStorage.setItem(
        STORAGE_KEYS.xp,
        String(totalXP)
    );
}


/* =====================================================
   02. UTILITIES
===================================================== */

function localDateString(date = new Date()) {

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function formatDate(dateString) {

    if (!dateString) return "Sin fecha";

    const [year, month, day] = dateString.split("-");

    const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    return date.toLocaleDateString("es-CO", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


function escapeHTML(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]
    );
}


function generateId() {

    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }

    return `beetlo-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}


function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2800);
}


function getTodayWorkouts() {

    const today = localDateString();

    return workouts.filter(item => item.date === today);
}


function getTotalReps(items) {

    return items.reduce((total, item) => {
        return total + (Number(item.reps) * Number(item.sets));
    }, 0);
}


function getUniqueTrainingDays() {

    return new Set(
        workouts.map(item => item.date)
    ).size;
}


function getUniqueSessions(items) {

    return new Set(
        items.map(item => item.date)
    ).size;
}


/* =====================================================
   03. INITIALIZATION
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    initializeDate();
    initializeMode();
    initializeTheme();
    initializeNavigation();
    initializeThemePanel();
    initializePWA();
    initializeNotifications();
    initializeDynamicIsland();
    initializeOnboarding();
    initializeTrainingCatalog();
    initializeHistoryEditModal();
    initializeProfileForm();

    requestAnimationFrame(() => updateMobileNavIndicator(false));
    window.addEventListener("resize", () => updateMobileNavIndicator(false));

    if (profile) {

        showApplication();
        renderEverything();

    } else {

        document
            .getElementById("onboarding")
            .classList.add("show");
    }

});


function initializeDate() {

    const now = new Date();

    const date = now.toLocaleDateString("es-CO", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    document.getElementById("page-date").textContent = date;

    document.getElementById("today-date").textContent =
        String(now.getDate()).padStart(2, "0");
}


/* =====================================================
   04. ONBOARDING
===================================================== */

function initializeOnboarding() {

    const form = document.getElementById("onboarding-form");

    form.addEventListener("submit", event => {

        event.preventDefault();

        const name = document
            .getElementById("onboarding-name")
            .value.trim();

        const weight = Number(
            document.getElementById("onboarding-weight").value
        );

        const height = Number(
            document.getElementById("onboarding-height").value
        );

        const age = Number(
            document.getElementById("onboarding-age").value
        );

        const goal = document.getElementById("onboarding-goal").value;

        const level = document.getElementById("onboarding-level").value;

        if (!name || weight <= 0 || height <= 0 || age <= 0) {
            showToast("Revisa los datos de tu perfil.");
            return;
        }

        profile = {
            name,
            weight,
            height,
            age,
            goal,
            level,
            createdAt: localDateString()
        };

        saveProfile();

        document
            .getElementById("onboarding")
            .classList.remove("show");

        showApplication();
        renderEverything();

        showToast(`¡Bienvenido a BEETLO, ${name}! 🪲`);

    });

}


function showApplication() {

    document.getElementById("welcome-name").textContent =
        profile.name;

    document.getElementById("sidebar-name").textContent =
        profile.name;

    document.getElementById("sidebar-avatar").textContent =
        profile.name.charAt(0).toUpperCase();

    document.getElementById("topbar-avatar").textContent =
        profile.name.charAt(0).toUpperCase();

}


/* =====================================================
   05. NAVIGATION
===================================================== */

function initializeNavigation() {

    document.querySelectorAll("[data-page]").forEach(button => {

        button.addEventListener("click", () => {

            const page = button.dataset.page;

            navigateTo(page);

        });

    });

}


function navigateTo(page) {

    const target = document.getElementById(`page-${page}`);

    if (!target) return;

    currentPage = page;

    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active");
    });

    target.classList.add("active");

    document.querySelectorAll("[data-page]").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.page === page
        );

    });

    const titles = {
        dashboard: "Dashboard",
        training: "Entrenamiento",
        history: "Historial",
        statistics: "Estadísticas",
        mascot: "Mi Beetlo",
        profile: "Mi perfil"
    };

    document.getElementById("page-title").textContent =
        titles[page] || "BEETLO";

    if (page === "statistics") renderStatistics();
    if (page === "history") renderHistory();
    if (page === "profile") fillProfileForm();

    updateMobileNavIndicator(true);
    document.getElementById("theme-panel").classList.remove("open");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

let navSlideTimer = null;

function updateMobileNavIndicator(animate = true) {

    const nav = document.getElementById("mobile-navigation");
    const indicator = document.getElementById("nav-glass-indicator");
    const activeBtn = nav?.querySelector(".mobile-nav-item.active");
    if (!nav || !indicator || !activeBtn) return;

    const navRect = nav.getBoundingClientRect();
    if (navRect.width === 0) return;

    const btnRect = activeBtn.getBoundingClientRect();
    const x = btnRect.left - navRect.left;

    indicator.style.width = `${btnRect.width}px`;
    indicator.style.setProperty("--indicator-x", `${x}px`);

    if (animate) {
        indicator.classList.add("sliding");
        indicator.style.transform = `translateX(${x}px) scaleX(1.14) scaleY(0.92)`;
        clearTimeout(navSlideTimer);
        navSlideTimer = setTimeout(() => {
            indicator.classList.remove("sliding");
            indicator.style.transform = `translateX(${x}px) scaleX(1) scaleY(1)`;
        }, 210);
    } else {
        indicator.classList.remove("sliding");
        indicator.style.transform = `translateX(${x}px)`;
    }
}


/* =====================================================
   06. THEME SYSTEM
===================================================== */

function initializeMode() {

    const savedMode = localStorage.getItem(STORAGE_KEYS.mode) || "dark";
    applyMode(savedMode, true);
}

function applyMode(mode, silent = false) {

    const validMode = mode === "light" ? "light" : "dark";
    document.documentElement.dataset.mode = validMode;
    localStorage.setItem(STORAGE_KEYS.mode, validMode);

    const sunIcon = document.getElementById("mode-icon-sun");
    const moonIcon = document.getElementById("mode-icon-moon");
    if (sunIcon && moonIcon) {
        sunIcon.hidden = validMode === "light";
        moonIcon.hidden = validMode === "dark";
    }

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
        themeColorMeta.setAttribute("content", validMode === "light" ? "#F2F4F8" : "#080808");
    }

    if (!silent) {
        showToast(validMode === "light" ? "Modo claro activado." : "Modo oscuro activado.");
    }
}

function initializeTheme() {

    const savedTheme =
        localStorage.getItem(STORAGE_KEYS.theme) || "gold";

    const savedColor =
        localStorage.getItem(STORAGE_KEYS.customColor);

    if (savedTheme === "custom" && savedColor) {

        applyCustomTheme(savedColor, true);

    } else {

        applyTheme(savedTheme, true);

    }

}


const THEME_PRESET_COLORS = {
    gold: "#D4AF37",
    white: "#F5F5F5",
    purple: "#B026FF",
    blue: "#00E5FF",
    green: "#39FF14",
    pink: "#FF1493",
    orange: "#FF6D00",
    neongold: "#FFD700"
};

function findNearestPresetTheme(hex) {

    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    let bestTheme = "gold";
    let bestDist = Infinity;

    for (const [name, presetHex] of Object.entries(THEME_PRESET_COLORS)) {
        const pr = parseInt(presetHex.slice(1, 3), 16);
        const pg = parseInt(presetHex.slice(3, 5), 16);
        const pb = parseInt(presetHex.slice(5, 7), 16);
        const dist = ((r - pr) ** 2) + ((g - pg) ** 2) + ((b - pb) ** 2);
        if (dist < bestDist) {
            bestDist = dist;
            bestTheme = name;
        }
    }
    return bestTheme;
}

function updateDynamicWebIcon(accentHex) {

    const lightHex = mixColor(accentHex, "#FFFFFF", 0.35);
    const darkHex = mixColor(accentHex, "#080808", 0.65);

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0B0B0D"/><rect x="14" y="14" width="484" height="484" rx="102" fill="none" stroke="${accentHex}" stroke-opacity="0.35" stroke-width="4"/><g transform="translate(56,56) scale(1.3333)"><path d="M114 118 L84 100 L66 64 L74 44 M186 118 L216 100 L234 64 L226 44 M104 152 L64 150 L48 184 L40 206 M196 152 L236 150 L252 184 L260 206 M108 192 L68 214 L58 252 L68 274 M192 192 L232 214 L242 252 L232 274" fill="none" stroke="${accentHex}" stroke-width="5" stroke-linecap="round"/><path d="M150 88 C114 88 94 106 96 135 C100 145 123 150 150 150 C177 150 200 145 204 135 C206 106 186 88 150 88 Z" fill="#18181A" stroke="${accentHex}" stroke-width="3"/><path d="M141 88 C139 63 142 38 152 14 C155 14 156 16 155 21 C154 42 159 64 159 88 Z" fill="${lightHex}"/><path d="M97 144 C88 180 94 228 122 258 C134 270 144 274 150 274 C156 274 166 270 178 258 C206 228 212 180 203 144 C185 151 167 154 150 154 C133 154 115 151 97 144 Z" fill="${accentHex}" stroke="${lightHex}" stroke-width="2.5"/><path d="M150 162 L150 272" stroke="${darkHex}" stroke-width="3"/></g></svg>`;
    const dataUrl = `data:image/svg+xml,${encodeURIComponent(svg)}`;

    let iconLink = document.querySelector('link[rel="icon"]');
    if (!iconLink) {
        iconLink = document.createElement("link");
        iconLink.rel = "icon";
        document.head.appendChild(iconLink);
    }
    iconLink.type = "image/svg+xml";
    iconLink.href = dataUrl;
}

function syncAppIconColor(accentHex, presetTheme, updateNativeLauncher) {

    updateDynamicWebIcon(accentHex);

    if (!updateNativeLauncher) return;

    const nativeIconPlugin = window.Capacitor?.Plugins?.BeetloThemeIcon;
    if (nativeIconPlugin) {
        const targetPreset = presetTheme || findNearestPresetTheme(accentHex);
        nativeIconPlugin.setLauncherTheme({ theme: targetPreset }).catch(() => {});
    }
}

function applyTheme(theme, silent = false) {

    const validThemes = Object.keys(THEME_PRESET_COLORS);

    if (!validThemes.includes(theme)) return;

    document.documentElement.dataset.theme = theme;

    document.documentElement.style.removeProperty("--accent");
    document.documentElement.style.removeProperty("--accent-light");
    document.documentElement.style.removeProperty("--accent-rgb");

    localStorage.setItem(STORAGE_KEYS.theme, theme);

    document.querySelectorAll(".theme-option").forEach(button => {

        button.classList.toggle(
            "selected",
            button.dataset.theme === theme
        );

    });

    syncAppIconColor(THEME_PRESET_COLORS[theme], theme, !silent);

    if (!silent) {
        showToast(`Tema ${theme.toUpperCase()} activado.`);
    }
}


function applyCustomTheme(color, silent = false) {

    if (!/^#[0-9A-Fa-f]{6}$/.test(color)) return;

    const red = parseInt(color.slice(1, 3), 16);
    const green = parseInt(color.slice(3, 5), 16);
    const blue = parseInt(color.slice(5, 7), 16);

    const lighter = mixColor(color, "#FFFFFF", 0.3);

    document.documentElement.dataset.theme = "custom";

    document.documentElement.style.setProperty(
        "--accent",
        color
    );

    document.documentElement.style.setProperty(
        "--accent-light",
        lighter
    );

    document.documentElement.style.setProperty(
        "--accent-rgb",
        `${red},${green},${blue}`
    );

    localStorage.setItem(STORAGE_KEYS.theme, "custom");
    localStorage.setItem(STORAGE_KEYS.customColor, color);

    const customInput = document.getElementById("custom-color");
    if (customInput) customInput.value = color;

    document.querySelectorAll(".theme-option").forEach(button => {
        button.classList.remove("selected");
    });

    syncAppIconColor(color, null, !silent);

    if (!silent) {
        showToast("Color personalizado aplicado.");
    }
}


function mixColor(color1, color2, amount) {

    const parse = color => [
        parseInt(color.slice(1, 3), 16),
        parseInt(color.slice(3, 5), 16),
        parseInt(color.slice(5, 7), 16)
    ];

    const first = parse(color1);
    const second = parse(color2);

    const result = first.map((value, index) => {

        return Math.round(
            value + (second[index] - value) * amount
        );

    });

    return "#" + result
        .map(value => value.toString(16).padStart(2, "0"))
        .join("");
}


function initializeThemePanel() {

    const toggle = document.getElementById("theme-toggle");
    const panel = document.getElementById("theme-panel");
    const close = document.getElementById("close-themes");

    toggle.addEventListener("click", event => {
        event.stopPropagation();
        panel.classList.toggle("open");
    });

    close.addEventListener("click", () => {
        panel.classList.remove("open");
    });

    document.addEventListener("click", event => {
        if (
            panel.classList.contains("open") &&
            !panel.contains(event.target) &&
            !toggle.contains(event.target)
        ) {
            panel.classList.remove("open");
        }
    });

    document.querySelectorAll(".theme-option").forEach(button => {

        button.addEventListener("click", () => {

            applyTheme(button.dataset.theme);

        });

    });

    document.getElementById("custom-color").addEventListener(
        "input",
        event => {

            applyCustomTheme(event.target.value);

        }
    );

    document.getElementById("mode-toggle-btn")?.addEventListener("click", () => {
        const current = document.documentElement.dataset.mode === "light" ? "light" : "dark";
        applyMode(current === "light" ? "dark" : "light");
    });

}


/* =====================================================
   07. WORKOUT REGISTRATION
===================================================== */

/* =====================================================
   07. TRAINING CATALOG & DETAIL MODAL
===================================================== */

let activeEnvFilter = "all";
let activeCategoryFilter = "all";
let activeExercise = null;

function initializeTrainingCatalog() {

    const envTabs = document.getElementById("env-filter-tabs");
    const catChips = document.getElementById("category-filter-chips");
    const searchInput = document.getElementById("exercise-search");
    const modal = document.getElementById("exercise-modal");
    const closeBtn = document.getElementById("close-exercise-modal");
    const quickForm = document.getElementById("quick-log-form");

    envTabs?.querySelectorAll(".env-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            activeEnvFilter = tab.dataset.env || "all";
            envTabs.querySelectorAll(".env-tab").forEach(t => t.classList.toggle("active", t === tab));
            renderExerciseCatalog();
        });
    });

    catChips?.querySelectorAll(".category-chip").forEach(chip => {
        chip.addEventListener("click", () => {
            activeCategoryFilter = chip.dataset.category || "all";
            catChips.querySelectorAll(".category-chip").forEach(c => c.classList.toggle("active", c === chip));
            renderExerciseCatalog();
        });
    });

    searchInput?.addEventListener("input", () => {
        renderExerciseCatalog();
    });

    closeBtn?.addEventListener("click", () => modal?.classList.remove("open"));
    modal?.addEventListener("click", event => {
        if (event.target === modal) modal.classList.remove("open");
    });

    document.getElementById("modal-start-rest-btn")?.addEventListener("click", () => {
        startRestTimer(60, activeExercise ? `Descanso · ${activeExercise.name}` : "Descanso activo");
        modal?.classList.remove("open");
    });

    quickForm?.addEventListener("submit", event => {
        event.preventDefault();
        if (!activeExercise) return;

        const sets = Number(document.getElementById("quick-sets").value);
        const reps = Number(document.getElementById("quick-reps").value);
        if (sets < 1 || reps < 0) {
            showToast("Revisa series y repeticiones.");
            return;
        }

        const record = {
            id: generateId(),
            exercise: activeExercise.name,
            sets,
            reps,
            duration: 0,
            date: localDateString(),
            notes: `${activeExercise.env === "gym" ? "Gym" : "Casa"} · ${activeExercise.categoryLabel}`,
            createdAt: new Date().toISOString()
        };

        workouts.unshift(record);
        saveWorkouts();

        const previousLevel = Math.floor(totalXP / 100) + 1;
        totalXP += 10;
        const newLevel = Math.floor(totalXP / 100) + 1;
        saveXP();

        renderEverything();
        modal?.classList.remove("open");
        showToast(`¡${activeExercise.name} registrado! +10 XP 🪲`);

        if (newLevel > previousLevel) {
            notifyLevelUp(newLevel);
        }
    });

    renderExerciseCatalog();
}

function renderExerciseCatalog() {

    const grid = document.getElementById("exercise-catalog-grid");
    const countLabel = document.getElementById("exercise-catalog-count");
    if (!grid || typeof EXERCISE_CATALOG === "undefined") return;

    const query = (document.getElementById("exercise-search")?.value || "").trim().toLowerCase();

    const filtered = EXERCISE_CATALOG.filter(item => {
        const matchesEnv = activeEnvFilter === "all" || item.env === activeEnvFilter;
        const matchesCat = activeCategoryFilter === "all" || item.category === activeCategoryFilter;
        const matchesSearch = !query ||
            item.name.toLowerCase().includes(query) ||
            item.muscles.toLowerCase().includes(query) ||
            item.categoryLabel.toLowerCase().includes(query);
        return matchesEnv && matchesCat && matchesSearch;
    });

    if (countLabel) {
        countLabel.textContent = `${filtered.length} ${filtered.length === 1 ? "ejercicio" : "ejercicios"}`;
    }

    renderGuidedRoutine(filtered);

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <span>✦</span>
                <p>No encontramos ejercicios con ese filtro.</p>
                <small>Prueba otra categoría o limpia la búsqueda.</small>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(item => `
        <button type="button" class="exercise-card" data-exercise-id="${escapeHTML(item.id)}">
            <div class="exercise-card-media">
                <span class="exercise-env-badge">${item.env === "gym" ? "Gym" : "Casa"}</span>
                <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="lazy">
            </div>
            <div class="exercise-card-body">
                <strong>${escapeHTML(item.name)}</strong>
                <small>${escapeHTML(item.muscles)}</small>
                <div class="exercise-card-footer">
                    <span>${escapeHTML(item.categoryLabel)}</span>
                    <span>Ver técnica →</span>
                </div>
            </div>
        </button>
    `).join("");

    grid.querySelectorAll(".exercise-card").forEach(card => {
        card.addEventListener("click", () => {
            const found = EXERCISE_CATALOG.find(e => e.id === card.dataset.exerciseId);
            if (!found) return;
            card.classList.add("tapped");
            setTimeout(() => {
                card.classList.remove("tapped");
                openExerciseModal(found);
            }, 130);
        });
    });
}

function openExerciseModal(item) {

    activeExercise = item;
    const modal = document.getElementById("exercise-modal");
    if (!modal) return;

    const img = document.getElementById("exercise-modal-img");
    img.src = item.image;
    img.alt = item.name;

    document.getElementById("exercise-modal-env").textContent = item.env === "gym" ? "Gym" : "Casa";
    document.getElementById("exercise-modal-cat").textContent = item.categoryLabel;
    document.getElementById("exercise-modal-title").textContent = item.name;
    document.getElementById("exercise-modal-muscles").textContent = `Músculos: ${item.muscles}`;
    document.getElementById("exercise-modal-level").textContent = item.level;
    document.getElementById("exercise-modal-rec").textContent = item.recommended;
    document.getElementById("exercise-modal-steps").innerHTML = item.steps.map(s => `<li>${escapeHTML(s)}</li>`).join("");
    document.getElementById("exercise-modal-tip").textContent = item.tip;
    document.getElementById("quick-sets").value = item.defaultSets;
    document.getElementById("quick-reps").value = item.defaultReps;

    modal.classList.add("open");
}

function renderGuidedRoutine(filteredExercises) {

    const card = document.getElementById("routine-plan-card");
    const listEl = document.getElementById("routine-steps-list");
    const titleEl = document.getElementById("routine-plan-title");
    const metaEl = document.getElementById("routine-plan-meta");
    const eyebrowEl = document.getElementById("routine-plan-eyebrow");
    const startBtn = document.getElementById("start-routine-btn");

    if (!card || !listEl || activeCategoryFilter === "all" || filteredExercises.length === 0) {
        if (card) card.hidden = true;
        return;
    }

    const routineExercises = filteredExercises.slice(0, 5);
    const catLabel = routineExercises[0].categoryLabel;
    const envLabel = activeEnvFilter === "all" ? "Casa + Gym" : (activeEnvFilter === "gym" ? "Gym" : "Casa");
    const estMinutes = routineExercises.length * 4;

    if (eyebrowEl) eyebrowEl.textContent = `RUTINA RECOMENDADA · ${envLabel.toUpperCase()}`;
    if (titleEl) titleEl.textContent = `Rutina de ${catLabel}`;
    if (metaEl) metaEl.textContent = `${routineExercises.length} ejercicios · ~${estMinutes} min · Descanso 60s`;

    listEl.innerHTML = routineExercises.map((ex, idx) => `
        <button type="button" class="routine-step-chip" data-routine-id="${escapeHTML(ex.id)}">
            <span class="routine-step-num">${idx + 1}</span>
            <div class="routine-step-info">
                <strong>${escapeHTML(ex.name)}</strong>
                <small>${escapeHTML(ex.recommended)} · ${escapeHTML(ex.muscles)}</small>
            </div>
            <span>→</span>
        </button>
    `).join("");

    listEl.querySelectorAll(".routine-step-chip").forEach(btn => {
        btn.addEventListener("click", () => {
            const ex = EXERCISE_CATALOG.find(item => item.id === btn.dataset.routineId);
            if (ex) openExerciseModal(ex);
        });
    });

    if (startBtn) {
        startBtn.onclick = () => {
            const first = routineExercises[0];
            if (!first) return;
            updateDynamicIsland({
                compactText: `Rutina: ${catLabel}`,
                compactBadge: `${routineExercises.length} ej.`,
                eyebrow: `RUTINA ${envLabel.toUpperCase()}`,
                title: `Rutina de ${catLabel}`,
                subtitle: `Siguiente: ${first.name} (${first.recommended}).`,
                expandBrief: true
            });
            openExerciseModal(first);
        };
    }

    card.hidden = false;
}


/* =====================================================
   08. HISTORY & EDITING
===================================================== */

function renderHistory() {

    const container = document.getElementById("history-list");

    const count = document.getElementById("history-count");

    count.textContent =
        `${workouts.length} ${workouts.length === 1 ? "registro" : "registros"}`;

    if (workouts.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                <span>▤</span>
                <p>Aún no tienes registros.</p>
                <small>Comienza a entrenar para construir tu historial.</small>
            </div>
        `;

        return;

    }

    container.innerHTML = workouts
        .map(item => createActivityHTML(item, true))
        .join("");

    container.querySelectorAll(".activity-edit-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            openHistoryEditModal(btn.dataset.workoutId);
        });
    });

}


function createActivityHTML(item, allowEdit = false) {

    const total = Number(item.sets) * Number(item.reps);

    return `
        <article class="activity-item">

            <div class="activity-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5h11M6.5 17.5h11M4 9v6M20 9v6M7 5v14M17 5v14"/></svg>
            </div>

            <div class="activity-details">

                <strong>${escapeHTML(item.exercise)}</strong>

                <p>
                    ${item.sets} series ·
                    ${item.reps} repeticiones ·
                    ${formatDate(item.date)}
                </p>

                ${item.duration > 0
            ? `<p>${item.duration} minutos</p>`
            : ""}

                ${item.notes
            ? `<p>${escapeHTML(item.notes)}</p>`
            : ""}

            </div>

            <div class="activity-total">
                ${total}
                <small>repeticiones</small>
            </div>

            ${allowEdit ? `
                <button type="button" class="activity-edit-btn" data-workout-id="${escapeHTML(item.id)}" aria-label="Editar registro" title="Editar registro">
                    ✎
                </button>
            ` : ""}

        </article>
    `;

}

function initializeHistoryEditModal() {

    const modal = document.getElementById("history-edit-modal");
    const closeBtn = document.getElementById("close-history-edit-modal");
    const form = document.getElementById("history-edit-form");
    const deleteBtn = document.getElementById("delete-workout-btn");

    closeBtn?.addEventListener("click", () => modal?.classList.remove("open"));
    modal?.addEventListener("click", event => {
        if (event.target === modal) modal.classList.remove("open");
    });

    document.getElementById("modal-start-rest-btn")?.addEventListener("click", () => {
        startRestTimer(60, activeExercise ? `Descanso · ${activeExercise.name}` : "Descanso activo");
        modal?.classList.remove("open");
    });

    form?.addEventListener("submit", event => {
        event.preventDefault();
        const id = document.getElementById("edit-workout-id").value;
        const idx = workouts.findIndex(w => w.id === id);
        if (idx === -1) return;

        const exercise = document.getElementById("edit-workout-exercise").value.trim();
        const sets = Number(document.getElementById("edit-workout-sets").value);
        const reps = Number(document.getElementById("edit-workout-reps").value);
        const duration = Number(document.getElementById("edit-workout-duration").value || 0);
        const date = document.getElementById("edit-workout-date").value;
        const notes = document.getElementById("edit-workout-notes").value.trim();

        if (!exercise || !date || sets < 1 || reps < 0 || duration < 0) {
            showToast("Revisa los datos del registro.");
            return;
        }

        workouts[idx] = {
            ...workouts[idx],
            exercise,
            sets,
            reps,
            duration,
            date,
            notes
        };

        saveWorkouts();
        renderEverything();
        modal?.classList.remove("open");
        showToast("Registro actualizado.");
    });

    deleteBtn?.addEventListener("click", () => {
        const id = document.getElementById("edit-workout-id").value;
        workouts = workouts.filter(w => w.id !== id);
        saveWorkouts();
        renderEverything();
        modal?.classList.remove("open");
        showToast("Registro eliminado.");
    });
}

function openHistoryEditModal(id) {

    const item = workouts.find(w => w.id === id);
    const modal = document.getElementById("history-edit-modal");
    if (!item || !modal) return;

    document.getElementById("edit-workout-id").value = item.id;
    document.getElementById("edit-workout-exercise").value = item.exercise;
    document.getElementById("edit-workout-sets").value = item.sets;
    document.getElementById("edit-workout-reps").value = item.reps;
    document.getElementById("edit-workout-duration").value = item.duration || 0;
    document.getElementById("edit-workout-date").value = item.date || localDateString();
    document.getElementById("edit-workout-notes").value = item.notes || "";

    modal.classList.add("open");
}


/* =====================================================
   09. DASHBOARD
===================================================== */

function renderDashboard() {

    const today = getTodayWorkouts();

    const exercises = today.length;

    const repetitions = getTotalReps(today);

    const sessions = getUniqueSessions(today);

    document.getElementById("stat-exercises").textContent =
        exercises;

    document.getElementById("stat-reps").textContent =
        repetitions.toLocaleString("es-CO");

    document.getElementById("stat-workouts").textContent =
        sessions;

    document.getElementById("stat-xp").textContent =
        `${totalXP} XP`;

    const activity = document.getElementById("recent-activity");

    if (workouts.length === 0) {

        activity.innerHTML = `
            <div class="empty-state">
                <span>✦</span>
                <p>Aún no tienes entrenamientos registrados.</p>
                <small>Tu primera repetición está esperando.</small>
            </div>
        `;

        return;

    }

    activity.innerHTML = workouts
        .slice(0, 4)
        .map(createActivityHTML)
        .join("");

}


/* =====================================================
   10. STATISTICS
===================================================== */

function renderStatistics() {

    const totalRepetitions = getTotalReps(workouts);

    const activeDays = getUniqueTrainingDays();

    document.getElementById("total-reps").textContent =
        totalRepetitions.toLocaleString("es-CO");

    document.getElementById("total-exercises").textContent =
        workouts.length;

    document.getElementById("active-days").textContent =
        activeDays;

    document.getElementById("total-xp").textContent =
        `${totalXP} XP`;

    renderWeeklyChart();

}


function renderWeeklyChart() {

    const container = document.getElementById("weekly-chart");

    const days = [];

    for (let i = 6; i >= 0; i--) {

        const date = new Date();

        date.setDate(date.getDate() - i);

        const key = localDateString(date);

        const total = getTotalReps(
            workouts.filter(item => item.date === key)
        );

        days.push({

            label: date.toLocaleDateString("es-CO", {
                weekday: "short"
            }).replace(".", ""),

            total

        });

    }

    const maximum = Math.max(
        1,
        ...days.map(day => day.total)
    );

    container.innerHTML = days.map((day, index) => {

        const height = Math.max(
            3,
            (day.total / maximum) * 100
        );

        return `
            <div class="chart-column">

                <small class="chart-value">${day.total}</small>

                <div
                    class="chart-bar"
                    style="height:${height}%; animation-delay:${index * 80}ms"
                    title="${day.total} repeticiones"
                ></div>

                <span>${day.label}</span>

            </div>
        `;

    }).join("");

}


/* =====================================================
   11. MASCOT EVOLUTION
===================================================== */

function renderMascot() {

    const level = Math.floor(totalXP / 100) + 1;

    const currentXP = totalXP % 100;

    const progress = currentXP;

    document.getElementById("mascot-level").textContent =
        `Nivel ${level} · ${getLevelName(level)}`;

    document.getElementById("xp-progress").style.width =
        `${progress}%`;

    document.getElementById("xp-progress-label").textContent =
        `${currentXP} / 100 XP`;

    document.getElementById("mascot-total-xp").textContent =
        `${totalXP} XP acumulados`;

    const messages = [
        "¡Estoy listo para comenzar contigo!",
        "¡Cada entrenamiento nos hace más fuertes!",
        "¡No olvides celebrar tus pequeños logros!",
        "¡Estamos construyendo algo increíble!"
    ];

    const messageIndex = Math.min(
        Math.floor(totalXP / 100),
        messages.length - 1
    );

    document.getElementById("mascot-message").textContent =
        messages[messageIndex];

}


function getLevelName(level) {

    if (level < 5) return "Principiante";
    if (level < 10) return "Explorador";
    if (level < 20) return "Guerrero";
    if (level < 30) return "Veterano";

    return "Coloso";

}


/* =====================================================
   12. PROFILE, LOCK & IMC (BMI)
===================================================== */

function renderBMI() {

    if (!profile) return;

    const weight = Number(profile.weight);
    const heightM = Number(profile.height) / 100;
    const valueEl = document.getElementById("bmi-value");
    const catEl = document.getElementById("bmi-category");
    const summaryEl = document.getElementById("bmi-summary");
    const markerEl = document.getElementById("bmi-marker");

    if (!valueEl || !catEl || !summaryEl || !markerEl || heightM <= 0 || weight <= 0) return;

    const bmi = weight / (heightM * heightM);
    const rounded = bmi.toFixed(1);

    let category = "Peso normal";
    if (bmi < 18.5) category = "Bajo peso";
    else if (bmi < 25) category = "Peso normal";
    else if (bmi < 30) category = "Sobrepeso";
    else category = "Obesidad";

    valueEl.textContent = rounded;
    catEl.textContent = category;
    summaryEl.textContent = `Calculado con ${weight} kg y ${profile.height} cm.`;

    const clamped = Math.max(15, Math.min(35, bmi));
    const percent = ((clamped - 15) / 20) * 100;
    markerEl.style.left = `${percent}%`;
}

function setProfileLocked(locked) {

    const form = document.getElementById("profile-form");
    const editBtn = document.getElementById("edit-profile-btn");
    const actions = document.getElementById("profile-edit-actions");
    if (!form) return;

    form.classList.toggle("profile-locked", locked);
    form.querySelectorAll("input, select").forEach(el => {
        el.disabled = locked;
    });

    if (actions) actions.hidden = locked;
    if (editBtn) editBtn.classList.toggle("editing", !locked);
}

function fillProfileForm() {

    if (!profile) return;

    document.getElementById("profile-name").value =
        profile.name;

    document.getElementById("profile-weight").value =
        profile.weight;

    document.getElementById("profile-height").value =
        profile.height;

    document.getElementById("profile-age").value =
        profile.age;

    document.getElementById("profile-goal").value =
        profile.goal;

    document.getElementById("profile-level").value =
        profile.level;

    renderBMI();
    setProfileLocked(true);

}


function initializeProfileForm() {

    const form = document.getElementById("profile-form");
    const editBtn = document.getElementById("edit-profile-btn");
    const cancelBtn = document.getElementById("cancel-profile-edit-btn");

    editBtn?.addEventListener("click", () => {
        const isLocked = form.classList.contains("profile-locked");
        if (isLocked) {
            setProfileLocked(false);
            document.getElementById("profile-name")?.focus();
        } else {
            fillProfileForm();
        }
    });

    cancelBtn?.addEventListener("click", () => {
        fillProfileForm();
    });

    form.addEventListener("submit", event => {

        event.preventDefault();

        const name = document.getElementById("profile-name").value.trim();
        const weight = Number(document.getElementById("profile-weight").value);
        const height = Number(document.getElementById("profile-height").value);
        const age = Number(document.getElementById("profile-age").value);

        if (!name || weight <= 0 || height <= 0 || age <= 0) {
            showToast("Revisa los datos de tu perfil.");
            return;
        }

        profile = {

            ...profile,

            name,
            weight,
            height,
            age,
            goal: document.getElementById("profile-goal").value,
            level: document.getElementById("profile-level").value

        };

        saveProfile();

        showApplication();
        renderBMI();
        setProfileLocked(true);

        showToast("Tu perfil ha sido actualizado.");

    });

}


/* =====================================================
   13. RENDER ALL
===================================================== */

function renderEverything() {

    if (!profile) return;

    showApplication();

    renderDashboard();

    renderHistory();

    renderStatistics();

    renderMascot();

    fillProfileForm();

}


/* =====================================================
   14. OFFLINE SERVICE WORKER
===================================================== */

function initializePWA() {

    if (
        "serviceWorker" in navigator &&
        (window.location.protocol === "https:" || window.location.protocol === "http:")
    ) {
        navigator.serviceWorker.register("./sw.js").catch(() => {
            // Service worker registration skipped in unsupported environments
        });
    }
}


/* =====================================================
   15. NOTIFICATIONS & PHONE TONE PICKER
===================================================== */

const DEFAULT_NOTIFY_SETTINGS = {
    enabled: false,
    hour: 18,
    minute: 0,
    title: "¡Hora de entrenar con BEETLO!",
    message: "Tu escarabajo rinoceronte espera tu sesión de hoy.",
    levelUpNotify: true,
    toneUri: "",
    toneTitle: "Predeterminado del teléfono"
};

let notifySettings = { ...DEFAULT_NOTIFY_SETTINGS };
let availablePhoneTones = [];
let activeWebAudioCtx = null;
let activeWebAudioElement = null;

function getNativeNotificationsPlugin() {

    return window.Capacitor?.Plugins?.BeetloNotifications || null;
}

function loadWebNotifySettings() {

    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEYS.notifications) || "null"
        );
        if (saved && typeof saved === "object") {
            return { ...DEFAULT_NOTIFY_SETTINGS, ...saved };
        }
    } catch {
        // Ignore malformed saved settings
    }
    return { ...DEFAULT_NOTIFY_SETTINGS };
}

function saveWebNotifySettings(settings) {

    localStorage.setItem(
        STORAGE_KEYS.notifications,
        JSON.stringify(settings)
    );
}

function openAudioDB() {

    return new Promise((resolve, reject) => {
        if (!("indexedDB" in window)) {
            reject(new Error("IndexedDB no disponible"));
            return;
        }
        const request = indexedDB.open("beetlo_audio_db", 1);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains("tones")) {
                db.createObjectStore("tones");
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function saveWebCustomToneBlob(blob, title) {

    const db = await openAudioDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction("tones", "readwrite");
        tx.objectStore("tones").put({ blob, title }, "custom_tone");
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

async function loadWebCustomToneBlob() {

    try {
        const db = await openAudioDB();
        return await new Promise(resolve => {
            const tx = db.transaction("tones", "readonly");
            const req = tx.objectStore("tones").get("custom_tone");
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => resolve(null);
        });
    } catch {
        return null;
    }
}

function stopWebTonePreview() {

    if (activeWebAudioElement) {
        activeWebAudioElement.pause();
        activeWebAudioElement.currentTime = 0;
        activeWebAudioElement = null;
    }
    if (activeWebAudioCtx) {
        try {
            activeWebAudioCtx.close();
        } catch {
            // Ignore close failure
        }
        activeWebAudioCtx = null;
    }
}

function playSynthesizedTone(preset) {

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    activeWebAudioCtx = ctx;

    const now = ctx.currentTime;
    const playNote = (freq, start, duration, type = "triangle", gainPeak = 0.22) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration);
    };

    if (preset === "web:bell") {
        playNote(880, now, 0.45, "sine", 0.25);
        playNote(1318.5, now + 0.06, 0.45, "sine", 0.16);
    } else if (preset === "web:chime") {
        playNote(587.33, now, 0.22, "triangle", 0.2);
        playNote(783.99, now + 0.14, 0.24, "triangle", 0.22);
        playNote(1046.5, now + 0.28, 0.42, "sine", 0.22);
    } else {
        playNote(523.25, now, 0.16, "triangle", 0.22);
        playNote(659.25, now + 0.15, 0.28, "triangle", 0.24);
    }

    setTimeout(() => {
        if (activeWebAudioCtx === ctx) {
            stopWebTonePreview();
        }
    }, 1500);
}

async function playTonePreview(toneUri) {

    const nativePlugin = getNativeNotificationsPlugin();
    if (nativePlugin) {
        try {
            await nativePlugin.previewTone({ uri: toneUri || "" });
        } catch {
            showToast("No se pudo reproducir este tono.");
        }
        return;
    }

    stopWebTonePreview();
    if (toneUri === "silent") return;

    if (toneUri === "web:custom") {
        const record = await loadWebCustomToneBlob();
        if (record?.blob) {
            const url = URL.createObjectURL(record.blob);
            const audio = new Audio(url);
            activeWebAudioElement = audio;
            audio.onended = () => URL.revokeObjectURL(url);
            audio.play().catch(() => {});
            setTimeout(() => {
                if (activeWebAudioElement === audio) {
                    stopWebTonePreview();
                    URL.revokeObjectURL(url);
                }
            }, 4000);
            return;
        }
    }

    playSynthesizedTone(toneUri || "web:pulse");
}

function getWebNotificationPermission() {

    if (!("Notification" in window)) return false;
    return Notification.permission === "granted";
}

function renderPermissionBanner(granted) {

    const banner = document.getElementById("notify-permission-banner");
    const title = document.getElementById("notify-permission-title");
    const desc = document.getElementById("notify-permission-desc");
    const btn = document.getElementById("request-notify-permission-btn");

    if (!banner || !title || !desc || !btn) return;

    banner.classList.toggle("granted", Boolean(granted));

    if (granted) {
        title.textContent = "Notificaciones activadas";
        desc.textContent = "Tu dispositivo puede recibir recordatorios y avisos de BEETLO.";
        btn.hidden = true;
    } else {
        title.textContent = "Permiso de notificaciones pendiente";
        desc.textContent = "Activa los permisos para recibir recordatorios con tu tono.";
        btn.hidden = false;
    }
}

function renderToneList(filterText = "") {

    const listEl = document.getElementById("phone-tones-list");
    const selectedLabel = document.getElementById("selected-tone-name");
    if (!listEl) return;

    if (selectedLabel) {
        selectedLabel.textContent = notifySettings.toneTitle || "Predeterminado del teléfono";
    }

    const query = filterText.trim().toLowerCase();
    const filtered = availablePhoneTones.filter(tone =>
        tone.title.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
        listEl.innerHTML = `<div class="tone-empty">No se encontraron tonos con "${escapeHTML(filterText)}".</div>`;
        return;
    }

    listEl.innerHTML = filtered.map(tone => {
        const isSelected = tone.uri === notifySettings.toneUri;
        return `
            <div class="tone-item ${isSelected ? "selected" : ""}">
                <button type="button" class="tone-select-btn" data-tone-uri="${escapeHTML(tone.uri)}" data-tone-title="${escapeHTML(tone.title)}">
                    <span class="tone-radio"></span>
                    <span class="tone-name">${escapeHTML(tone.title)}</span>
                </button>
                ${tone.uri === "silent" ? "" : `
                    <button type="button" class="tone-play-btn" data-preview-uri="${escapeHTML(tone.uri)}" aria-label="Probar ${escapeHTML(tone.title)}">▶</button>
                `}
            </div>
        `;
    }).join("");

    listEl.querySelectorAll(".tone-select-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            notifySettings.toneUri = btn.dataset.toneUri || "";
            notifySettings.toneTitle = btn.dataset.toneTitle || "Predeterminado del teléfono";
            renderToneList(document.getElementById("tone-search-input")?.value || "");
            if (notifySettings.toneUri !== "silent") {
                playTonePreview(notifySettings.toneUri);
            }
        });
    });

    listEl.querySelectorAll(".tone-play-btn").forEach(btn => {
        btn.addEventListener("click", event => {
            event.stopPropagation();
            playTonePreview(btn.dataset.previewUri || "");
        });
    });
}

async function refreshToneList() {

    const nativePlugin = getNativeNotificationsPlugin();
    if (nativePlugin) {
        try {
            const res = await nativePlugin.listPhoneTones();
            availablePhoneTones = Array.isArray(res?.tones) ? res.tones : [];
        } catch {
            availablePhoneTones = [
                { title: "Predeterminado del teléfono", uri: "" },
                { title: "Silencio (sin sonido)", uri: "silent" }
            ];
        }

        if (
            notifySettings.toneUri &&
            !availablePhoneTones.some(t => t.uri === notifySettings.toneUri)
        ) {
            availablePhoneTones.splice(1, 0, {
                title: notifySettings.toneTitle || "Tono personalizado del teléfono",
                uri: notifySettings.toneUri
            });
        }
    } else {
        const customRecord = await loadWebCustomToneBlob();
        availablePhoneTones = [
            { title: "BEETLO Pulse (predeterminado)", uri: "" },
            { title: "Campana metálica", uri: "web:bell" },
            { title: "Eco cristalino", uri: "web:chime" },
            { title: "Silencio (sin sonido)", uri: "silent" }
        ];
        if (customRecord?.title) {
            availablePhoneTones.splice(1, 0, {
                title: `Audio del teléfono: ${customRecord.title}`,
                uri: "web:custom"
            });
        }
    }

    renderToneList(document.getElementById("tone-search-input")?.value || "");
}

function fillNotificationForm() {

    const enabledEl = document.getElementById("notify-enabled");
    const timeEl = document.getElementById("notify-time");
    const titleEl = document.getElementById("notify-title");
    const messageEl = document.getElementById("notify-message");
    const levelUpEl = document.getElementById("notify-levelup");

    if (enabledEl) enabledEl.checked = Boolean(notifySettings.enabled);
    if (timeEl) {
        const hh = String(notifySettings.hour ?? 18).padStart(2, "0");
        const mm = String(notifySettings.minute ?? 0).padStart(2, "0");
        timeEl.value = `${hh}:${mm}`;
    }
    if (titleEl) titleEl.value = notifySettings.title || DEFAULT_NOTIFY_SETTINGS.title;
    if (messageEl) messageEl.value = notifySettings.message || DEFAULT_NOTIFY_SETTINGS.message;
    if (levelUpEl) levelUpEl.checked = Boolean(notifySettings.levelUpNotify);
}

function readNotificationFormValues() {

    const enabledEl = document.getElementById("notify-enabled");
    const timeEl = document.getElementById("notify-time");
    const titleEl = document.getElementById("notify-title");
    const messageEl = document.getElementById("notify-message");
    const levelUpEl = document.getElementById("notify-levelup");

    const [hourStr, minStr] = (timeEl?.value || "18:00").split(":");
    notifySettings.enabled = Boolean(enabledEl?.checked);
    notifySettings.hour = Number(hourStr) || 0;
    notifySettings.minute = Number(minStr) || 0;
    notifySettings.title = (titleEl?.value || "").trim() || DEFAULT_NOTIFY_SETTINGS.title;
    notifySettings.message = (messageEl?.value || "").trim() || DEFAULT_NOTIFY_SETTINGS.message;
    notifySettings.levelUpNotify = Boolean(levelUpEl?.checked);
}

async function requestNotificationPermissionFlow() {

    const nativePlugin = getNativeNotificationsPlugin();
    if (nativePlugin) {
        const res = await nativePlugin.requestPermission();
        const granted = Boolean(res?.granted);
        renderPermissionBanner(granted);
        return granted;
    }

    if (!("Notification" in window)) {
        showToast("Tu navegador no soporta notificaciones del sistema.");
        return false;
    }

    const permission = await Notification.requestPermission();
    const granted = permission === "granted";
    renderPermissionBanner(granted);
    return granted;
}

async function sendAppNotification(title, body) {

    const nativePlugin = getNativeNotificationsPlugin();
    if (nativePlugin) {
        await nativePlugin.sendInstantNotification({ title, body });
        return;
    }

    if (notifySettings.toneUri !== "silent") {
        playTonePreview(notifySettings.toneUri);
    }

    if ("Notification" in window && Notification.permission === "granted") {
        if ("serviceWorker" in navigator) {
            try {
                const reg = await navigator.serviceWorker.ready;
                await reg.showNotification(title, {
                    body,
                    icon: "./icons/icon-192.png",
                    badge: "./icons/icon-192.png",
                    tag: "beetlo-notification"
                });
                return;
            } catch {
                // Fall back to standard Notification constructor
            }
        }
        new Notification(title, {
            body,
            icon: "./icons/icon-192.png"
        });
    } else {
        showToast(`${title} · ${body}`);
    }
}

async function notifyLevelUp(newLevel) {

    if (!notifySettings.levelUpNotify) return;

    const levelName = getLevelName(newLevel);
    const title = `¡BEETLO subió a Nivel ${newLevel}!`;
    const body = `Nuevo rango alcanzado: ${levelName}. Sigue construyendo tu fuerza.`;

    try {
        await sendAppNotification(title, body);
    } catch {
        // Skip if notification permission was not granted
    }
}

function checkWebDailyReminder() {

    if (getNativeNotificationsPlugin()) return;
    if (!notifySettings.enabled) return;

    const now = new Date();
    const todayKey = localDateString(now);
    const lastFired = localStorage.getItem(STORAGE_KEYS.lastReminderDate);
    if (lastFired === todayKey) return;

    const targetMinutes = (notifySettings.hour * 60) + notifySettings.minute;
    const nowMinutes = (now.getHours() * 60) + now.getMinutes();

    if (nowMinutes >= targetMinutes) {
        localStorage.setItem(STORAGE_KEYS.lastReminderDate, todayKey);
        sendAppNotification(notifySettings.title, notifySettings.message).catch(() => {});
    }
}

async function initializeNotifications() {

    const shortcutBtn = document.getElementById("notifications-shortcut");
    if (shortcutBtn) {
        shortcutBtn.addEventListener("click", () => {
            navigateTo("profile");
            setTimeout(() => {
                document.getElementById("notifications-card")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }, 80);
        });
    }

    const nativePlugin = getNativeNotificationsPlugin();
    if (nativePlugin) {
        try {
            const state = await nativePlugin.getSettings();
            notifySettings = { ...DEFAULT_NOTIFY_SETTINGS, ...state };
            renderPermissionBanner(Boolean(state?.permissionGranted));
        } catch {
            notifySettings = loadWebNotifySettings();
            renderPermissionBanner(false);
        }
    } else {
        notifySettings = loadWebNotifySettings();
        renderPermissionBanner(getWebNotificationPermission());
    }

    fillNotificationForm();
    await refreshToneList();

    document.getElementById("tone-search-input")?.addEventListener("input", event => {
        renderToneList(event.target.value);
    });

    document.getElementById("request-notify-permission-btn")?.addEventListener("click", async () => {
        const granted = await requestNotificationPermissionFlow();
        showToast(
            granted
                ? "Permiso de notificaciones activado."
                : "Permiso denegado. Puedes habilitarlo en Ajustes."
        );
    });

    document.getElementById("preview-tone-btn")?.addEventListener("click", () => {
        if (notifySettings.toneUri === "silent") {
            showToast("El tono actual está en silencio.");
            return;
        }
        playTonePreview(notifySettings.toneUri);
    });

    document.getElementById("pick-system-tone-btn")?.addEventListener("click", async () => {
        if (nativePlugin) {
            try {
                const picked = await nativePlugin.pickSystemTone({
                    currentUri: notifySettings.toneUri
                });
                if (!picked?.cancelled) {
                    notifySettings.toneUri = picked.uri || "";
                    notifySettings.toneTitle = picked.title || "Predeterminado del teléfono";
                    await refreshToneList();
                    showToast(`Tono seleccionado: ${notifySettings.toneTitle}`);
                }
            } catch {
                showToast("No se pudo abrir el selector de tonos del sistema.");
            }
            return;
        }

        document.getElementById("web-audio-file-input")?.click();
    });

    const webAudioInput = document.getElementById("web-audio-file-input");

    document.getElementById("pick-audio-file-btn")?.addEventListener("click", async () => {
        if (nativePlugin) {
            try {
                const picked = await nativePlugin.pickAudioFile();
                if (!picked?.cancelled) {
                    notifySettings.toneUri = picked.uri || "";
                    notifySettings.toneTitle = picked.title || "Audio personalizado";
                    await refreshToneList();
                    showToast(`Audio importado: ${notifySettings.toneTitle}`);
                }
            } catch {
                showToast("No se pudo importar el audio del teléfono.");
            }
            return;
        }

        webAudioInput?.click();
    });

    webAudioInput?.addEventListener("change", async event => {
        const file = event.target.files?.[0];
        if (!file) return;
        const cleanName = file.name.replace(/\.[^.]+$/, "");
        try {
            await saveWebCustomToneBlob(file, cleanName);
            notifySettings.toneUri = "web:custom";
            notifySettings.toneTitle = `Audio del teléfono: ${cleanName}`;
            saveWebNotifySettings(notifySettings);
            await refreshToneList();
            playTonePreview("web:custom");
            showToast(`Tono guardado: ${cleanName}`);
        } catch {
            showToast("No se pudo guardar el audio seleccionado.");
        }
        webAudioInput.value = "";
    });

    document.getElementById("save-notifications-btn")?.addEventListener("click", async () => {
        readNotificationFormValues();

        if (notifySettings.enabled) {
            await requestNotificationPermissionFlow();
        }

        if (nativePlugin) {
            try {
                const res = await nativePlugin.saveAndSchedule(notifySettings);
                renderPermissionBanner(Boolean(res?.permissionGranted));
            } catch {
                showToast("Error al guardar notificaciones.");
                return;
            }
        } else {
            saveWebNotifySettings(notifySettings);
        }

        showToast(
            notifySettings.enabled
                ? `Recordatorio guardado (${String(notifySettings.hour).padStart(2, "0")}:${String(notifySettings.minute).padStart(2, "0")}).`
                : "Configuración de notificaciones guardada."
        );
    });

    document.getElementById("test-notification-btn")?.addEventListener("click", async () => {
        readNotificationFormValues();
        const granted = await requestNotificationPermissionFlow();

        if (nativePlugin) {
            if (!granted) {
                showToast("Concede permiso de notificaciones para probar.");
                return;
            }
            await nativePlugin.saveAndSchedule(notifySettings);
        } else {
            saveWebNotifySettings(notifySettings);
        }

        try {
            await sendAppNotification(
                notifySettings.title,
                notifySettings.message
            );
            showToast("Notificación de prueba enviada.");
        } catch {
            showToast("No se pudo enviar la notificación de prueba.");
        }
    });

    if (!nativePlugin) {
        checkWebDailyReminder();
        setInterval(checkWebDailyReminder, 30000);
    }
}


/* =====================================================
   16. DYNAMIC ISLAND & REST TIMER
===================================================== */

let restTimerInterval = null;
let restRemainingSeconds = 0;

function initializeDynamicIsland() {

    const island = document.getElementById("dynamic-island");
    const toggleBtn = document.getElementById("di-toggle-btn");
    const collapseBtn = document.getElementById("di-collapse-btn");

    toggleBtn?.addEventListener("click", () => {
        island?.classList.add("expanded");
    });

    collapseBtn?.addEventListener("click", event => {
        event.stopPropagation();
        island?.classList.remove("expanded");
    });

    document.addEventListener("click", event => {
        if (island?.classList.contains("expanded") && !island.contains(event.target)) {
            island.classList.remove("expanded");
        }
    });

    document.getElementById("di-rest-60-btn")?.addEventListener("click", () => {
        startRestTimer(60, "Descanso activo");
    });

    document.getElementById("di-rest-90-btn")?.addEventListener("click", () => {
        startRestTimer(90, "Descanso activo");
    });

    document.getElementById("di-stop-timer-btn")?.addEventListener("click", () => {
        stopRestTimer();
    });

    refreshDynamicIslandIdle();
}

function refreshDynamicIslandIdle() {

    if (restTimerInterval) return;

    const level = Math.floor(totalXP / 100) + 1;
    updateDynamicIsland({
        compactText: `BEETLO · Nv ${level}`,
        compactBadge: `${totalXP} XP`,
        eyebrow: "ISLA DINÁMICA",
        title: `Nivel ${level} · ${getLevelName(level)}`,
        subtitle: "Toca un descanso rápido o abre una rutina guiada para seguir en vivo."
    });
}

function updateDynamicIsland({ compactText, compactBadge, eyebrow, title, subtitle, expandBrief = false }) {

    const island = document.getElementById("dynamic-island");
    if (!island) return;

    if (compactText !== undefined) {
        const el = document.getElementById("di-compact-text");
        if (el) el.textContent = compactText;
    }
    if (compactBadge !== undefined) {
        const el = document.getElementById("di-compact-badge");
        if (el) el.textContent = compactBadge;
    }
    if (eyebrow !== undefined) {
        const el = document.getElementById("di-exp-eyebrow");
        if (el) el.textContent = eyebrow;
    }
    if (title !== undefined) {
        const el = document.getElementById("di-exp-title");
        if (el) el.textContent = title;
    }
    if (subtitle !== undefined) {
        const el = document.getElementById("di-exp-subtitle");
        if (el) el.textContent = subtitle;
    }

    island.classList.add("morphing");
    setTimeout(() => island.classList.remove("morphing"), 280);

    if (expandBrief) {
        island.classList.add("expanded");
        setTimeout(() => {
            if (!restTimerInterval) island.classList.remove("expanded");
        }, 3200);
    }
}

function startRestTimer(seconds, label = "Descanso activo") {

    clearInterval(restTimerInterval);
    restRemainingSeconds = Math.max(1, Number(seconds) || 60);

    const stopBtn = document.getElementById("di-stop-timer-btn");
    if (stopBtn) stopBtn.hidden = false;

    const nativePlugin = getNativeNotificationsPlugin();
    if (nativePlugin?.startLiveIsland) {
        nativePlugin.startLiveIsland({
            title: label,
            body: `Descanso en curso (${restRemainingSeconds}s)`,
            durationSeconds: restRemainingSeconds
        }).catch(() => {});
    }

    const tick = () => {
        const mins = Math.floor(restRemainingSeconds / 60);
        const secs = String(restRemainingSeconds % 60).padStart(2, "0");
        const formatted = `${mins}:${secs}`;

        updateDynamicIsland({
            compactText: label,
            compactBadge: formatted,
            eyebrow: "TEMPORIZADOR EN VIVO",
            title: `${label} · ${formatted}`,
            subtitle: "Recupera el aliento. La isla dinámica te avisará al terminar."
        });

        if (restRemainingSeconds <= 0) {
            clearInterval(restTimerInterval);
            restTimerInterval = null;
            if (stopBtn) stopBtn.hidden = true;
            if (nativePlugin?.stopLiveIsland) {
                nativePlugin.stopLiveIsland().catch(() => {});
            }
            sendAppNotification("¡Descanso terminado!", "Es momento de tu siguiente serie en BEETLO.").catch(() => {});
            refreshDynamicIslandIdle();
            return;
        }
        restRemainingSeconds -= 1;
    };

    tick();
    restTimerInterval = setInterval(tick, 1000);
}

function stopRestTimer() {

    clearInterval(restTimerInterval);
    restTimerInterval = null;
    restRemainingSeconds = 0;

    const stopBtn = document.getElementById("di-stop-timer-btn");
    if (stopBtn) stopBtn.hidden = true;

    const nativePlugin = getNativeNotificationsPlugin();
    if (nativePlugin?.stopLiveIsland) {
        nativePlugin.stopLiveIsland().catch(() => {});
    }

    refreshDynamicIslandIdle();
}
