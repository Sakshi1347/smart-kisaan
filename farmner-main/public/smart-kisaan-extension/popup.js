document.getElementById("fillBtn").addEventListener("click", async () => {
  const statusEl = document.getElementById("status");
  statusEl.textContent = "Injecting data into active tab...";

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    statusEl.textContent = "Error: No active tab found.";
    return;
  }

  chrome.storage.local.get(["smartKisaanCurrentFarmer"], (res) => {
    const data = res?.smartKisaanCurrentFarmer || {};
    chrome.tabs.sendMessage(tab.id, { action: "FILL_GOV_FORM", data }, (response) => {
      if (chrome.runtime.lastError) {
        statusEl.textContent = "Please make sure you are on pmkisan.gov.in!";
      } else {
        statusEl.textContent = "✅ Form fields successfully populated!";
      }
    });
  });
});

document.getElementById("openPortalBtn").addEventListener("click", () => {
  chrome.tabs.create({ url: "https://pmkisan.gov.in/RegistrationFormupdated.aspx" });
});
