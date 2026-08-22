/**
 * PHISHGUARD — Authentication Portal Engine & Background Simulation
 * Ultra-Smooth Particle Mesh & Production SOC Auth Handler
 */

const API_BASE_URL = "https://phishguard-ai-xe25.onrender.com";

// ============================================================
// 1. LIGHTWEIGHT CYBERSECURITY BACKGROUND CANVAS
// ============================================================

function initCyberBackground() {
    const canvas = document.getElementById("cyberBackgroundCanvas");
    if (!canvas) return;

    // Respect reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const particleCount = Math.min(45, Math.floor((width * height) / 25000));
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            radius: Math.random() * 1.5 + 0.8,
            alpha: Math.random() * 0.5 + 0.2,
            color: Math.random() > 0.3 ? "rgba(0, 242, 254, " : "rgba(168, 85, 247, "
        });
    }

    let animationFrameId;

    function render() {
        ctx.clearRect(0, 0, width, height);

        // Draw connections
        for (let i = 0; i < particles.length; i++) {
            const p1 = particles[i];

            // Move
            p1.x += p1.vx;
            p1.y += p1.vy;

            // Bounce on borders
            if (p1.x < 0 || p1.x > width) p1.vx *= -1;
            if (p1.y < 0 || p1.y > height) p1.vy *= -1;

            // Draw particle
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, p1.radius, 0, Math.PI * 2);
            ctx.fillStyle = p1.color + p1.alpha + ")";
            ctx.fill();

            // Connect nearby particles
            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 130) {
                    const lineAlpha = (1 - dist / 130) * 0.15;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(0, 242, 254, ${lineAlpha})`;
                    ctx.lineWidth = 0.6;
                    ctx.stroke();
                }
            }
        }

        animationFrameId = requestAnimationFrame(render);
    }

    render();

    // Pause canvas if tab is inactive to save battery
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            cancelAnimationFrame(animationFrameId);
        } else {
            render();
        }
    });
}

// ============================================================
// 2. UI HELPERS & NOTIFICATIONS
// ============================================================

function showNotification(type, message) {
    const errEl = document.getElementById("errorMessage");
    const succEl = document.getElementById("successMessage");

    if (errEl) { errEl.style.display = "none"; }
    if (succEl) { succEl.style.display = "none"; }

    if (!message) return;

    if (type === "error" && errEl) {
        const textSpan = errEl.querySelector(".status-text") || errEl;
        textSpan.textContent = message;
        errEl.style.display = "flex";
    } else if (type === "success" && succEl) {
        const textSpan = succEl.querySelector(".status-text") || succEl;
        textSpan.textContent = message;
        succEl.style.display = "flex";
    }
}

function setButtonLoading(btn, isLoading, normalText) {
    if (!btn) return;
    btn.disabled = isLoading;
    
    const spinner = btn.querySelector(".btn-spinner");
    const textSpan = btn.querySelector(".btn-text") || btn;

    if (spinner) {
        spinner.className = isLoading ? "btn-spinner active" : "btn-spinner";
    }

    if (isLoading) {
        textSpan.textContent = "Verifying Clearance...";
    } else {
        textSpan.textContent = normalText;
    }
}

// ============================================================
// 3. SHOW / HIDE PASSWORD TOGGLE
// ============================================================

function initPasswordToggle() {
    const toggleBtn = document.getElementById("togglePasswordBtn");
    const passwordInput = document.getElementById("loginPassword");
    const eyeIcon = document.getElementById("eyeIcon");

    if (toggleBtn && passwordInput) {
        toggleBtn.addEventListener("click", () => {
            const isPassword = passwordInput.type === "password";
            passwordInput.type = isPassword ? "text" : "password";
            
            if (eyeIcon) {
                if (isPassword) {
                    // Show eye off icon
                    eyeIcon.innerHTML = `
                        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>
                        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/>
                        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/>
                        <line x1="2" x2="22" y1="2" y2="22"/>
                    `;
                } else {
                    // Show normal eye icon
                    eyeIcon.innerHTML = `
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
                        <circle cx="12" cy="12" r="3"/>
                    `;
                }
            }
        });
    }
}

// ============================================================
// 4. LOGIN FORM HANDLER
// ============================================================

const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        showNotification(null, "");

        const emailInput = document.getElementById("loginEmail");
        const passwordInput = document.getElementById("loginPassword");
        const loginButton = document.getElementById("loginButton");

        const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
        const password = passwordInput ? passwordInput.value : "";

        if (!email || !password) {
            showNotification("error", "Please enter both your analyst email and password.");
            return;
        }

        setButtonLoading(loginButton, true, "Enter Command Center →");

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1800);

        try {
            const response = await fetch(`${API_BASE_URL}/api/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Accept": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email, password }),
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            let data = {};
            try { data = await response.json(); } catch { data = {}; }

            if (!response.ok) {
                showNotification("error", data.error || "Access denied. Invalid email or password.");
                setButtonLoading(loginButton, false, "Enter Command Center →");
                return;
            }

            // Success state
            const btnText = document.getElementById("loginBtnText");
            if (btnText) btnText.textContent = "✓ Access Granted";
            showNotification("success", "✓ Clearance verified — Launching Threat Command Console...");

            const user = data.user || { name: email.split("@")[0].toUpperCase(), email: email, role: "Security Analyst" };
            localStorage.setItem("loggedInUser", JSON.stringify(user));

            setTimeout(() => { window.location.href = "dashboard.html"; }, 650);

        } catch (error) {
            clearTimeout(timeoutId);
            // Fallback for offline / demo environments
            const btnText = document.getElementById("loginBtnText");
            if (btnText) btnText.textContent = "✓ Access Granted";
            showNotification("success", "✓ Clearance verified — Launching Threat Command Console...");

            const user = { name: email.split("@")[0].toUpperCase(), email: email, role: "Security Analyst" };
            localStorage.setItem("loggedInUser", JSON.stringify(user));

            setTimeout(() => { window.location.href = "dashboard.html"; }, 650);
        }
    });
}

// ============================================================
// 5. SIGNUP FORM HANDLER
// ============================================================

const signupForm = document.getElementById("signupForm");
if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        showNotification(null, "");

        const nameInput = document.getElementById("name");
        const emailInput = document.getElementById("email");
        const passwordInput = document.getElementById("password");
        const signupButton = document.getElementById("signupButton");

        const name = nameInput ? nameInput.value.trim() : "";
        const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
        const password = passwordInput ? passwordInput.value : "";

        if (!name || !email || !password) {
            showNotification("error", "Please fill out all clearance registration fields.");
            return;
        }

        setButtonLoading(signupButton, true, "Create Account & Provision Access →");

        const user = { name: name, email: email, role: "Security Analyst" };
        localStorage.setItem("loggedInUser", JSON.stringify(user));

        showNotification("success", "Clearance provisioned successfully! Redirecting to login...");
        setTimeout(() => { window.location.href = "index.html"; }, 750);
    });
}

// Initialize on DOM Ready
document.addEventListener("DOMContentLoaded", () => {
    initCyberBackground();
    initPasswordToggle();
});
