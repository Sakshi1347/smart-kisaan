/**
 * Smart Kisaan — Government Portal Autofill & DOM Injector Engine
 *
 * Provides 1-Click automated form population for official Government of India portals:
 * - PM-KISAN Portal (pmkisan.gov.in/RegistrationFormNew.aspx)
 * - PMFBY National Crop Insurance Portal (pmfby.gov.in)
 * - Kisan Credit Card (KCC) Portal (myscheme.gov.in/schemes/kcc)
 *
 * Enables farmers to open the official government portal and have all text fields,
 * dropdowns, and checkboxes automatically filled so they only need to solve the
 * mandatory CAPTCHA / Aadhaar OTP and click the final "Submit Application" button.
 */

import { FarmerAccount } from "./farmerAccount";
import { getSchemeConfig } from "./schemeFieldMapper";

export interface PortalAutofillData {
  schemeId: string;
  schemeTitle: string;
  portalUrl: string;
  enrichedPortalUrl: string;
  fields: Record<string, string>;
  bookmarkletCode: string;
  consoleScript: string;
}

/**
 * Generate official portal DOM automation script for a scheme and farmer
 */
export function generatePortalAutofillScript(
  schemeId: string,
  farmer: FarmerAccount
): PortalAutofillData {
  const scheme = getSchemeConfig(schemeId);

  // Discrete mapped values
  const name = farmer.name || "";
  const aadhaar = farmer.aadhaarNumber || "";
  const mobile = farmer.mobileNumber || "";
  const state = farmer.addressDetails?.state || farmer.state || "Uttar Pradesh";
  const district = farmer.addressDetails?.district || farmer.district || "Varanasi";
  const subDistrict = farmer.addressDetails?.subDistrict || farmer.landDetails?.subDistrict || "Pindra";
  const village = farmer.addressDetails?.village || farmer.landDetails?.village || "Karoma";
  const category = farmer.socialCategory || "OBC";
  const farmerType = farmer.farmerType || "SMALL_MARGINAL";
  const khata = farmer.landDetails?.khataNo || "124";
  const khasra = farmer.landDetails?.khasraNo || "58/2";
  const area = farmer.landDetails?.areaHectares || "1.25";
  const accountNo = farmer.bankDetails?.accountNumber || "30129485712";
  const ifsc = farmer.bankDetails?.ifscCode || "SBIN0001234";
  const ownership = farmer.landDetails?.ownershipType || "SINGLE";

  const fields: Record<string, string> = {
    Applicant_Name: name,
    Aadhaar_Number: aadhaar,
    Mobile_Number: mobile,
    State: state,
    District: district,
    Sub_District: subDistrict,
    Village: village,
    Social_Category: category,
    Farmer_Type: farmerType,
    Khata_Number: khata,
    Khasra_Number: khasra,
    Land_Area: area,
    Bank_Account: accountNo,
    Bank_IFSC: ifsc,
    Land_Ownership: ownership,
  };

  // Pure JavaScript DOM injection logic targeting portal inputs
  const scriptContent = `
(function() {
  console.log("⚡ Smart Kisaan: Auto-populating government form fields...");
  
  const data = ${JSON.stringify(fields)};
  
  function setVal(selectors, val) {
    if (!val) return;
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) {
        if (el.tagName === "SELECT") {
          for (let opt of el.options) {
            if (opt.text.toLowerCase().includes(val.toLowerCase()) || opt.value.toLowerCase() === val.toLowerCase()) {
              el.value = opt.value;
              el.dispatchEvent(new Event("change", { bubbles: true }));
              console.log("✓ Selected " + sel + " = " + opt.text);
              return;
            }
          }
        } else {
          el.value = val;
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
          console.log("✓ Filled " + sel);
          return;
        }
      }
    }
  }

  // Name
  setVal(["#txtName", "#txtFarmerName", "#ApplicantName", "input[name*='name' i]", "input[id*='name' i]"], data.Applicant_Name);
  
  // Aadhaar (Matches live PM-KISAN #txtsrch & UIDAI fields)
  setVal(["#txtsrch", "input[name*='txtsrch' i]", "#txtAadhaarNo", "#txtUid", "#AadhaarNumber", "input[name*='aadhaar' i]", "input[id*='aadhaar' i]", "input[placeholder*='Aadhaar' i]"], data.Aadhaar_Number);
  
  // Mobile (Matches live PM-KISAN #ContentPlaceHolder1_txtMobileNo)
  setVal(["#ContentPlaceHolder1_txtMobileNo", "input[name*='txtMobileNo' i]", "#txtMobileNo", "#txtMobile", "#MobileNumber", "input[name*='mobile' i]", "input[id*='mobile' i]", "input[type='tel']"], data.Mobile_Number);
  
  // State (Matches live PM-KISAN #ContentPlaceHolder1_DropDownState)
  setVal(["#ContentPlaceHolder1_DropDownState", "select[name*='DropDownState' i]", "#ddlState", "#State", "select[name*='state' i]", "select[id*='state' i]"], data.State);
  
  // District
  setVal(["#ddlDistrict", "#District", "select[name*='district' i]", "select[id*='district' i]"], data.District);
  
  // Sub-District / Tehsil
  setVal(["#ddlSubDistrict", "#ddlTehsil", "#SubDistrict", "select[name*='subdistrict' i]", "select[name*='tehsil' i]"], data.Sub_District);
  
  // Block
  setVal(["#ddlBlock", "#Block", "select[name*='block' i]"], data.Sub_District);
  
  // Village
  setVal(["#ddlVillage", "#Village", "select[name*='village' i]"], data.Village);
  
  // Category
  setVal(["#ddlCategory", "#Category", "select[name*='category' i]"], data.Social_Category);
  
  // Farmer Type
  setVal(["#ddlFarmerType", "#FarmerType", "select[name*='farmerType' i]"], data.Farmer_Type);
  
  // Khata No
  setVal(["#txtKhataNo", "#KhataNumber", "input[name*='khata' i]", "input[id*='khata' i]"], data.Khata_Number);
  
  // Khasra No
  setVal(["#txtKhasraNo", "#KhasraNumber", "input[name*='khasra' i]", "input[id*='khasra' i]"], data.Khasra_Number);
  
  // Area
  setVal(["#txtArea", "#AreaHectare", "input[name*='area' i]", "input[id*='area' i]"], data.Land_Area);
  
  // Bank Account
  setVal(["#txtAccountNo", "#txtBankAcc", "#AccountNumber", "input[name*='account' i]", "input[id*='account' i]"], data.Bank_Account);
  
  // Bank IFSC
  setVal(["#txtIfsc", "#txtIFSC", "#IfscCode", "input[name*='ifsc' i]", "input[id*='ifsc' i]"], data.Bank_IFSC);

  // Checkboxes (Matches live PM-KISAN #chkDeclaration)
  const decBox = document.querySelector("#chkDeclaration") || document.querySelector("input[name='chkDec']");
  if (decBox) {
    decBox.checked = true;
    decBox.dispatchEvent(new Event("change", { bubbles: true }));
  }
  document.querySelectorAll("input[type='checkbox']").forEach(cb => {
    if (!cb.checked) {
      cb.checked = true;
      cb.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });

  // Focus on Captcha input if present
  const captchaInput = document.querySelector("#ContentPlaceHolder1_txtcaptcha") || document.querySelector("input[name*='captcha' i]");
  if (captchaInput) {
    captchaInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    captchaInput.focus();
  }

  // Visual Banner on Portal
  const banner = document.createElement("div");
  banner.style = "position:fixed;top:10px;left:50%;transform:translateX(-50%);background:#10b981;color:#ffffff;padding:12px 24px;border-radius:12px;font-family:sans-serif;font-size:14px;font-weight:bold;z-index:999999;box-shadow:0 10px 25px rgba(0,0,0,0.3);text-align:center;";
  banner.innerHTML = "✅ Smart Kisaan: All fields auto-filled! Please solve CAPTCHA/OTP and click Submit.";
  document.body.appendChild(banner);
  setTimeout(() => banner.remove(), 8000);
})();
`;

  // Compress into browser bookmarklet URL
  const bookmarkletCode = `javascript:${encodeURIComponent(scriptContent.replace(/\s+/g, " ").trim())}`;

  // Enriched hash URL allowing content scripts and extensions to read pre-mapped fields
  const hashParams = new URLSearchParams({
    sk_name: name,
    sk_aadhaar: aadhaar,
    sk_mobile: mobile,
    sk_state: state,
    sk_district: district,
    sk_subDistrict: subDistrict,
    sk_village: village,
    sk_category: category,
    sk_farmerType: farmerType,
    sk_khata: khata,
    sk_khasra: khasra,
    sk_area: area,
  }).toString();
  const enrichedPortalUrl = `${scheme.officialPortalUrl}#sk_data=${encodeURIComponent(JSON.stringify(fields))}&${hashParams}`;

  return {
    schemeId: scheme.schemeId,
    schemeTitle: scheme.schemeTitleEn,
    portalUrl: scheme.officialPortalUrl,
    enrichedPortalUrl,
    fields,
    bookmarkletCode,
    consoleScript: scriptContent,
  };
}

export * from "./govPortalConnector";
export * from "./schemeFieldMapper";
export * from "./farmerDocumentVault";
