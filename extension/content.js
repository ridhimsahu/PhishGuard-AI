/**
 * PHISHGUARD — Content Script
 * Scans on-page links and displays in-page zero-day threat warning banner
 */

// Listen for background threat warnings
chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "PHISHGUARD_THREAT_WARNING") {
        injectThreatBanner(msg);
    }
});

function injectThreatBanner(msg) {
    if (document.getElementById("phishguard-threat-banner-overlay")) return;

    const overlay = document.createElement("div");
    overlay.id = "phishguard-threat-banner-overlay";
    overlay.innerHTML = `
        <div class="phishguard-banner-card">
            <div class="phishguard-banner-header">
                <span class="phishguard-shield-pulse">🛡️</span>
                <div>
                    <h3>PHISHGUARD CRITICAL SECURITY WARNING</h3>
                    <p>Deceptive Phishing Destination Intercepted</p>
                </div>
            </div>
            <div class="phishguard-banner-body">
                <p>This website (<strong>${escapeHtml(msg.domain)}</strong>) has been flagged by PhishGuard AI with a <strong>${msg.riskScore}% Phishing Probability</strong>.</p>
                <p>Entering passwords, payment details, or personal data on this site puts you at extreme risk of credential theft.</p>
            </div>
            <div class="phishguard-banner-actions">
                <button id="phishguard-btn-back" class="phishguard-btn-danger">← Leave This Site Immediately</button>
                <button id="phishguard-btn-ignore" class="phishguard-btn-secondary">Proceed Anyway (Unsafe)</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById("phishguard-btn-back").addEventListener("click", () => {
        window.history.back();
    });

    document.getElementById("phishguard-btn-ignore").addEventListener("click", () => {
        overlay.remove();
    });
}

function escapeHtml(str) {
    if (!str) return "";
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
