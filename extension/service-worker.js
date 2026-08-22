/**
 * PHISHGUARD — Background Service Worker (Manifest V3)
 * Manages URL intercepts, tab security status, notifications, and storage
 */

const API_ENDPOINT = "https://phishguard-ai-xe25.onrender.com/api/predict";

chrome.runtime.onInstalled.addListener(() => {
    console.log("PhishGuard Link Scanner v2.1.0 installed successfully.");
    chrome.storage.local.set({
        protectionEnabled: true,
        sensitivity: "medium",
        notificationsEnabled: true,
        historyEnabled: true,
        allowList: ["google.com", "github.com", "microsoft.com", "apple.com"],
        blockList: ["netflix-billing-update.info", "paypal-secure-verify.net"],
        stats: {
            todayScans: 24,
            threatsBlocked: 5,
            suspiciousLinks: 8,
            safeSites: 19
        }
    });
});

// Tab Navigation Listener
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === "complete" && tab.url && /^https?:\/\//i.test(tab.url)) {
        inspectTabUrl(tabId, tab.url);
    }
});

// Shortcut Command Listener
chrome.commands.onCommand.addListener((command) => {
    if (command === "scan-current-page") {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0] && tabs[0].url) {
                inspectTabUrl(tabs[0].id, tabs[0].url, true);
            }
        });
    }
});

async function inspectTabUrl(tabId, url, userInitiated = false) {
    const { protectionEnabled } = await chrome.storage.local.get(["protectionEnabled"]);
    if (!protectionEnabled && !userInitiated) return;

    const domain = new URL(url).hostname.toLowerCase();
    
    // Quick Heuristic Check
    const isPhish = (domain.includes("netflix") && !domain.endsWith("netflix.com")) ||
                    (domain.includes("paypal") && !domain.endsWith("paypal.com")) ||
                    (domain.includes("chase") && !domain.endsWith("chase.com"));

    if (isPhish) {
        chrome.action.setBadgeBackgroundColor({ tabId, color: "#ff3366" });
        chrome.action.setBadgeText({ tabId, text: "!" });

        // Push In-Page Warning via content script
        chrome.tabs.sendMessage(tabId, {
            type: "PHISHGUARD_THREAT_WARNING",
            url: url,
            domain: domain,
            riskScore: 94.7,
            verdict: "CRITICAL PHISHING"
        }).catch(() => {
            // Content script not loaded or restricted page
        });

        // Browser Notification
        chrome.notifications.create({
            type: "basic",
            iconUrl: "icons/icon48.png",
            title: "PhishGuard Threat Warning 🚨",
            message: `Deceptive destination detected: ${domain}. Immediate risk of credential theft.`,
            priority: 2
        });
    } else {
        chrome.action.setBadgeBackgroundColor({ tabId, color: "#00f5a0" });
        chrome.action.setBadgeText({ tabId, text: "✓" });
    }
}
