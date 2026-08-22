/**
 * PHISHGUARD — Chrome Extension Options Logic
 */

document.addEventListener("DOMContentLoaded", () => {
    const realtimeToggle = document.getElementById("optRealtimeToggle");
    const notifToggle = document.getElementById("optNotifToggle");
    const sensitivitySelect = document.getElementById("optSensitivitySelect");
    const allowListArea = document.getElementById("optAllowList");
    const blockListArea = document.getElementById("optBlockList");
    const saveBtn = document.getElementById("optSaveBtn");
    const saveStatus = document.getElementById("optSaveStatus");

    // Load current settings
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get([
            "protectionEnabled",
            "sensitivity",
            "notificationsEnabled",
            "allowList",
            "blockList"
        ], (res) => {
            if (realtimeToggle && res.protectionEnabled !== undefined) realtimeToggle.checked = res.protectionEnabled;
            if (notifToggle && res.notificationsEnabled !== undefined) notifToggle.checked = res.notificationsEnabled;
            if (sensitivitySelect && res.sensitivity) sensitivitySelect.value = res.sensitivity;
            if (allowListArea && res.allowList) allowListArea.value = res.allowList.join("\n");
            if (blockListArea && res.blockList) blockListArea.value = res.blockList.join("\n");
        });
    }

    // Save changes
    if (saveBtn) {
        saveBtn.addEventListener("click", () => {
            const allowList = (allowListArea ? allowListArea.value : "").split("\n").map(s => s.trim()).filter(Boolean);
            const blockList = (blockListArea ? blockListArea.value : "").split("\n").map(s => s.trim()).filter(Boolean);
            const sensitivity = sensitivitySelect ? sensitivitySelect.value : "medium";
            const protectionEnabled = realtimeToggle ? realtimeToggle.checked : true;
            const notificationsEnabled = notifToggle ? notifToggle.checked : true;

            if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
                chrome.storage.local.set({
                    protectionEnabled,
                    sensitivity,
                    notificationsEnabled,
                    allowList,
                    blockList
                }, () => {
                    if (saveStatus) {
                        saveStatus.textContent = "✓ Settings saved successfully!";
                        setTimeout(() => { saveStatus.textContent = ""; }, 2500);
                    }
                });
            } else {
                if (saveStatus) {
                    saveStatus.textContent = "✓ Local preferences updated!";
                    setTimeout(() => { saveStatus.textContent = ""; }, 2500);
                }
            }
        });
    }
});
