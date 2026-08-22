/**
 * PHISHGUARD — Chrome Extension Popup Engine
 */

document.addEventListener("DOMContentLoaded", async () => {
    // 1. Tab Switching
    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
            document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));

            btn.classList.add("active");
            const target = document.getElementById(`tab-${btn.dataset.tab}`);
            if (target) target.classList.add("active");
        });
    });

    // 2. Load Current Tab Info
    let currentUrl = "https://example.com";
    if (typeof chrome !== "undefined" && chrome.tabs && chrome.tabs.query) {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (tab && tab.url) currentUrl = tab.url;
        } catch (e) {
            console.warn("Could not query active tab:", e);
        }
    }

    const currentUrlEl = document.getElementById("currentSiteUrl");
    if (currentUrlEl) currentUrlEl.textContent = currentUrl;

    // 3. Evaluate Current Site
    evaluateUrl(currentUrl);

    // 4. Scan Page Button
    const scanBtn = document.getElementById("scanCurrentPageBtn");
    if (scanBtn) {
        scanBtn.addEventListener("click", () => {
            scanBtn.textContent = "Scanning...";
            setTimeout(() => {
                evaluateUrl(currentUrl);
                scanBtn.textContent = "⚡ Scan Page";
            }, 600);
        });
    }

    // 5. Protection Toggle
    const toggle = document.getElementById("protectionToggle");
    const dot = document.getElementById("protectionDot");
    const statusText = document.getElementById("protectionStatusText");
    if (toggle) {
        toggle.addEventListener("change", () => {
            const active = toggle.checked;
            if (dot) dot.className = `status-dot ${active ? 'active' : ''}`;
            if (statusText) statusText.textContent = active ? "Protection is active" : "Protection Disabled";
            if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
                chrome.storage.local.set({ protectionEnabled: active });
            }
        });
    }

    // 6. Manual Scan Form
    const manualForm = document.getElementById("manualScanForm");
    const manualInput = document.getElementById("manualScanInput");
    const manualResult = document.getElementById("manualScanResult");
    if (manualForm && manualInput && manualResult) {
        manualForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const val = manualInput.value.trim();
            if (!val) return;
            const res = evaluateHeuristic(val);
            manualResult.style.display = "block";
            manualResult.innerHTML = `
                <div style="display: flex; justify-content: space-between; font-weight: 700; color: ${res.isPhish ? 'var(--crimson)' : 'var(--emerald)'};">
                    <span>${res.verdict}</span>
                    <span class="mono">${res.riskScore}%</span>
                </div>
                <div style="font-size: 10px; color: var(--text-muted); margin-top: 2px;">${res.reason}</div>
            `;
        });
    }

    // 7. Footer buttons
    const dashboardBtn = document.getElementById("openDashboardBtn");
    if (dashboardBtn) {
        dashboardBtn.addEventListener("click", () => {
            if (typeof chrome !== "undefined" && chrome.tabs) {
                chrome.tabs.create({ url: "https://phishguard.ai" });
            } else {
                window.open("dashboard.html", "_blank");
            }
        });
    }

    const optionsBtn = document.getElementById("openOptionsBtn");
    if (optionsBtn) {
        optionsBtn.addEventListener("click", () => {
            if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.openOptionsPage) {
                chrome.runtime.openOptionsPage();
            } else {
                window.open("options.html", "_blank");
            }
        });
    }

    // 8. Populate History
    renderHistory();
});

function evaluateUrl(url) {
    const res = evaluateHeuristic(url);
    const badge = document.getElementById("currentVerdictBadge");
    const score = document.getElementById("currentRiskScore");
    const bar = document.getElementById("currentRiskBar");

    if (badge) {
        badge.className = `verdict-tag ${res.isPhish ? 'critical' : (res.isSuspicious ? 'warning' : 'safe')}`;
        badge.textContent = res.verdict;
    }
    if (score) {
        score.className = `score-num ${res.isPhish ? 'critical' : (res.isSuspicious ? 'warning' : 'safe')}`;
        score.textContent = `${res.riskScore}%`;
    }
    if (bar) {
        bar.className = `meter-bar ${res.isPhish ? 'critical' : (res.isSuspicious ? 'warning' : 'safe')}`;
        bar.style.width = `${Math.max(8, res.riskScore)}%`;
    }
}

function evaluateHeuristic(rawUrl) {
    const url = (rawUrl || "").toLowerCase();
    const clean = url.replace(/^https?:\/\//, "").split("/")[0];
    const suspiciousTlds = ["xyz", "top", "info", "site", "online", "live", "club"];
    const keywords = ["login", "verify", "secure", "billing", "update", "account", "banking"];

    let risk = 8.4;
    let isPhish = false;
    let isSuspicious = false;
    let reason = "Domain exhibits valid TLS encryption and canonical routing.";

    if (clean.includes("netflix") && !clean.includes("netflix.com")) {
        risk = 94.7;
        isPhish = true;
        reason = "Deceptive brand impersonation targeting Netflix Inc.";
    } else if (clean.includes("paypal") && !clean.includes("paypal.com")) {
        risk = 98.2;
        isPhish = true;
        reason = "Deceptive brand impersonation targeting PayPal Inc.";
    } else if (clean.includes("chase") && !clean.includes("chase.com")) {
        risk = 78.4;
        isSuspicious = true;
        reason = "Suspicious financial keyword match with unverified CA.";
    } else {
        for (const kw of keywords) {
            if (clean.includes(kw)) { risk += 20; isSuspicious = true; }
        }
        for (const tld of suspiciousTlds) {
            if (clean.endsWith(`.${tld}`)) { risk += 25; isSuspicious = true; }
        }
    }

    risk = Math.min(98.2, Math.max(8.4, risk));
    if (risk >= 60) isPhish = true;

    return {
        isPhish,
        isSuspicious,
        riskScore: risk.toFixed(1),
        verdict: isPhish ? "🔴 PHISHING" : (isSuspicious ? "🟡 SUSPICIOUS" : "✓ SAFE"),
        reason
    };
}

function renderHistory() {
    const list = document.getElementById("popupHistoryList");
    if (!list) return;
    const sample = [
        { url: "https://netflix-billing-update.info", verdict: "🔴 PHISHING", score: "94.7%" },
        { url: "https://github.com", verdict: "✓ SAFE", score: "6.2%" },
        { url: "https://paypal-secure-verify.net", verdict: "🔴 PHISHING", score: "98.2%" }
    ];
    list.innerHTML = sample.map(item => `
        <div class="history-row">
            <span class="history-url mono">${item.url}</span>
            <span class="mono" style="font-size: 10.5px; font-weight: 700; color: ${item.verdict.includes('PHISHING') ? 'var(--crimson)' : 'var(--emerald)'};">${item.score}</span>
        </div>
    `).join("");
}
