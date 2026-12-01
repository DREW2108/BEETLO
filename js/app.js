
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
    customColor: "beetlo_custom_color",
    xp: "beetlo_xp"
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
    initializeTheme();
    initializeNavigation();
    initializeThemePanel();
    initializePWA();
    initializeOnboarding();
    initializeWorkoutForm();
    initializeProfileForm();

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

    document.getElementById("exercise-date").value =
        localDateString();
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

    document.getElementById("theme-panel").classList.remove("open");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* =====================================================
   06. THEME SYSTEM
===================================================== */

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


function applyTheme(theme, silent = false) {

    const validThemes = [
        "gold",
        "white",
        "purple",
        "blue",
        "green",
        "pink",
        "orange",
        "neongold"
    ];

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

}


/* =====================================================
   07. WORKOUT REGISTRATION
===================================================== */

function initializeWorkoutForm() {

    const form = document.getElementById("workout-form");

    form.addEventListener("submit", event => {

        event.preventDefault();

        const exercise = document.getElementById("exercise-name").value;

        const sets = Number(
            document.getElementById("exercise-sets").value
        );

        const reps = Number(
            document.getElementById("exercise-reps").value
        );

        const duration = Number(
            document.getElementById("exercise-duration").value || 0
        );

        const date = document.getElementById("exercise-date").value;

        const notes = document
            .getElementById("exercise-notes")
            .value.trim();

        if (!exercise || !date || sets < 1 || reps < 0 || duration < 0) {

            showToast("Completa correctamente los datos.");
            return;

        }

        const record = {

            id: generateId(),

            exercise,
            sets,
            reps,
            duration,
            date,
            notes,

            createdAt: new Date().toISOString()

        };

        workouts.unshift(record);

        saveWorkouts();

        // Reward XP for each recorded exercise
        totalXP += 10;

        saveXP();

        form.reset();

        document.getElementById("exercise-sets").value = 3;
        document.getElementById("exercise-reps").value = 10;
        document.getElementById("exercise-date").value =
            localDateString();

        renderEverything();

        showToast("¡Entrenamiento registrado! +10 XP 🪲");

    });

}


/* =====================================================
   08. HISTORY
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
        .map(createActivityHTML)
        .join("");

}


function createActivityHTML(item) {

    const total = Number(item.sets) * Number(item.reps);

    return `
        <article class="activity-item">

            <div class="activity-icon">✦</div>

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

        </article>
    `;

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
   12. PROFILE
===================================================== */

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

}


function initializeProfileForm() {

    const form = document.getElementById("profile-form");

    form.addEventListener("submit", event => {

        event.preventDefault();

        profile = {

            ...profile,

            name: document.getElementById("profile-name").value.trim(),

            weight: Number(
                document.getElementById("profile-weight").value
            ),

            height: Number(
                document.getElementById("profile-height").value
            ),

            age: Number(
                document.getElementById("profile-age").value
            ),

            goal: document.getElementById("profile-goal").value,

            level: document.getElementById("profile-level").value

        };

        saveProfile();

        showApplication();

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
   14. PWA & MOBILE INSTALLATION
===================================================== */

let deferredInstallPrompt = null;

function isStandaloneApp() {

    return Boolean(
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true ||
        window.Capacitor?.isNativePlatform?.()
    );
}

function initializePWA() {

    const topbarInstallBtn = document.getElementById("install-app-btn");
    const profileInstallBtn = document.getElementById("profile-install-btn");
    const installStatus = document.getElementById("app-install-status");
    const installModal = document.getElementById("install-modal");
    const closeInstallModal = document.getElementById("close-install-modal");

    if (
        "serviceWorker" in navigator &&
        (window.location.protocol === "https:" || window.location.protocol === "http:")
    ) {
        navigator.serviceWorker.register("./sw.js").catch(() => {
            // Service worker registration skipped in unsupported environments
        });
    }

    const updateInstallUI = () => {

        if (isStandaloneApp()) {
            if (topbarInstallBtn) topbarInstallBtn.hidden = true;
            if (profileInstallBtn) profileInstallBtn.hidden = true;
            if (installStatus) {
                installStatus.textContent =
                    "BEETLO ya está ejecutándose como aplicación instalada en tu teléfono.";
            }
            return;
        }

        const isMobileViewport = window.matchMedia("(max-width: 900px)").matches;
        if (topbarInstallBtn) {
            topbarInstallBtn.hidden = !(deferredInstallPrompt || isMobileViewport);
        }
    };

    const triggerInstall = async () => {

        if (deferredInstallPrompt) {
            deferredInstallPrompt.prompt();
            const choice = await deferredInstallPrompt.userChoice;
            deferredInstallPrompt = null;
            updateInstallUI();

            if (choice.outcome === "accepted") {
                showToast("Instalando BEETLO en tu dispositivo.");
            }
            return;
        }

        if (installModal) {
            installModal.classList.add("open");
        }
    };

    window.addEventListener("beforeinstallprompt", event => {
        event.preventDefault();
        deferredInstallPrompt = event;
        updateInstallUI();
    });

    window.addEventListener("appinstalled", () => {
        deferredInstallPrompt = null;
        updateInstallUI();
        showToast("BEETLO instalada en tu dispositivo.");
    });

    if (topbarInstallBtn) {
        topbarInstallBtn.addEventListener("click", triggerInstall);
    }

    if (profileInstallBtn) {
        profileInstallBtn.addEventListener("click", triggerInstall);
    }

    if (closeInstallModal && installModal) {
        closeInstallModal.addEventListener("click", () => {
            installModal.classList.remove("open");
        });

        installModal.addEventListener("click", event => {
            if (event.target === installModal) {
                installModal.classList.remove("open");
            }
        });
    }

    updateInstallUI();
}
