// Smart Kisaan Government Portal Content Script (Manifest V3)
// 100% Silent & Non-Intrusive Engine (No automatic popups, no audio on load)
(function () {
  // 0. Safety Guard: Never run on Smart Kisaan itself (localhost / 127.0.0.1)
  const isSmartKisaanApp =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  if (isSmartKisaanApp) {
    // Clear any stale cached farmer data to prevent accidental autofill triggers
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      chrome.storage.local.remove(["smartKisaanCurrentFarmer"]);
    }
    try {
      localStorage.removeItem("smart_kisaan_latest_payload");
    } catch (e) {}

    // Immediate exit: zero popups, zero speech, zero DOM interference on the website
    return;
  }

  function parseHashParams() {
    const hash = window.location.hash.substring(1);
    if (!hash) return null;
    try {
      const params = new URLSearchParams(hash);
      const skDataParam = params.get("sk_data");
      if (skDataParam) {
        try {
          return JSON.parse(skDataParam);
        } catch (err) {
          console.warn("Could not JSON.parse sk_data param", err);
        }
      }
      const data = {};
      for (const [key, value] of params.entries()) {
        data[key.replace(/^sk_/, "")] = decodeURIComponent(value);
      }
      return Object.keys(data).length > 0 ? data : null;
    } catch (e) {
      return null;
    }
  }

  function setFieldValue(selectors, val) {
    if (!val) return false;
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) {
        if (el.tagName === "SELECT") {
          for (let opt of el.options) {
            if (
              opt.text.toLowerCase().includes(val.toLowerCase()) ||
              opt.value.toLowerCase() === val.toLowerCase()
            ) {
              el.value = opt.value;
              el.dispatchEvent(new Event("change", { bubbles: true }));
              return true;
            }
          }
        } else {
          el.value = val;
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }
      }
    }
    return false;
  }

  // Purely silent DOM population for official government scheme forms
  function executeAutoFill(data) {
    if (!data) return;

    // Stage 1: Aadhaar
    const aadhaarVal = data.aadhaar || data.Aadhaar_Number || data.aadhaarNumber;
    setFieldValue(
      [
        "#txtsrch",
        "input[name*='txtsrch' i]",
        "#txtAadhaarNo",
        "#txtUid",
        "input[name*='aadhaar' i]",
      ],
      aadhaarVal
    );

    // Stage 1: Mobile
    const mobileVal = data.mobile || data.Mobile_Number || data.mobileNumber;
    setFieldValue(
      [
        "#ContentPlaceHolder1_txtMobileNo",
        "input[name*='txtMobileNo' i]",
        "#txtMobileNo",
        "input[name*='mobile' i]",
      ],
      mobileVal
    );

    // Stage 1: State
    const stateVal = data.state || data.State;
    setFieldValue(
      [
        "#ddlState",
        "#ContentPlaceHolder1_ddlState",
        "select[name*='state' i]",
      ],
      stateVal
    );

    // Stage 2: Detailed Revenue / Land Form Fields (if present)
    setFieldValue(
      ["#txtFarmerName", "input[name*='name' i]"],
      data.name || data.Applicant_Name
    );
    setFieldValue(
      ["#ddlDistrict", "select[name*='district' i]"],
      data.district || data.District
    );
    setFieldValue(
      ["#ddlSubDistrict", "select[name*='subDistrict' i]"],
      data.subDistrict || data.Sub_District
    );
    setFieldValue(
      ["#ddlBlock", "select[name*='block' i]"],
      data.subDistrict || data.Sub_District
    );
    setFieldValue(
      ["#ddlVillage", "select[name*='village' i]"],
      data.village || data.Village
    );
    setFieldValue(
      ["#ddlCategory", "select[name*='category' i]"],
      data.category || data.Social_Category
    );
    setFieldValue(
      ["#ddlFarmerType", "select[name*='farmerType' i]"],
      data.farmerType || data.Farmer_Type
    );
    setFieldValue(
      ["#txtKhataNo", "input[name*='khata' i]"],
      data.khata || data.Khata_Number
    );
    setFieldValue(
      ["#txtKhasraNo", "input[name*='khasra' i]"],
      data.khasra || data.Khasra_Number
    );
    setFieldValue(
      ["#txtArea", "input[name*='area' i]"],
      data.area || data.Land_Area
    );

    // Focus on Captcha input smoothly if present
    const captcha =
      document.querySelector("#ContentPlaceHolder1_txtcaptcha") ||
      document.querySelector("input[name*='captcha' i]");
    if (captcha) {
      captcha.scrollIntoView({ behavior: "smooth", block: "center" });
      captcha.focus();
    }
  }

  // Setup MutationObserver to silently populate Stage 2 when it appears after OTP verification
  function setupStage2Observer(data) {
    if (!data) return;
    const observer = new MutationObserver(() => {
      const khataInput = document.querySelector("#txtKhataNo") || document.querySelector("input[name*='khata' i]");
      if (khataInput && !khataInput.value) {
        executeAutoFill(data);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // 1. Silent autofill ONLY if URL contains active submission hash parameters (#sk_data)
  const hashData = parseHashParams();
  if (hashData) {
    setTimeout(() => {
      executeAutoFill(hashData);
      setupStage2Observer(hashData);
    }, 400);
  }

  // 2. Direct user trigger via Extension Popup (User explicitly clicks "Auto-Fill")
  if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === "FILL_GOV_FORM") {
        executeAutoFill(request.data);
        setupStage2Observer(request.data);
        sendResponse({ status: "success" });
      }
    });
  }
})();
