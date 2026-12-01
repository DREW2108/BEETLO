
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
    initializeTheme();
    initializeNavigation();
    initializeThemePanel();
    initializePWA();
    initializeNotifications();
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
        const previousLevel = Math.floor(totalXP / 100) + 1;
        totalXP += 10;
        const newLevel = Math.floor(totalXP / 100) + 1;

        saveXP();

        form.reset();

        document.getElementById("exercise-sets").value = 3;
        document.getElementById("exercise-reps").value = 10;
        document.getElementById("exercise-date").value =
            localDateString();

        renderEverything();

        showToast("¡Entrenamiento registrado! +10 XP 🪲");

        if (newLevel > previousLevel) {
            notifyLevelUp(newLevel);
        }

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
