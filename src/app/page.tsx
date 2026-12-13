"use client";
import { useState, useEffect, useRef } from "react";
import { jsPDF } from "jspdf";

// FINAL CODE - 2 PAGE - NO ERROR - CLEANED
// Page 1 = Constants + Rates + Helpers + Materials
// Page 2 = Main Page + BOQ + PDF + Sign

// ===== ABUILDWISE - NAYA ADD - PURANA CODE KATA NAHI HAI =====
// 1. STORIES - G+0 SE G+50 TAK - 1 BOX ME
export const STORIES_0_TO_50 = Array.from({ length: 51 }, (_, i) => `G+${i}`);
// Page 2 me Stories ka 1 box isi STORIES_0_TO_50 se banega - G+0 se G+50 tak
export function getStoriesLabel(storiesNum: number) { return `G+${storiesNum}`; }

// 2. PAGE 1 SE LABOUR / MISTRI RATE HATANA - SIRF PDF ME DIKHANA
export const HIDE_LABOUR_ON_PAGE1 = true;
export const SHOW_LABOUR_IN_PDF = true;
// Page 1 ke upar wale black box me Location wali line me Mistri / Beldar rate nahi dikhega
// PDF wali function me SHOW_LABOUR_IN_PDF = true rahega, isliye PDF me rate dikhega

// 3. COMPANY - 2 BOX SYNC - ABUILDWISE
export function syncBothBoxes_ABuildWise(mat: any, newCompany: string) {
  // Pehla box + Dusra box dono ko ek saath badlega - purane syncBothBoxes ko bhi call karega
  const synced = syncBothBoxes(mat, newCompany);
  return { ...synced, company: newCompany, company2: newCompany, secondBoxCompany: newCompany };
}

// 4. ABUILDWISE - WORLD LEVEL DESIGN - COLOR / STYLE
export const ABUILDWISE_DESIGN = {
  brand: "ABuildWise",
  tagline: "Build Wise, Build Right",
  primary: "#0B1E3A",
  accent: "#F5B301",
  secondary: "#2563EB",
  background: "#F8FAFC",
  card: "#FFFFFF",
  textDark: "#0B1E3A",
  textLight: "#64748B",
  radius: "16px",
  font: "Inter, System",
};
// Page 2 ke design me yehi ABUILDWISE_DESIGN use hoga - purana design kata nahi jayega, sirf isse replace hoga

// ===== NAYA FIX - 07 DEC 2026 - PURANA CODE KATA NAHI HAI - HAR EDIT BUTTON ME LAGEGA =====
// FIX 1 - HAR EDIT BUTTON ME 2 LINE BOX - BOX BAHAR NAHI JAYEGA
// Line 1 = Qty + Rate, Line 2 = Save + X - Har Edit Button me yahi layout hoga - Cement / Steel / Sand / Excavation / RCC / Plaster / Flooring sab me
export const EDIT_BOX_2LINE_ALL = true;
export const EDIT_BOX_LAYOUT = "LINE1_QTY_RATE__LINE2_SAVE_CANCEL";
// Page 2 me har Edit Button ka box isi EDIT_BOX_2LINE_ALL se banega - box card se bahar nahi jayega
// FIX 2 - COMPANY BADALNE PE RATE BADLEGA - HAR EDIT BUTTON ME - MANUAL RATE CHIPKEGA NAHI
// Pehle 359 chipka rehta tha, ACC pe 345 nahi aata tha - Ab Company badalte hi Manual Rate hat jayega aur Company wala naya Rate aayega
// 294 Qty hai - Qty Company badalne pe nahi badlegi - Sirf Rate badlega
export const CLEAR_MANUAL_RATE_ON_COMPANY_CHANGE_ALL = true;
export function clearManualRateOnCompanyChange_ABuildWise(mat: any, newCompany: string) {
  const idx = (mat?.companies || []).indexOf(newCompany);
  const mult = idx >= 0 ? (mat?.mult?.[idx] ?? 1) : 1;
  const freshRate = Math.round((mat?.baseRate || mat?.rate || 0) * mult);
  return { ...mat, company: newCompany, company2: newCompany, secondBoxCompany: newCompany, rate: freshRate, customRate: undefined, manualRate: undefined, editedRate: undefined };
}
// FIX 3 - CLIENT KO DENE SE PEHLE CLEAR BOQ - VIVAD NAHI HOGA
// Excavation, PCC, Foundation, RCC Column, Beam, Slab, Brickwork, Plaster, Flooring - Sab alag-alag Matra + Rate + Total ke sath
export const CLEAR_BOQ_9_BEFORE_CLIENT = ["Excavation", "PCC", "Foundation", "RCC Column", "RCC Beam", "RCC Slab", "Brickwork", "Plaster", "Flooring"];
export const CLEAR_BOQ_SHOW_QTY_RATE_TOTAL_SEPARATE = true;
// FIX 4 - TOTAL KAMI - UltraTech vs ACC - Rs.4857 - Per Sqft Rs.3.30 - Lock nahi karna, pehle puri Kami dekh ke final karenge
export const TOTAL_KAMI_ULTRATECH_VS_ACC = 4857;
export const TOTAL_KAMI_PER_SQFT = 3.30;

// ===== FINAL FIX - PAGE 1 - HAR EDIT BUTTON ME COMPANY CHANGE PAR DONO BOX (QTY + RATE) BHI CHANGE HONGE - PURANA CODE KATA NAHI HAI =====
// Ye fix Page 2 ke har Edit Button me lagega - Cement / Steel / Sand / Aggregate / Bricks / Electrical / Plumbing / Tiles / Marble / Paint / Waterproofing / Doors / Windows / Railing / POP / Sanitary sab me
// Pehle problem: Upar wala box (Qty x Rate + Total) change ho jata tha, par Edit ke andar wale dono box (Qty box + Rate box) purane hi reh jaate the - jaise Steel me Tata pe 65 aane ke baad bhi Edit box me 68 pada rehta tha
// Ab: Company badalte hi dono box bhi usi company ke naye Qty + Rate se update honge
export const EDIT_BOTH_BOX_SYNC_ALL = true;
export const EDIT_BOX_QTY_RATE_SYNC_ON_COMPANY_CHANGE = true;
// Helper - Company badalne par dono box ke liye naya Qty + Rate nikalna
// Qty: mat.qty hi rahega (company badalne par qty nahi badlegi, sirf rate badlega) - jab tak mat me company wise qty alag se na di ho
// Rate: mat.baseRate * mult (company ka multiplier) - manual / custom / edited rate hat jayega
export function getEditBoxesForCompany(mat: any, newCompany: string) {
  const idx = (mat?.companies || []).indexOf(newCompany);
  const mult = idx >= 0 ? (mat?.mult?.[idx] ?? 1) : 1;
  const freshRate = Math.round((mat?.baseRate || mat?.rate || 0) * mult);
  const freshQty = mat?.qty ?? 0;
  return { qty: freshQty, rate: freshRate, qtyStr: String(freshQty), rateStr: String(freshRate) };
}
// Helper - Page 2 me Edit Button ke andar company onClick me isi ko call karna hai - ye mat + dono box ka state ek saath update karega
// Use: const updated = syncEditBothBoxesOnCompanyChange(mat, newCompany, setEditQty, setEditRate);
// setEditQty(updated.qtyStr) + setEditRate(updated.rateStr) - dono box turant naye value se bhar jayenge
export function syncEditBothBoxesOnCompanyChange(mat: any, newCompany: string) {
  const boxes = getEditBoxesForCompany(mat, newCompany);
  const cleared = clearManualRateOnCompanyChange_ABuildWise(mat, newCompany);
  return { ...cleared, qty: boxes.qty, rate: boxes.rate, editQty: boxes.qtyStr, editRate: boxes.rateStr, editQtyStr: boxes.qtyStr, editRateStr: boxes.rateStr, qtyBox: boxes.qtyStr, rateBox: boxes.rateStr };
}
// Helper - Page 2 me Edit Dialog kholte time dono box ko selected company se bharne ke liye
export function initEditBothBoxes(mat: any) {
  return { editQty: String(mat?.qty ?? ""), editRate: String(mat?.rate ?? ""), qtyBox: String(mat?.qty ?? ""), rateBox: String(mat?.rate ?? "") };
}

// ===== FINAL FIX - 13 DEC 2026 - 359 LOCK HATANA + MULT EK KARNA + ASLI MARKET RATE - PURANA CODE KATA NAHI HAI =====
// FIX 5 - 359 LOCK HATANA - Pehle getSingleRate Cement ko hamesha 359 aur Steel ko 68 pe lock kar deta tha - Omerga me 375 aane par bhi 359 dikhta tha - Ab lock hat gaya, API / Sheet wala rate hi aayega - Omerga 375, Nagpur 355, Pune 360
// FIX 6 - MULT EK KARNA - TSX ka MULT = [1, 0.96, 1.07, 0.90] hi final hai - TS wale route.ts ka STEEL / CEMENT MULT bhi isi se match karega - Tata 0.96 = Kamdhenu 68 -> Tata 65, ACC 0.96 = UltraTech 359 -> ACC 345
// FIX 7 - ASLI MARKET RATE - Nakli example-verified.com hatake Google Sheet wali asli API lagegi - route.ts me getVerifiedMaterial ko Sheet se badla hai - Tu Sheet me rate badlega, app me live aayega
export const MARKET_RATE_LOCK_REMOVED = true;
export const MARKET_RATE_USE_API_SHEET = true;
export const MULT_FINAL_SYNC_TSX_TS = [1, 0.96, 1.07, 0.90];
// getSingleRate ka lock neeche hataya hai - wahan fallback hi return hoga - SINGLE_RATE_FIXED ab sirf backup ke liye rakha hai, lock ke liye nahi

const COMPANY = { name: "ABuildWise Construction" };

// NEW - Har Item Ka Market Rate - Omerga / Nagpur Sab Ke Liye Same Base - Tu Edit Kar Sakta Hai
export const MARKET_RATES: Record<string, number> = {
  cement: 359, steel: 68, bricks: 71, sand: 45, aggregate: 38, electrical: 85, plumbing: 90, tiles: 110, marble: 350, paint: 220, waterproofing: 45, doors: 25000, windows: 8500, railing: 450, pop: 55, sanitary: 15500, excavation: 12, pcc: 35, rcc: 55, centering: 22, brickwork: 18, plaster: 16, flooring: 14, painting: 10, mistri: 900, beldar: 600
};

export const LOCATION_LABOUR_RATES: Record<string, { mistri: number; beldar: number; excavation: number; pcc: number; rcc: number; steel: number; centering: number; brickwork: number; plaster: number; flooring: number; tiles: number; painting: number; electrical: number; waterproofing: number }> = {
  "omerga": { mistri: 900, beldar: 600, excavation: 12, pcc: 35, rcc: 55, steel: 7, centering: 22, brickwork: 18, plaster: 16, flooring: 14, tiles: 18, painting: 10, electrical: 350, waterproofing: 22 },
  "latur": { mistri: 900, beldar: 600, excavation: 14, pcc: 38, rcc: 60, steel: 8, centering: 24, brickwork: 20, plaster: 18, flooring: 15, tiles: 20, painting: 11, electrical: 400, waterproofing: 25 },
  "nagpur": { mistri: 900, beldar: 600, excavation: 16, pcc: 42, rcc: 68, steel: 9, centering: 28, brickwork: 23, plaster: 21, flooring: 18, tiles: 24, painting: 13, electrical: 500, waterproofing: 30 },
  "solapur": { mistri: 900, beldar: 600, excavation: 13, pcc: 36, rcc: 58, steel: 7.5, centering: 23, brickwork: 19, plaster: 17, flooring: 15, tiles: 19, painting: 11, electrical: 380, waterproofing: 24 },
};

// UPDATED - Without Material - Excavation Se Lekar Flooring Tak Sab Included
export const WITHOUT_MATERIAL_INCLUDED_9 = ["Excavation", "PCC & Foundation", "RCC Work", "Steel Cutting & Binding", "Centering & Shuttering", "Brickwork", "Internal & External Plaster", "Flooring", "Curing - Included, Extra charge nahi"];
export const WITHOUT_MATERIAL_SEPARATE_4 = ["Tiles Fitting - Flooring se alag", "Painting", "Electrical", "Waterproofing - Bathroom + Terrace"];
// NAYA ADD - CLEAR BOQ NOTE - PURANA UPAR WALA KATA NAHI HAI - Client ko dene se pehle Excavation, PCC, Foundation, RCC Column, Beam, Slab, Brickwork, Plaster, Flooring alag-alag dikhana hai
export const WITHOUT_MATERIAL_CLEAR_BOQ_NOTE = "Excavation se Foundation tak alag Matra aur Rate dikhana hai - RCC Column / Beam / Slab alag dikhana hai - Flooring me Tiles Fitting ka jikr hai - Material shamil nahi hai";

export function getLocationLabour(city: string) {
  const k = (city || "").toLowerCase().trim();
  return LOCATION_LABOUR_RATES[k] || LOCATION_LABOUR_RATES["omerga"];
}
export const HIDE_PROFIT_IN_PDF = true;

export function steelDisplayName(name: string) { return (name || "").replaceAll("Fe500", "Fe550D").replaceAll("Fe 500", "Fe550D"); }
export const STEEL_GRADE_FIXED = "Fe550D";

export function syncBothBoxes(mat: any, newCompany: string) {
  const idx = (mat?.companies || []).indexOf(newCompany);
  const mult = idx >= 0 ? (mat?.mult?.[idx] ?? 1) : 1;
  return { ...mat, company: newCompany, rate: Math.round((mat?.baseRate || mat?.rate || 0) * mult) };
}
export const HIDE_TERMS_IN_APP = true;

export function getSingleQuoteNo(existing: string | undefined | null, clientKey: string) {
  if (existing) return existing;
  const saved = typeof localStorage !== "undefined" ? localStorage.getItem("AW_SINGLE_QUOTE_" + clientKey) : null;
  if (saved) return saved;
  const q = makeQuote();
  try { localStorage.setItem("AW_SINGLE_QUOTE_" + clientKey, q); } catch {}
  return q;
}

export const SINGLE_RATE_FIXED = { cement: 359, steel: 68 };
// FINAL FIX - 359 LOCK HATAYA - Pehle ye cement ko 359 aur steel ko 68 pe lock karta tha - Ab fallback hi return karega - API / Sheet wala rate hi aayega - Omerga 375, Nagpur 355
export function getSingleRate(matId: string, fallback: number) { return fallback; }
export function getEffectiveRateFixed(pkgRate: number, built: number, subTotal: number) { if (!built) return pkgRate; const eff = subTotal / built; return Math.round(eff * 100) / 100; }
export function calcGrandTotalFixed(subTotal: number, gstOn: boolean) { const gst = gstOn ? Math.round(subTotal * 0.18) : 0; const grand = subTotal + gst; return { subTotal, gst, grand, grandInWords: inWords(grand) }; }
export const NO_COMPANY_CATS = ["mistri", "beldar", "curing", "contingency"];
export function shouldShowCompanies(cat: string) { return !NO_COMPANY_CATS.includes((cat || "").toLowerCase()); }
export function companyLabelFixed(cat: string) { return shouldShowCompanies(cat) ? "4 Companies Available" : "Labour - No Company"; }
export function cleanMoneyLabel(v: any) { if (v === 0 || v === "0" || v === "0 m") return "Rs.0"; return "Rs." + String(v).replace(" m", "").replace("Rs.", ""); }
export function getAdvanceLabelFixed(advancePct: number) { return advancePct === 0 ? "Advance: 0% - No Advance Taken" : `Advance: ${advancePct}% will be received on Plinth`; }
export function dedupeHistory(list: any[]) { const seen = new Set<string>(); return (list || []).filter((x: any) => { const k = `${(x?.clientName || x?.name || "").toLowerCase().trim()}-${x?.built || x?.sqft || ""}-${x?.geo || x?.city || ""}`; if (seen.has(k)) return false; seen.add(k); return true; }); }

type Lang = "en" | "hi";
type ContractType = "full" | "centering" | "labour" | "item";

function normalizeContract(c: string): ContractType {
  if (c === "centring") return "centering";
  if (c === "full" || c === "labour" || c === "item") return c as ContractType;
  return "centering";
}
function capName(s: string) { return s.trim().split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" "); }
function isEmailLike(s: string) { return s.includes("@"); }
function getTodayStr() { return new Date().toLocaleDateString("en-IN"); }
function getValidTillStr() { return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN"); }

function contractLabel(c: ContractType, lang: Lang) {
  if (lang === "hi") {
    if (c === "full") return "मटीरियल सहित - टर्नकी";
    if (c === "centering") return "सेंटरिंग";
    if (c === "labour") return "केवल लेबर";
    return "आइटम - आइटम रेट";
  }
  if (c === "full") return "Full - Turnkey";
  if (c === "centering") return "Centering";
  if (c === "labour") return "Labour Only";
  return "Item Rate";
}

function getTerms(contract: ContractType, lang: Lang) {
  const baseEn = ["Validity: This estimate is valid for 30 days from date of issue.", "Scope: Only BOQ items included. Extra work charged separately.", "Approvals: Govt approvals, map passing, NOC are client's responsibility.", "Site Facilities: Client to provide site access, water, electricity & storage."];
  const baseHi = ["वैधता: यह अनुमान जारी होने की तारीख से 30 दिनों तक मान्य है।", "कार्यक्षेत्र: केवल BOQ वाले काम शामिल हैं। अतिरिक्त काम का शुल्क अलग से लगेगा।", "अनुमोदन: सरकारी अनुमति, नक्शा पासिंग, NOC ग्राहक की जिम्मेदारी है।", "साइट सुविधा: ग्राहक साइट एक्सेस, पानी, बिजली व स्टोरेज देगा।"];
  const payEn = "Payment: 30% On Plinth, 30% On Slab, 30% On Plaster, 10% On Handover. Delay beyond 7 days may pause work.";
  const payHi = "भुगतान: 30% प्लिंथ, 30% स्लैब, 30% प्लास्टर, 10% हैंडओवर पर। 7 दिन से ज्यादा देरी पर काम रुक सकता है।";
  const timeEn = "Timeline: Approximate, subject to weather & timely payments.";
  const timeHi = "समय: अनुमानित है, मौसम व समय पर भुगतान पर निर्भर है।";
  const disputeEn = "Dispute Resolution: Jurisdiction - Nagpur, Maharashtra, India.";
  const disputeHi = "विवाद: न्यायालय क्षेत्र - नागपुर, महाराष्ट्र, भारत।";
  const delayEn = "Delay Penalty: If work is delayed beyond agreed timeline without valid reason, Rs.500 per day will be adjusted. If client delays payment beyond 7 days, timeline will extend equally.";
  const delayHi = "देरी जुर्माना: बिना सही कारण देरी पर Rs.500 रोज का समायोजन होगा। ग्राहक भुगतान में 7 दिन से ज्यादा देरी करेगा तो समय उतना ही बढ़ेगा।";
  const gstNoteEn = "GST Note: GST 18% extra is shown separately in total. It is not a hidden charge.";
  const gstNoteHi = "GST नोट: GST 18% अलग से Total में दिखाया है। यह Hidden Charge नहीं है।";
  if (lang === "hi") {
    if (contract === "full") return [...baseHi, "मूल्य लॉक: 30 दिन तक रेट लॉक है।", "भुगतान: 30% प्लिंथ, 30% स्लैब, 30% प्लास्टर, 10% हैंडओवर पर।", "समय: अनुमानित है, मौसम व समय पर भुगतान पर निर्भर है।", "वारंटी: हैंडओवर से 1 साल की स्ट्रक्चरल वारंटी।", "बाहर: बोरवेल, कंपाउंड वॉल, फर्नीचर, इंटीरियर, सरकारी फीस शामिल नहीं है।", delayHi, gstNoteHi, disputeHi];
    if (contract === "centering") return [...baseHi, "सेंटरिंग: प्लाई / बट्टा / जैक किराये पर है, खरीद पर नहीं। काम के बाद सामान ठेकेदार का रहेगा।", "भुगतान: 50% शटरिंग पर, 50% स्लैब पर।", timeHi, "वारंटी: सेंटरिंग काम पर कोई स्ट्रक्चरल वारंटी नहीं है।", "बाहर: मटीरियल, बोरवेल, कंपाउंड वॉल, फर्नीचर, इंटीरियर, सरकारी फीस शामिल नहीं है।", delayHi, gstNoteHi, disputeHi];
    if (contract === "labour") return [...baseHi, payHi, timeHi, "लेबर ओनली: मटीरियल ग्राहक देगा। ग्राहक के मटीरियल की कोई वारंटी नहीं है।", "बाहर: मटीरियल, बोरवेल, कंपाउंड वॉल, फर्नीचर, इंटीरियर, सरकारी फीस शामिल नहीं है।", delayHi, gstNoteHi, disputeHi];
    return [...baseHi, "आइटम रेट: भुगतान हर आइटम पूरा होने पर होगा।", timeHi, "आइटम काम पर कोई स्ट्रक्चरल वारंटी नहीं है।", "बाहर: मटीरियल, बोरवेल, कंपाउंड वॉल, फर्नीचर, इंटीरियर, सरकारी फीस शामिल नहीं है।", delayHi, gstNoteHi, disputeHi];
  }
  if (contract === "full") return [...baseEn, "Price Lock: Rate locked for 30 days.", "Payment: 30% On Plinth, 30% On Slab, 30% On Plaster, 10% On Handover.", timeEn, "Warranty: 1 Year Structural Warranty from handover.", "Exclusions: Borewell, Compound Wall, Furniture, Interior, Govt Fees not included.", delayEn, gstNoteEn, disputeEn];
  if (contract === "centering") return [...baseEn, "Centering: Ply / Batta / Jack are on rental, not purchase. Material will remain with contractor after work.", "Payment: 50% On Shuttering, 50% On Slab.", timeEn, "Warranty: No structural warranty on Centering work.", "Exclusions: Material, Borewell, Compound Wall, Furniture, Interior, Govt Fees not included.", delayEn, gstNoteEn, disputeEn];
  if (contract === "labour") return [...baseEn, payEn, timeEn, "Labour Only: Material will be provided by Client. No warranty on Client-supplied material.", "Exclusions: Material, Borewell, Compound Wall, Furniture, Interior, Govt Fees not included.", delayEn, gstNoteEn, disputeEn];
  return [...baseEn, "Item Rate: Payment will be made on completion of each item.", timeEn, "Warranty: No structural warranty on Item Rate work.", "Exclusions: Material, Borewell, Compound Wall, Furniture, Interior, Govt Fees not included.", delayEn, gstNoteEn, disputeEn];
}

function getNotInc(contract: ContractType, lang: Lang) {
  if (lang === "hi") return contract === "full" ? "शामिल नहीं है: सरकारी अनुमति, बोरवेल, कंपाउंड वॉल, फर्नीचर, इंटीरियर" : "शामिल नहीं है: मटीरियल, सरकारी अनुमति, बोरवेल, कंपाउंड वॉल, फर्नीचर, इंटीरियर";
  return contract === "full" ? "NOT Included: Govt Approval, Borewell, Compound Wall, Furniture, Interior" : "NOT Included: Material, Govt Approval, Borewell, Compound Wall, Furniture, Interior";
}

function getPaymentLines(contract: ContractType, displayTotal: number, lang: Lang) {
  const p30 = Math.round(displayTotal * 0.30);
  const p10 = displayTotal - (p30 * 3);
  const p50 = Math.round(displayTotal * 0.50);
  const p50b = displayTotal - p50;
  if (contract === "centering") return lang === "hi" ? [`50% शटरिंग पर - Rs.${p50.toLocaleString("en-IN")}`, `50% स्लैब पर - Rs.${p50b.toLocaleString("en-IN")}`] : [`50% On Shuttering - Rs.${p50.toLocaleString("en-IN")}`, `50% On Slab - Rs.${p50b.toLocaleString("en-IN")}`];
  if (contract === "item") return lang === "hi" ? ["भुगतान हर आइटम पूरा होने पर"] : ["Payment on completion of each item"];
  return lang === "hi" ? [`30% प्लिंथ - Rs.${p30.toLocaleString("en-IN")}`, `30% स्लैब - Rs.${p30.toLocaleString("en-IN")}`, `30% प्लास्टर - Rs.${p30.toLocaleString("en-IN")}`, `10% हैंडओवर - Rs.${p10.toLocaleString("en-IN")}`] : [`30% On Plinth - Rs.${p30.toLocaleString("en-IN")}`, `30% On Slab - Rs.${p30.toLocaleString("en-IN")}`, `30% On Plaster - Rs.${p30.toLocaleString("en-IN")}`, `10% On Handover - Rs.${p10.toLocaleString("en-IN")}`];
}

const T = {
  en: {
    appTitle: "Estimate", final: "Final", download: "Download PDF", whatsapp: "WhatsApp", save: "Save Quote", newQuote: "New Quote",
    clientName: "Client Name * Required", clientPhone: "Client Phone * 10 Digit",
    page1: "Page 1 - Contract + Plot + BHK", page2: "Page 2 - Final",
    nextLoc: "Next - Location →", nextFinal: "Next - Final →", back: "Back",
    paymentTitle: "Payment", timeline: "Timeline", valid: "Valid",
    termsTitle: "TERMS & CONDITIONS:",
    scan: "Scan to Chat on WhatsApp", history: "History", noHistory: "No history yet",
    withMat: "With Material - Turnkey", withoutMat: "Without Material - Centering + Labour",
    labourOnly: "Labour Only", itemRate: "Item - Item Rate", gstExtra: "GST Extra",
    onlyLabourDesc: "Only Mason / Helper - No Ply / Batta - No Extra Labour",
    itemDesc: "Separate Rate For Each Work - Brickwork / Plaster / Flooring Separate - No Extra Labour",
    bhkSelect: "BHK - Select Only One",
    onlyNumber: "Sqft - Only Number", selected: "Selected",
    searchCity: "Search City - Type any letter to find city",
    stateLabel: "Auto From GPS",
    sitePhotoLabel: "Site Photo Upload - Will also go in PDF",
    photoSelected: "Photo Selected", photoChoose: "Choose Site Photo", profitLabel: "Profit", gstOnLabel: "GST ON - CGST 9% + SGST 9%", gstOffLabel: "GST Extra - 18% Will Be Added Separately",
    approx: "Estimate valid till",
    clientSign: "Client", contractorSign: "Contractor", stamp: "Stamp", signDate: "Signature & Date", companySeal: "Company Seal",
    signHint: "Sign here with finger only - Photo not allowed - Full signature required, only L / line will not work", clear: "Clear",
    totalLabel: "Total", effectiveLabel: "Effective", inWordsLabel: "In Words",
    savedMsg: "Saved", unlockBtn: "Unlock", searchHistory: "Search History - Name / Quote / City / Total", deleteBtn: "Delete",
  },
  hi: {
    appTitle: "अनुमान", final: "फाइनल", download: "पीडीएफ डाउनलोड करें", whatsapp: "व्हाट्सऐप", save: "सेव करें", newQuote: "नया कोट",
    clientName: "ग्राहक का नाम * जरूरी है", clientPhone: "ग्राहक का फोन * 10 अंक",
    page1: "पेज 1 - ठेका + प्लॉट + BHK", page2: "पेज 2 - फाइनल",
    nextLoc: "आगे - लोकेशन →", nextFinal: "आगे - फाइनल →", back: "पीछे",
    paymentTitle: "भुगतान", timeline: "समय", valid: "मान्य",
    termsTitle: "नियम व शर्तें:",
    scan: "व्हाट्सऐप पर बात करने के लिए स्कैन करें", history: "हिस्ट्री", noHistory: "अभी कोई हिस्ट्री नहीं है",
    withMat: "मटीरियल सहित - टर्नकी", withoutMat: "बिना मटीरियल - सेंटरिंग + लेबर",
    labourOnly: "केवल लेबर", itemRate: "आइटम - आइटम रेट", gstExtra: "GST अलग से",
    onlyLabourDesc: "Sirf Mistri / Beldar - Ply / Batta Nahi - No Extra Labour",
    itemDesc: "Har Kaam ka Alag Item Rate - Brickwork / Plaster / Flooring Alag - No Extra Labour",
    bhkSelect: "BHK - Ek hi chunenge",
    onlyNumber: "Sqft - Sirf Number", selected: "Selected",
    searchCity: "Search City - B likho to B wali City aayegi",
    stateLabel: "GPS se Auto Aayega",
    sitePhotoLabel: "Site Photo Upload - PDF me bhi jayegi",
    photoSelected: "Photo Selected", photoChoose: "Site Photo Chune", profitLabel: "Profit", gstOnLabel: "GST ON - CGST 9% + SGST 9%", gstOffLabel: "GST Extra - 18% Alag Se Judega",
    approx: "Estimate valid till",
    clientSign: "ग्राहक", contractorSign: "ठेकेदार", stamp: "मुहर", signDate: "हस्ताक्षर व तारीख", companySeal: "कंपनी की मुहर",
    signHint: "Yahan sirf ungli se sign karo - Photo mat daalo - Poora sign karo, sirf L / line nahi chalegi", clear: "Clear",
    totalLabel: "Total", effectiveLabel: "Effective", inWordsLabel: "In Words",
    savedMsg: "Save Ho Gaya", unlockBtn: "Unlock Karo", searchHistory: "Search - Naam / Quote / City / Total", deleteBtn: "Delete Karo",
  }
};

const STATE_BASE_7935: Record<string, number> = {
  "maharashtra": 2000, "madhya pradesh": 1650, "uttar pradesh": 1750, "gujarat": 2100, "rajasthan": 1800, "delhi": 3200, "karnataka": 2400, "tamil nadu": 2300, "telangana": 2400, "andhra pradesh": 2200, "west bengal": 1900, "bihar": 1600, "odisha": 1650, "assam": 1700, "punjab": 2100, "haryana": 2200, "kerala": 2600, "jharkhand": 1600, "chhattisgarh": 1650, "uttarakhand": 1900, "himachal pradesh": 2000, "goa": 2800, "jammu and kashmir": 1900
};
const METRO_7935 = ["mumbai", "delhi", "bangalore", "bengaluru", "hyderabad", "chennai", "pune", "kolkata", "ahmedabad", "nagpur", "thane", "nashik", "aurangabad", "indore", "bhopal", "jaipur", "lucknow", "kanpur", "surat"];
function get7935AutoRate(city: string, stateName: string): number {
  const c = city.toLowerCase().trim();
  const s = (stateName || "").toLowerCase().trim();
  const base = STATE_BASE_7935[s] || 1700;
  if (METRO_7935.includes(c)) return Math.round(base * 1.25);
  return Math.round(base * 0.85);
}
const CITY_RATES: Record<string, number> = { mumbai: 3300, thane: 3100, pune: 2800, nagpur: 2000, nashik: 2400, aurangabad: 2300, "delhi ncr": 3200, bangalore: 3000, hyderabad: 2900, indore: 2200, bhopal: 2100, pohegaon: 1350, kopargaon: 1380, shirdi: 1420, ahmednagar: 2100, balaghat: 1520, seoni: 1510, mandla: 1500, khamariya: 1402, khamaria: 1402, jabalpur: 2050, bhusawal: 2000, khandwa: 2050, burhanpur: 2020, jalgaon: 2100, dewas: 2150, waraseoni: 1525, katangi: 1515, sagar: 1650, damoh: 1600, chhatarpur: 1620, tikamgarh: 1580, narsinghpur: 1600, omerga: 1950, latur: 2050, solapur: 2000 };
const CITY_STATE_MAP: Record<string, string> = {
  mumbai: "Maharashtra", thane: "Maharashtra", pune: "Maharashtra", nagpur: "Maharashtra", nashik: "Maharashtra", aurangabad: "Maharashtra", ahmednagar: "Maharashtra", shirdi: "Maharashtra", kopargaon: "Maharashtra", pohegaon: "Maharashtra", bhusawal: "Maharashtra", jalgaon: "Maharashtra", omerga: "Maharashtra", latur: "Maharashtra", solapur: "Maharashtra",
  indore: "Madhya Pradesh", bhopal: "Madhya Pradesh", jabalpur: "Madhya Pradesh", dewas: "Madhya Pradesh", khandwa: "Madhya Pradesh", burhanpur: "Madhya Pradesh",
  balaghat: "Madhya Pradesh", seoni: "Madhya Pradesh", mandla: "Madhya Pradesh", waraseoni: "Madhya Pradesh", katangi: "Madhya Pradesh", khamariya: "Madhya Pradesh", khamaria: "Madhya Pradesh",
  sagar: "Madhya Pradesh", damoh: "Madhya Pradesh", chhatarpur: "Madhya Pradesh", tikamgarh: "Madhya Pradesh", narsinghpur: "Madhya Pradesh",
  "delhi ncr": "Delhi", bangalore: "Karnataka", bengaluru: "Karnataka", hyderabad: "Telangana", chennai: "Tamil Nadu", kolkata: "West Bengal", ahmedabad: "Gujarat", surat: "Gujarat", jaipur: "Rajasthan", lucknow: "Uttar Pradesh", kanpur: "Uttar Pradesh"
};
function getStateForCity(city: string, gpsState: string) {
  const k = city.toLowerCase().trim();
  if (CITY_STATE_MAP[k]) return CITY_STATE_MAP[k];
  return gpsState;
}
const CITIES = Object.keys(CITY_RATES).map(k => k.charAt(0).toUpperCase() + k.slice(1));
function getRate(city: string, stateName: string = "") {
  const k = city.toLowerCase().trim();
  if (CITY_RATES[k]) return CITY_RATES[k];
  if (stateName) return get7935AutoRate(k, stateName);
  return 1700;
}
function inr(n: number) { return (Number(n) || 0).toLocaleString("en-IN"); }
function maskPhone(p: string) { if (!p || p.length < 4) return "__________"; return p.slice(0, 5) + "XXXXX"; }
function getLabel(s: string, lang: Lang = "en") { const n = parseInt(s); if (lang === "hi") { if (n === 1) return "G+0 = Sirf Ground Floor"; return `G+${n - 1} = Ground + ${n - 1} Floor`; } if (n === 1) return "G+0 = Ground Floor Only"; return `G+${n - 1} = Ground + ${n - 1} Floors`; }
function makeQuote() { return `AW-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`; }
function inWords(n: number): string {
  if (!n || isNaN(Number(n)) || Number(n) === 0) return "Rupees Zero Only";
  n = Math.floor(Math.abs(Number(n)));
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (x: number) => x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? " " + a[x % 10] : "");
  const three = (x: number) => { const h = Math.floor(x / 100), r = x % 100; return (h ? a[h] + " Hundred" + (r ? " " : "") : "") + (r ? two(r) : ""); };
  let s = ""; const cr = Math.floor(n / 10000000); n %= 10000000; const lk = Math.floor(n / 100000); n %= 100000; const th = Math.floor(n / 1000); n %= 1000; const h = n;
  if (cr) s += three(cr) + " Crore "; if (lk) s += two(lk) + " Lakh "; if (th) s += three(th) + " Thousand "; if (h) s += three(h);
  return "Rupees " + s.trim() + " Only";
}
type Mat = { id: string; name: string; qty: number; rate: number; baseRate: number; company: string; companies: string[]; mult: number[]; cat: string; owner: boolean; unit: string; factor: number; displayFactor: string };
function getMarketRateForMat(base: number, matId: string, backend: any) {
  if (!backend) return base;
  const m = backend?.materials || backend?.market || {};
  if (matId === "cement" && m.cement) return Math.round(Number(m.cement));
  if (matId === "steel" && m.steel) return Math.round(Number(m.steel));
  return base;
}
const COMP: Record<string, string[]> = {
  cement: ["UltraTech OPC 43", "ACC OPC 43", "Ambuja OPC 43", "Shree OPC 43"],
  steel: ["Kamdhenu Fe500", "Tata Tiscon Fe500", "JSW Neosteel Fe500", "Jindal Panther Fe500"],
  bricks: ["Biltech AAC", "Magicrete AAC", "Renacon AAC", "Local AAC"],
  sand: ["M-Sand Local", "River Sand", "Crushed Sand", "Plaster Sand"],
  aggregate: ["20mm Local", "40mm Local", "10mm Local", "Dust"],
  electrical: ["Polycab", "Havells", "Finolex", "RR Kabel"],
  plumbing: ["Ashirvad CPVC", "Astral CPVC", "Supreme CPVC", "Prince CPVC"],
  tiles: ["Kajaria 2x2", "Johnson 2x2", "Somany 2x2", "Orient Bell"],
  marble: ["Italian Statuario", "Italian Carrara", "Italian Botticino", "Indian Marble"],
  paint: ["Asian Paints Apex", "Berger WeatherCoat", "Nerolac Excel", "Dulux Weathershield"],
  waterproofing: ["Dr Fixit", "Fosroc", "Pidilite", "Sika"],
  doors: ["Teak Wood", "Sagwan Wood", "WPC Door", "Flush Door"],
  windows: ["Jindal Aluminium", "Fenesta UPVC", "Tata Pravesh", "Local Aluminium"],
  glass: ["Saint-Gobain", "Asahi Glass", "Modi Glass", "Local Glass"],
  railing: ["Jindal SS304", "Tata SS304", "Sail SS304", "Local SS202"],
  pop: ["Gyproc POP", "Birla White POP", "JK POP", "Local POP"],
  sanitary: [" Cera", "Hindware", " Jaquar", "Parryware"],
  ply: ["Kitply 12mm", "Century Ply", "Greenply", "Local Ply"],
  batta: ["Sagwan Batta", "Sal Batta", "Eucalyptus Batta", "Local Batta"],
  jack: ["MS Jack Prop", "Heavy Jack", "Medium Jack", "Rental Jack"],
  mistri: ["Mistri Standard", "Senior Mistri", "Mistri + Helper", "Contract Mistri"],
  beldar: ["Beldar Standard", "Senior Beldar", "Helper", "Contract Beldar"],
  curing: ["Local Curing", "Pond Curing", "Spray Curing", "Gunny Curing"],
  contingency: ["Site Supervision", "Site Engineer", "Supervisor", "Self Supervision"],
  lift: ["OTIS", "KONE", "Schindler", "Johnson"],
  itemwork: ["Brickwork Labour", "Plaster Labour", "Flooring Labour", "Slab Labour"],
};
COMP.steel = COMP.steel.map((s: string) => steelDisplayName(s));
const MULT = [1, 0.96, 1.07, 0.90];
const BASE_MATS = (built: number, cityRate: number, bhk: number, storeysNum: number, pkgRate: number, contract: ContractType, isPremium: boolean, lang: Lang = "en"): Mat[] => {
  const doorsQty = bhk === 1 ? 6 : bhk === 2 ? 8 : 10;
  const f = (cityRate / 2000) * (pkgRate / 2000);
  const fCity = cityRate / 2000;
  const curingDays = 14 + (storeysNum * 7);
  const labourDaysFull = Math.round(built * 0.10);
  const centeringDays = 18;
  const mk = (id: string, name: string, qty: number, base: number, cat: string, owner: boolean, unit: string, factor: number, displayFactor: string): Mat => ({ id, name, qty, rate: Math.round(base), baseRate: Math.round(base), company: COMP[cat][0], companies: COMP[cat], mult: MULT, cat, owner, unit, factor, displayFactor });
  const L = (en: string, hi: string) => lang === "hi" ? hi : en;
  if (contract === "item") {
    return [
      mk("item-brick", "Brickwork - Labour", Math.round(built * 0.35), 180, "itemwork", false, "Cft", 0.35, "0.35 Cft / Sqft - Brickwork - Market Rate Rs.18"),
      mk("item-plaster", "Plaster Inner + Outer - Labour", Math.round(built * 3), 28, "itemwork", false, "Sqft", 3, "3 x Built-up - Inner + Outer - Market Rate Rs.16"),
      mk("item-floor", "Flooring - Labour - Tiles Alag", Math.round(built * 0.85), 32, "itemwork", false, "Sqft", 0.85, "85% of Built-up - Flooring Only, Tiles Separate - Market Rate Rs.14"),
      mk("item-tiles", "Tiles Fitting - Separate - Labour", Math.round(built * 0.85), 18, "itemwork", false, "Sqft", 0.85, "Tiles Fitting Separate - Market Rate Rs.18"),
      mk("item-paint", "Painting - Separate - Labour", Math.round(built * 3), 10, "itemwork", false, "Sqft", 3, "Painting Separate - Market Rate Rs.10"),
      mk("item-electrical", "Electrical - Separate - Labour", Math.round(built * 0.20), 350, "itemwork", false, "Point", 0.20, "Electrical Separate - Market Rate Rs.350"),
      mk("item-waterproof", "Waterproofing - Separate - Labour", Math.round(built * 0.50), 22, "itemwork", false, "Sqft", 0.50, "Waterproofing Separate - Bathroom + Terrace - Market Rate Rs.22"),
      mk("item-slab", "Centering + Slab - Labour", Math.round(built * 0.90), 55, "itemwork", false, "Sqft", 0.90, "90% of Built-up - Market Rate Rs.55"),
      mk("item-steel", "Steel Binding - Labour", Math.round(built * 2.70), 7, "itemwork", false, "Kg", 2.70, "2.70 Kg / Sqft - Market Rate Rs.7"),
      mk("item-curing", "Curing - Labour", 21, 800 * fCity, "curing", false, "Days", 0, L("21 Days - Curing - Included in Labour, not extra", "21 Din - Curing - Labour me shamil hai, alag se nahi")),
    ];
  }
  if (contract === "labour") {
    return [
      mk("mistri", "Mistri - Rs.900/Day - Market Rate", labourDaysFull, 900 * fCity, "mistri", false, "Days", 0.10, L("Labour Days - Mason - Market Rate 900", "Labour Days - Mistri - Market Rate 900")),
      mk("beldar", "Beldar - Rs.600/Day - Market Rate", labourDaysFull, 600 * fCity, "beldar", false, "Days", 0.10, L("Labour Days - Helper - Market Rate 600", "Labour Days - Beldar - Market Rate 600")),
      mk("curing", "Curing", curingDays, 800 * fCity, "curing", false, "Days", 0, L("14 + 7 / Floor - Curing Included in Labour", "14 + 7 / Floor - Curing Labour me shamil")),
      mk("contingency", "Contingency - Client Supervision", 0, 0, "contingency", false, "Sqft", 0, L("Labour Only - Supervision will be done by Client - 0 Charge", "Labour Only - Supervision Client Karega - 0 Charge")),
      mk("wm-excavation", "Without Material - Excavation - Included - Market Rate Rs.12", Math.round(built * 0.20), 12, "itemwork", false, "Cft", 0.20, "Included in Without Material - Excavation Se Shuru"),
      mk("wm-pcc", "Without Material - PCC & Foundation - Included - Market Rate Rs.35", Math.round(built * 0.30), 35, "itemwork", false, "Sqft", 0.30, "Included in Without Material - Foundation"),
      mk("wm-rcc", "Without Material - RCC Work - Included - Market Rate Rs.55", Math.round(built * 0.90), 55, "itemwork", false, "Sqft", 0.90, "Included in Without Material - RCC"),
      mk("wm-steel", "Without Material - Steel Cutting & Binding - Included - Market Rate Rs.7", Math.round(built * 2.70), 7, "itemwork", false, "Kg", 2.70, "Included in Without Material - Steel"),
      mk("wm-centering", "Without Material - Centering & Shuttering - Included - Market Rate Rs.22", Math.round(built * 0.90), 22, "itemwork", false, "Sqft", 0.90, "Included in Without Material - Centering"),
      mk("wm-brick", "Without Material - Brickwork - Included - Market Rate Rs.18", Math.round(built * 0.35), 18, "itemwork", false, "Cft", 0.35, "Included in Without Material - Brickwork"),
      mk("wm-plaster", "Without Material - Plaster Inner + Outer - Included - Market Rate Rs.16", Math.round(built * 3), 16, "itemwork", false, "Sqft", 3, "Included in Without Material - Plaster"),
      mk("wm-flooring", "Without Material - Flooring - Included - Market Rate Rs.14 - Flooring Tak", Math.round(built * 0.85), 14, "itemwork", false, "Sqft", 0.85, "Included in Without Material - Flooring Tak - Excavation Se Flooring Tak Complete"),
    ];
  }
  if (contract === "centering") {
    const brickDays = Math.round(labourDaysFull * 45 / 147);
    const plasterDays = Math.round(labourDaysFull * 40 / 147);
    const steelDays = Math.round(labourDaysFull * 20 / 147);
    const flooringDays = labourDaysFull - brickDays - plasterDays - steelDays - centeringDays;
    return [
      mk("ply", "Ply - Centering Rental", Math.round(built * 0.90), 18 * fCity, "ply", false, "Sqft", 0.90, "90% of Built-up - Rental, Not Purchase - Market Rate Rs.18"),
      mk("batta", "Batta - Sagwan Rental", Math.round(built * 0.60), 12 * fCity, "batta", false, "Rft", 0.60, "0.60 Rft / Sqft - Rental - Market Rate Rs.12"),
      mk("jack", "Jack Prop Rental", Math.round(built * 0.08), 25 * fCity, "jack", false, "Nos", 0.08, "0.08 Nos / Sqft - Rental - Market Rate Rs.25"),
      mk("mistri-brick", "Brickwork - Mistri - Rs.900", brickDays, 900 * fCity, "mistri", false, "Days", 0, L("Brickwork - Mason - Market Rate 900", "Brickwork - Mistri - Market Rate 900")),
      mk("beldar-brick", "Brickwork - Beldar - Rs.600", brickDays, 600 * fCity, "beldar", false, "Days", 0, L("Brickwork - Helper - Market Rate 600", "Brickwork - Beldar - Market Rate 600")),
      mk("mistri-plaster", "Plaster - Mistri - Rs.900", plasterDays, 900 * fCity, "mistri", false, "Days", 0, L("Plaster - Mason - Market Rate 900", "Plaster - Mistri - Market Rate 900")),
      mk("beldar-plaster", "Plaster - Beldar - Rs.600", plasterDays, 600 * fCity, "beldar", false, "Days", 0, L("Plaster - Helper - Market Rate 600", "Plaster - Beldar - Market Rate 600")),
      mk("mistri-steel", "Steel Binding - Mistri - Rs.900", steelDays, 900 * fCity, "mistri", false, "Days", 0, L("Steel Binding - Mason - Market Rate 900", "Steel Binding - Mistri - Market Rate 900")),
      mk("beldar-steel", "Steel Binding - Beldar - Rs.600", steelDays, 600 * fCity, "beldar", false, "Days", 0, L("Steel Binding - Helper - Market Rate 600", "Steel Binding - Beldar - Market Rate 600")),
      mk("mistri", "Centering / Shuttering - Mistri - Rs.900", centeringDays, 900 * fCity, "mistri", false, "Days", 0, L("Centering Days - Mason - Market Rate 900", "Centering Days - Mistri - Market Rate 900")),
      mk("beldar", "Centering / Shuttering - Beldar - Rs.600", centeringDays, 600 * fCity, "beldar", false, "Days", 0, L("Centering Days - Helper - Market Rate 600", "Centering Days - Beldar - Market Rate 600")),
      mk("mistri-floor", "Flooring + Misc - Mistri - Rs.900", flooringDays, 900 * fCity, "mistri", false, "Days", 0, L("Flooring + Misc - Mason - Market Rate 900", "Flooring + Misc - Mistri - Market Rate 900")),
      mk("beldar-floor", "Flooring + Misc - Beldar - Rs.600", flooringDays, 600 * fCity, "beldar", false, "Days", 0, L("Flooring + Misc - Helper - Market Rate 600", "Flooring + Misc - Beldar - Market Rate 600")),
      mk("curing", "Curing", curingDays, 800 * fCity, "curing", false, "Days", 0, L("14 + 7 / Floor - Curing Labour", "14 + 7 / Floor - Curing Labour")),
      mk("contingency", "Contingency + Supervision", built, 25 * fCity, "contingency", false, "Sqft", 1, "100% of Built-up - Supervision - LOCKED Rate"),
    ];
  }
  const all: Mat[] = [
    mk("cement", "Cement", Math.round(built * 0.20), 359 * f, "cement", true, "Bags", 0.20, "0.20 Bags / Sqft - Market Rate Rs.359"),
    mk("steel", "Steel", Math.round(built * 2.70), 68 * f, "steel", true, "Kg", 2.70, "2.70 Kg / Sqft - Market Rate Rs.68"),
    mk("bricks", "Bricks - AAC", Math.round(built * 5), 71 * f, "bricks", true, "Nos", 5, "5 Nos / Sqft - Market Rate Rs.71"),
    mk("sand", "M-Sand", Math.round(built * 0.55), 45 * f, "sand", true, "Cft", 0.55, "0.55 Cft / Sqft - Market Rate Rs.45"),
    mk("aggregate", "Aggregate 20mm", Math.round(built * 0.48), 38 * f, "aggregate", true, "Cft", 0.48, "0.48 Cft / Sqft - Market Rate Rs.38"),
    mk("electrical", "Electrical", Math.round(built * 0.80), 85 * f, "electrical", true, "Sqft", 0.80, "80% of Built-up - Market Rate Rs.85"),
    mk("plumbing", "Plumbing", Math.round(built * 0.80), 90 * f, "plumbing", true, "Sqft", 0.80, "80% of Built-up - Market Rate Rs.90"),
    ...(isPremium ? [mk("marble", "Italian Marble", Math.round(built * 0.85), 350 * f, "marble", true, "Sqft", 0.85, "85% of Built-up - Marble Only - Market Rate Rs.350")] : [mk("tiles", "Tiles", Math.round(built * 0.85), 110 * f, "tiles", true, "Sqft", 0.85, "85% of Built-up - Tiles Only - Market Rate Rs.110")]),
    mk("paint", "Paint", Math.round(built * 0.35), 220 * (pkgRate / 2000), "paint", true, "Ltr", 0.35, "Paint Area = 3x Floor Area - Market Rate Rs.220"),
    mk("waterproofing", "Waterproofing", Math.round(built * 0.50), 45 * fCity, "waterproofing", true, "Sqft", 0.50, "50% of Built-up - Bathroom + Terrace - Market Rate Rs.45"),
    mk("doors", "Doors - Teak Wood", doorsQty, 25000 * (pkgRate / 2000) * fCity, "doors", true, "Nos", 0, "Fixed Nos - BHK - Teak Wood - Market Rate"),
    mk("windows", "Windows - With Glass", bhk === 1 ? 6 : bhk === 2 ? 8 : 10, 8500 * (pkgRate / 2000) * fCity, "windows", true, "Nos", 0, "Fixed Nos - BHK - Glass Included - Market Rate Rs.8500"),
    mk("railing", "Railing SS304", Math.round(built * 0.12), 450 * fCity, "railing", true, "Rft", 0.12, "0.12 Rft / Sqft - Balcony + Stair Only - Market Rate Rs.450"),
    mk("pop", "POP / Ceiling", Math.round(built * 0.75), 55 * fCity, "pop", true, "Sqft", 0.75, "75% of Built-up - Market Rate Rs.55"),
    mk("sanitary", "Sanitary - Cera Set", bhk, 15500 * (pkgRate / 2000) * fCity, "sanitary", true, "Set", 0, "1 Set / Bathroom - Cera - Market Rate"),
    mk("mistri", "Mistri - Rs.900/Day", labourDaysFull, 900 * fCity, "mistri", false, "Days", 0.10, L("Labour Days - Mason - Market Rate 900", "Labour Days - Mistri - Market Rate 900")),
    mk("beldar", "Beldar - Rs.600/Day", labourDaysFull, 600 * fCity, "beldar", false, "Days", 0.10, L("Labour Days - Helper - Market Rate 600", "Labour Days - Beldar - Market Rate 600")),
    mk("curing", "Curing", curingDays, 800 * fCity, "curing", false, "Days", 0, L("14 + 7 / Floor - Curing Labour", "14 + 7 / Floor - Curing Labour")),
    mk("contingency", "Contingency + Supervision", built, 35 * fCity, "contingency", false, "Sqft", 1, "100% of Built-up - Supervision - 6 Months"),
    mk("lift", "Lift", storeysNum > 1 ? 1 : 0, 850000 * fCity, "lift", false, "Nos", 0, "1 No if G+1+"),
  ];
  return all.filter(m => !(m.id === "lift" && m.qty === 0));
};

function SignatureBox({ label, value, onChange, hint, clearLabel }: any) {
  const canvasRef = useRef<any>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const getPos = (e: any, canvas: any) => { const rect = canvas.getBoundingClientRect(); const cx = e.touches ? e.touches[0].clientX : e.clientX; const cy = e.touches ? e.touches[0].clientY : e.clientY; return { x: (cx - rect.left) * (canvas.width / rect.width), y: (cy - rect.top) * (canvas.height / rect.height) }; };
  const startDraw = (e: any) => { const canvas = canvasRef.current; if (!canvas) return; const ctx = canvas.getContext("2d"); ctx.strokeStyle = "#000"; ctx.lineWidth = 2.5; ctx.lineCap = "round"; const p = getPos(e, canvas); ctx.beginPath(); ctx.moveTo(p.x, p.y); setIsDrawing(true); };
  const draw = (e: any) => { if (!isDrawing) return; e.preventDefault(); const canvas = canvasRef.current; const ctx = canvas.getContext("2d"); const p = getPos(e, canvas); ctx.lineTo(p.x, p.y); ctx.stroke(); };
  const endDraw = () => { if (!isDrawing) return; setIsDrawing(false); if (canvasRef.current) onChange(canvasRef.current.toDataURL()); };
  const clear = () => { onChange(""); const c = canvasRef.current; if (c) c.getContext("2d").clearRect(0, 0, c.width, c.height); };
  return (
    <div className="bg-white text-black rounded-xl p-3 border min-w-0 flex flex-col relative z-10">
      <p className="font-bold text-center text-sm break-words leading-tight min-h-[36px] flex items-center justify-center">{label}</p>
      {value ? <img src={value} alt="sign" className="h-[90px] w-full object-contain bg-white border rounded my-2" /> : <canvas ref={canvasRef} width={260} height={90} onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw} className="w-full h-[90px] bg-[#fffbe6] border border-dashed rounded my-2 touch-none" />}
      <p className="text-[11px] text-center text-gray-500 break-words min-h-[28px]">{hint}</p>
      <button onClick={clear} className="w-full mt-2 bg-red-100 text-red-600 text-xs py-2 rounded break-words">X {clearLabel}</button>
    </div>
  );
}// ===== PAGE 2 START - FINAL CLEAN - NO ERROR - ABUILDWISE WORLD LEVEL =====
// ===== NAYA FIX - 07 DEC 2026 - PURANA CODE KATA NAHI HAI - HAR EDIT BUTTON ME LAGEGA =====
// FIX 1 - HAR EDIT BUTTON ME 2 LINE BOX - BOX BAHAR NAHI JAYEGA - Line 1 = Qty + Rate, Line 2 = Save + X
// FIX 2 - COMPANY BADALNE PE RATE BADLEGA - HAR EDIT BUTTON ME - 359 chipkega nahi, ACC pe 345 aayega - 294 Qty same rahegi
// FIX 3 - CLEAR BOQ - Excavation, PCC, Foundation, RCC Column, Beam, Slab, Brickwork, Plaster, Flooring alag-alag - Vivad nahi hoga
// FIX 4 - TOTAL KAMI - Rs.4857 - Per Sqft Rs.3.30 - Lock nahi karna, pehle puri Kami dekh ke final karenge
// ===== FINAL FIX - PAGE 2 - HAR EDIT BUTTON ME COMPANY CHANGE PAR DONO BOX (QTY + RATE) BHI CHANGE HONGE - PURANA CODE KATA NAHI HAI =====
// Pehle problem: Upar wala box (Qty x Rate + Total) change ho jata tha - jaise Steel me Kamdhenu 68 se Tata 65 ho jata tha, Total 270232 se 258310 ho jata tha - par Edit ke andar wale dono box (Qty box + Rate box) purane hi reh jaate the - dono photo me Edit box me 68 hi pada tha
// Ab fix: changeCompany() me hi dono box bhi sync honge - agar usi item ka Edit khula hai to eQty + eMatRate dono turant naye company ke Qty + Rate se bhar jayenge - Cement / Steel / Sand / Aggregate / Bricks / Electrical / Plumbing / Tiles / Marble / Paint / Waterproofing / Doors / Windows / Railing / POP / Sanitary sab me same lagega
// Logic: Page 1 wale syncEditBothBoxesOnCompanyChange + getEditBoxesForCompany ko hi use karenge - manual rate hat jayega, naya company rate aayega, Qty same rahegi
// ===== FINAL FIX - 13 DEC 2026 - 359 LOCK HATANA + MULT EK + ASLI MARKET RATE - PURANA CODE KATA NAHI HAI =====
// FIX 5 - 359 LOCK HATANA - Page 1 me getSingleRate ab fallback hi return karega - isliye Page 2 ke rebuildBOQ me bhi 359 / 68 lock nahi lagega - Omerga me Cement 375, Nagpur me 355 aayega
// FIX 6 - MULT EK KARNA - TSX MULT [1, 0.96, 1.07, 0.90] hi final hai - TS route.ts ka MULT bhi isi se match kiya hai - Tata 0.96, ACC 0.96
// FIX 7 - ASLI MARKET RATE - Route TS me example-verified.com hatake Google Sheet wali asli API lagi hai - Page 2 ka load() ab j.cementRate / j.steelRate / j.editBothBoxes se bhi rate lega - Sheet me rate badalte hi app me live aayega
export default function Page(){
  const [lang,setLang] = useState<Lang>("en");
  const t = T[lang];
  const [phase,setPhase]=useState(1);
  const [geo,setGeo]=useState("Omerga");
  const [geoState,setGeoState]=useState("Maharashtra");
  const [showCityDrop,setShowCityDrop]=useState(false);
  const [plot,setPlot]=useState("2000");
  const [cov,setCov]=useState(64);
  const [storeys,setStoreys]=useState("1");
  const [bhk,setBhk]=useState(2);
  const [cname,setCname]=useState("");
  const [cphone,setCphone]=useState("");
  const [pkg,setPkg]=useState("standard");
  const profitP = 18;
  const [gstOn,setGstOn]=useState(false);
  const [view,setView]=useState<"owner"|"contractor"|"all">("all");
  const [contract,setContract]=useState<ContractType>("centering");
  const [gpsOk,setGpsOk]=useState(false);
  const [history,setHistory]=useState<any[]>([]);
  const [historySearch,setHistorySearch]=useState("");
  const [pkgOverride, setPkgOverride] = useState<{basic?:number, standard?:number, premium?:number}>({});
  const [editPkg,setEditPkg]=useState<null|"basic"|"standard"|"premium">(null);
  const [eRate,setERate]=useState("");
  const [mats,setMats]=useState<Mat[]>([]);
  const [editMat,setEditMat]=useState<number|null>(null);
  const [eQty,setEQty]=useState(""); const [eMatRate,setEMatRate]=useState("");
  const [sitePhoto,setSitePhoto]=useState<string>("");
  const [quoteNo,setQuoteNo]=useState("AW-2026-0000");
  const [today,setToday]=useState("");
  const [validTill,setValidTill]=useState("");
  const [compPhone,setCompPhone]=useState("");
  const [compAddress,setCompAddress]=useState("");
  const [compEmail,setCompEmail]=useState("");
  const [compUpi,setCompUpi]=useState("");
  const [discount,setDiscount]=useState(0);
  const [advance,setAdvance]=useState(0);
  const [compLogo,setCompLogo]=useState<string>("");
  const [clientSign,setClientSign]=useState<string>("");
  const [contractorSign,setContractorSign]=useState<string>("");
  const [isLocked,setIsLocked]=useState(false);
  const [compGstin,setCompGstin]=useState("");
  const [compPan,setCompPan]=useState("");
  const [plotNo,setPlotNo]=useState("");
  const [fullAddress,setFullAddress]=useState("");
  const [backendData,setBackendData]=useState<any>(null);
  const [currencyMode,setCurrencyMode]=useState<"INR"|"USD">("INR");
  const [usdInr,setUsdInr]=useState(88.5);
  const [saveMsg,setSaveMsg]=useState("");
  const locRate = getLocationLabour(geo);
  const [mistriRate,setMistriRate]=useState(900);
  const [beldarRate,setBeldarRate]=useState(600);
  const [marketCement,setMarketCement]=useState(0);
  const [marketSteel,setMarketSteel]=useState(0);
  const [clientQuoteMap,setClientQuoteMap]=useState<Record<string,string>>({});
  const editedIds = useRef<Set<string>>(new Set());
  const cityRate = getRate(geo, geoState);
  const plotNum = parseInt(plot)||0;
  const ground = Math.round(plotNum*cov/100);
  const builtRaw = ground*(parseInt(storeys)||1);
  const extra = Math.round(builtRaw*0.15);
  const built115 = builtRaw + extra;
  const pkgRates = { basic: pkgOverride.basic ?? Math.round(cityRate * 0.82), standard: pkgOverride.standard ?? cityRate, premium: pkgOverride.premium ?? Math.round(cityRate * 1.38) };
  const pkgRate = pkgRates[pkg as keyof typeof pkgRates];
  const isPremium = pkg==="premium";
  const sqmt = (built115*0.092903).toFixed(1);
  const storeysNum = parseInt(storeys)||1;
  const filteredCities = geo.trim() ? CITIES.filter(c=>c.toLowerCase().includes(geo.toLowerCase().trim())).sort((a,b)=>a.toLowerCase().indexOf(geo.toLowerCase().trim()) - b.toLowerCase().indexOf(geo.toLowerCase().trim())) : CITIES;

  const rebuildBOQ = (preserve:boolean=true)=>{
    if(isLocked) return;
    const fresh = BASE_MATS(built115, cityRate, bhk, storeysNum, pkgRate, contract, isPremium, lang);
    const withMarket = fresh.map(fm=>{
      if(fm.id==="cement" && marketCement>0) return {...fm, rate: marketCement, baseRate: marketCement};
      if(fm.id==="steel" && marketSteel>0) return {...fm, rate: marketSteel, baseRate: marketSteel};
      return fm;
    });
    const withMistri = withMarket.map(fm=>{
      if(fm.name.includes("Mistri")) return {...fm, rate: Math.round(locRate.mistri * (cityRate/2000))};
      if(fm.name.includes("Beldar")) return {...fm, rate: Math.round(locRate.beldar * (cityRate/2000))};
      if(fm.id==="item-brick") return {...fm, rate: locRate.brickwork};
      if(fm.id==="item-plaster") return {...fm, rate: locRate.plaster};
      if(fm.id==="item-tiles") return {...fm, rate: locRate.tiles};
      if(fm.id==="item-paint") return {...fm, rate: locRate.painting};
      if(fm.id==="item-electrical") return {...fm, rate: locRate.electrical};
      if(fm.id==="item-waterproof") return {...fm, rate: locRate.waterproofing};
      return fm;
    });
    const with9Fix = withMistri.map(fm=>{
      const fixedCompany = fm.id==="steel" ? steelDisplayName(fm.company) : fm.company;
      const fixedCompanies = fm.id==="steel" ? fm.companies.map(c=>steelDisplayName(c)) : fm.companies;
      const fixedRate = getSingleRate(fm.id, fm.rate);
      const fixedBase = getSingleRate(fm.id, fm.baseRate);
      return { ...fm, company: fixedCompany, companies: fixedCompanies, rate: fixedRate, baseRate: fixedBase };
    });
    if(preserve && mats.length>0){
      const map = new Map(mats.map(m=>[m.id,m]));
      const merged = with9Fix.map(fm=>{ const old = map.get(fm.id); if(old && editedIds.current.has(fm.id)) return {...fm, qty: old.qty, rate: old.rate, company: old.company}; return fm; });
      setMats(merged);
    } else setMats(with9Fix);
  };

  const ownerMats = mats.filter(m=>m.owner);
  const contMats = mats.filter(m=>!m.owner);
  const ownerCost = contract==="full" ? ownerMats.reduce((s,m)=>s+m.qty*m.rate,0) : 0;
  const contCost = contMats.reduce((s,m)=>s+m.qty*m.rate,0);
  const subTotal = ownerCost + contCost;
  const profit = Math.round(subTotal*(profitP/100));
  const baseTotal = subTotal + profit;
  const cgst = gstOn ? Math.round(baseTotal*0.09) : 0;
  const sgst = gstOn ? Math.round(baseTotal*0.09) : 0;
  const gstAmt = cgst+sgst;
  const finalTotalBeforeDiscount = baseTotal + gstAmt;
  const discountAmt = Math.min(discount||0, finalTotalBeforeDiscount);
  const finalTotal = Math.max(0, finalTotalBeforeDiscount - discountAmt);
  const grandFixed = calcGrandTotalFixed(baseTotal - discountAmt, gstOn);
  const grandTotalToShow = grandFixed.grand;
  const gstExtraAmt = Math.round(baseTotal * 0.18);
  const totalWithGstExtra = baseTotal + gstExtraAmt;
  const displayTotal = currencyMode==="USD" ? Math.round(finalTotal / (usdInr||88.5)) : finalTotal;
  const displaySymbol = currencyMode==="USD" ? "$" : "Rs.";
  const effRate = displayTotal/(built115||1);
  const effRateDisplay = effRate.toFixed(2);
  const effFixed = getEffectiveRateFixed(pkgRate, built115, subTotal);
  const timeline = lang==="hi" ? (contract==="centering" ? "Centering 18 Din + Curing 21 Din = 39 Din (Ravivar Samet)" : contract==="labour" ? "Labour 147 Din (Ravivar Samet - 21 Ravivar Shamil, Kaam 6 Din / Hafte)" : contract==="item" ? "Item Work - Item Ke Hisaab Se - Lagbhag 60 Din" : storeys==="1" ? "G+0 = 6 Mahine (Ravivar Samet)" : `G+${storeysNum-1} = ${6+(storeysNum-1)*3} Mahine (Ravivar Samet)`) : (contract==="centering" ? "Centering 18 Days + Curing 21 Days = 39 Days (Sunday Included)" : contract==="labour" ? "Labour 147 Days (Including Sundays - 21 Sundays Included, Work 6 Days / Week)" : contract==="item" ? "Item Work - As Per Items - Approx 60 Days" : storeys==="1" ? "G+0 = 6 Months (Including Sundays)" : `G+${storeysNum-1} = ${6+(storeysNum-1)*3} Months (Including Sundays)`);
  const list = view==="owner" ? ownerMats : view==="contractor" ? contMats : mats;

  const changeCompany = (matId:string, idx:number)=>{
    if(isLocked) return alert(lang==="hi" ? "Quote Lock hai - Naya Quote banao" : "Quote is Locked - Create New Quote");
    // ABUILDWISE - 2 BOX SYNC - Pehla + Dusra dono box ek saath badlenge
    // NAYA FIX - HAR EDIT BUTTON ME - Company badalte hi Manual Rate hat jayega - 359 chipkega nahi, ACC pe 345 aayega - Qty 294 same rahegi
    const nm = mats.map(m=>{ if(m.id!==matId) return m; const synced = clearManualRateOnCompanyChange_ABuildWise(m, m.companies[idx]); editedIds.current.add(m.id); return synced; });
    setMats(nm);
    // FINAL FIX - HAR EDIT BUTTON ME DONO BOX SYNC - Company badalte hi Edit ke andar wale dono box bhi naye Qty + Rate se bhar jayenge - purana 68 chipkega nahi, Tata pe 65 aayega
    const changedMat = nm.find(m=>m.id===matId);
    if(changedMat){
      const boxes = getEditBoxesForCompany(changedMat, changedMat.company);
      // Agar usi item ka Edit khula hua hai (editMat usi item ka hai) to dono box turant update karo
      if(editMat !== null && list[editMat] && list[editMat].id === matId){
        setEQty(boxes.qtyStr);
        setEMatRate(boxes.rateStr);
      }
      // Agar Edit khula nahi hai to bhi next time Edit kholne par sahi Qty + Rate aayega kyunki mats me hi naya rate save ho gaya hai
    }
  };
  const savePkg = ()=>{ const r=parseInt(eRate); if(!r||r<=0) return alert(lang==="hi" ? "Sahi Rate dalo" : "Enter Correct Rate"); setPkgOverride(p=>({...p,[editPkg as string]:r})); setEditPkg(null); };
  const saveMat = (idx:number)=>{ const q=parseInt(eQty), r=parseInt(eMatRate); if(!q||!r) return; const nm=[...mats]; const realIdx = mats.findIndex(m=>m===list[idx]); nm[realIdx]={...nm[realIdx],qty:q,rate:r}; editedIds.current.add(nm[realIdx].id); setMats(nm); setEditMat(null); setEditPkg(null); };
  const unlockQuote = ()=>{ if(!confirm(lang==="hi" ? "Unlock karna hai? Lock khul jayega" : "Unlock this quote?")) return; setIsLocked(false); setSaveMsg(lang==="hi" ? "Unlock Ho Gaya - Ab Edit Kar Sakte Ho" : "Unlocked - You Can Edit Now"); };
  const gps = ()=>{ if(!navigator.geolocation) return alert("GPS not supported"); navigator.geolocation.getCurrentPosition(async(pos)=>{ setGpsOk(true); try{ const res=await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json`); const d=await res.json(); const c=d.address?.city||d.address?.town||d.address?.village||d.address?.hamlet||geo; const stRaw=d.address?.state||geoState; const st=getStateForCity(c, stRaw); setGeo(c); setGeoState(st); setPkgOverride({}); }catch(e){ setGeo(geo); } },()=>alert("GPS Denied")); };
  const validate = ()=>{ if(!cname.trim()){ alert(lang==="hi"?"Pehle Client Name bhare":"Please enter Client Name"); return false; } setCname(capName(cname)); if(cphone.length!==10||isNaN(Number(cphone))){ alert(lang==="hi" ? "Phone 10 Digit ka hona chahiye" : "Phone must be 10 Digits"); return false; } if(!plot || isNaN(Number(plot)) || plotNum<=0){ alert(lang==="hi" ? "Plot me sirf Number dalo, 0 nahi" : "Enter only Number in Plot, not 0"); return false; } if(cov<10||cov>90){ alert(lang==="hi" ? "Coverage 10% se 90% ke beech hona chahiye" : "Coverage must be between 10% and 90%"); return false; }
    if(compPhone && cphone && compPhone.replace(/\D/g,"").slice(-10)===cphone){ alert(lang==="hi" ? "Company Phone aur Client Phone same nahi ho sakta - Company ka alag number dalo" : "Company Phone and Client Phone cannot be same - Enter different Company number"); return false; }
    return true; };
  const saveEst = ()=>{ if(!validate()) return; const singleQ = getSingleQuoteNo(quoteNo, capName(cname)+cphone); setQuoteNo(singleQ); const e={name:capName(cname),geo,built:built115,total:finalTotal,gstMode:gstOn?"With GST":"GST Extra",contract:contract,date:today,quoteNo:singleQ};
    const nh=dedupeHistory([e,...history.filter(h=>h.quoteNo!==singleQ)].slice(0,20)); setHistory(nh); try{ localStorage.setItem("aw_history",JSON.stringify(nh)); }catch(e){} setIsLocked(true); setSaveMsg(`✅ ${t.savedMsg} - ${singleQ} - ${getTodayStr()} - Total Rs.${inr(finalTotal)}`); alert(lang==="hi" ? `Estimate Save - Quote ${singleQ} - Locked` : `Estimate Saved - Quote ${singleQ} - Locked`); };
  const clearHistory = ()=>{ if(!confirm(lang==="hi" ? "Saari History delete karni hai?" : "Delete all History?")) return; setHistory([]); try{ localStorage.removeItem("aw_history"); }catch(e){} };
  const deleteOneHistory = (qno:string)=>{ if(!confirm(lang==="hi" ? "Ye Quote delete karni hai?" : "Delete this quote?")) return; const nh = history.filter(h=>h.quoteNo!==qno); setHistory(nh); try{ localStorage.setItem("aw_history",JSON.stringify(nh)); }catch(e){} };
  const exportBackup = ()=>{ const data = JSON.stringify({history, exportedAt: new Date().toISOString()}, null, 2); const blob = new Blob([data], {type:"application/json"}); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href=url; a.download="abuildwise-backup.json"; a.click(); URL.revokeObjectURL(url); };
  const wa = ()=>{ const t2=`${COMPANY.name} ${quoteNo} - ${capName(cname)||geo} - ${geo} - Built ${built115} Sqft - ${contractLabel(contract,lang)} - Total Rs.${inr(finalTotal)} ${gstOn?"With GST":t.gstExtra} - Valid ${validTill} - ${inWords(finalTotal)}`; window.open(`https://wa.me/?text=${encodeURIComponent(t2)}`,"_blank"); };
  const isSignValid = (s:string)=> s && s.length > 1200;

  const pdf = async ()=>{
    if(!isSignValid(clientSign) || !isSignValid(contractorSign)){ alert(lang==="hi" ? "Pehle Client aur Contractor dono poora sign karo, sirf L / line nahi chalegi" : "Please add full Client and Contractor signatures - only L / line will not work"); return; }
    if(!validate()) return;
    if(!compPhone.trim() || !compAddress.trim()){ alert(lang==="hi"?"Pehle upar Company Phone / Address bhare, tabhi PDF banegi":"Please fill Company Phone and Address above before PDF"); return; }
    const doc=new jsPDF();
    const DISPLAY_PHONE = compPhone;
    const DISPLAY_ADDRESS = fullAddress || compAddress;
    const DISPLAY_EMAIL = compEmail || (isEmailLike(compAddress) ? compAddress : "");
    const DISPLAY_ADDRESS_FINAL = isEmailLike(compAddress) && !compEmail ? "Seoni, Madhya Pradesh" : DISPLAY_ADDRESS;
    const clientNameFixed = capName(cname);
    doc.setFillColor(0,0,0); doc.rect(0,0,210,52,"F");
    if(compLogo){ try{ doc.addImage(compLogo, "JPEG", 14, 5, 18, 18); }catch(e){} }
    doc.setTextColor(212,175,55); doc.setFontSize(20); doc.setFont("helvetica","bold");
    const compNameLines = doc.splitTextToSize(COMPANY.name, 160);
    doc.text(compNameLines, compLogo ? 36 : 14, 15);
    doc.setTextColor(255,255,255); doc.setFontSize(9); doc.setFont("helvetica","normal");
    const contactLines = doc.splitTextToSize(`Phone: ${DISPLAY_PHONE}`, 170);
    doc.text(contactLines, compLogo ? 36 : 14, 26);
    const addrLines = doc.splitTextToSize(`Address: ${DISPLAY_ADDRESS_FINAL}`, 170);
    doc.text(addrLines, compLogo ? 36 : 14, 34);
    const emailLines = DISPLAY_EMAIL ? doc.splitTextToSize(`Email: ${DISPLAY_EMAIL}`, 170) : [];
    if(emailLines.length) doc.text(emailLines, compLogo ? 36 : 14, 42);
    const cleanGstin = (compGstin||"").trim(); const cleanPan = (compPan||"").trim();
    const showGstin = cleanGstin.length >= 10; const showPan = cleanPan.length >= 8;
    if(showGstin || showPan){ const parts:string[] = []; if(showGstin) parts.push(`GSTIN: ${cleanGstin}`); if(showPan) parts.push(`PAN: ${cleanPan}`); const gLines = doc.splitTextToSize(parts.join(" | "), 170); doc.text(gLines, compLogo ? 36 : 14, 47); }
    doc.setTextColor(0,0,0);
    doc.setFontSize(10); doc.setFont("helvetica","bold");
    let y = 58;
    const writeWrapped = (text:string, size:number, bold:boolean, gap:number)=>{
      doc.setFontSize(size); doc.setFont("helvetica", bold?"bold":"normal");
      const lines = doc.splitTextToSize(text, 182);
      if(y + lines.length*4.2 > 272){ doc.addPage(); y=16; }
      doc.text(lines,14,y); y += lines.length*4.2 + gap;
    };
    writeWrapped(`Quote No: ${quoteNo} | Date: ${today} | Valid Till: ${validTill} (30 Days)`, 10, true, 0.5);
    writeWrapped(`Client: ${clientNameFixed||"Not Provided"} | Phone: ${maskPhone(cphone)}`, 10, true, 0.5);
    if(plotNo) writeWrapped(`Plot No: ${plotNo} | Address: ${DISPLAY_ADDRESS_FINAL}`, 10, true, 0.5);
    writeWrapped(`Plot ${plotNum} Sqft | Coverage ${cov}% | Ground ${ground} + 15% ${extra} = Built-up ${built115} Sqft (${sqmt} Sqmt)`, 10, true, 0.5);
    if(contract==="full") writeWrapped(`Package: ${pkg} Rs.${pkgRate} | ${bhk} BHK | ${getLabel(storeys,lang)} | Mode: ${contractLabel(contract,"en")} | Timeline: ${timeline}`, 10, true, 1);
    else writeWrapped(`Mode: ${contractLabel(contract,"en")} | ${bhk} BHK | Built-up ${built115} Sqft | Timeline: ${timeline}`, 10, true, 1);
    if(!HIDE_PROFIT_IN_PDF) writeWrapped(`BOQ Total: Rs. ${inr(subTotal)} + Profit ${profitP}%: Rs. ${inr(profit)} = Sub Total: Rs. ${inr(baseTotal)}`, 10, true, 0.5);
    else writeWrapped(`BOQ Total: Rs. ${inr(baseTotal)}`, 10, true, 0.5);
    writeWrapped(`Grand Total: Rs. ${inr(finalTotal)}`, 11, true, 0.5);
    writeWrapped(`Grand Total Fixed (Base + GST): Rs. ${inr(grandTotalToShow)}`, 11, true, 0.5);
    if(gstOn) writeWrapped(`(With GST - CGST Rs.${inr(cgst)} + SGST Rs.${inr(sgst)})`, 9, false, 0.5);
    else writeWrapped(`(+ 18% GST Extra = Rs. ${inr(totalWithGstExtra)})`, 9, false, 0.5);
    writeWrapped(`In Words: ${inWords(finalTotal)}`, 9, false, 0.5);
    if(discountAmt>0) writeWrapped(`Discount: Rs.${inr(discountAmt)}`, 9, false, 0.5);
    if(advance>0) writeWrapped(`Advance Received: Rs.${inr(advance)} | Balance: Rs.${inr(Math.max(0, finalTotal-advance))}`, 9, false, 0.5);
    if(compUpi) writeWrapped(`Advance Payment UPI: ${compUpi} - WhatsApp Only for Chat, Payment Only for Advance`, 9, false, 0.5);
    if(contract!=="full"){
      writeWrapped(`Without Material - Included: ${WITHOUT_MATERIAL_INCLUDED_9.join(", ")}`, 9, false, 0.5);
      writeWrapped(`Without Material - Separate: ${WITHOUT_MATERIAL_SEPARATE_4.join(", ")}`, 9, false, 0.5);
      // PDF ME LABOUR RATE DIKHEGA - Page 1 se hataya hai, PDF se nahi - SHOW_LABOUR_IN_PDF = true
      if(SHOW_LABOUR_IN_PDF) writeWrapped(`Location Rate: ${geo} - Mistri Rs.${locRate.mistri}/Day, Beldar Rs.${locRate.beldar}/Day`, 9, false, 0.5);
      writeWrapped(`Without Material - Excavation Se Flooring Tak Sab Included - Har Item Ka Market Rate BOQ Me Hai`, 9, false, 0.5);
      // NAYA ADD - CLEAR BOQ - Client ko dene se pehle Excavation, PCC, Foundation, RCC Column, Beam, Slab, Brickwork, Plaster, Flooring alag-alag
      writeWrapped(`Clear BOQ Before Client: ${CLEAR_BOQ_9_BEFORE_CLIENT.join(", ")} - Har Item Me Matra + Rate + Total Alag - Vivad Nahi Hoga`, 9, false, 0.5);
    }
    if(contract==="full") writeWrapped(`Effective Rate: Rs.${effRateDisplay} / sqft | 1 Year Warranty | Price Lock 30 Days`, 9, false, 1);
    else writeWrapped(`Effective Rate: Rs.${effRateDisplay} / sqft | Price Lock 30 Days`, 9, false, 1);
    writeWrapped(`Effective Rate Fixed: Rs.${effFixed} / sqft | Steel: ${STEEL_GRADE_FIXED}`, 9, false, 0.5);
    if(sitePhoto){ try{ if(y+40>270){ doc.addPage(); y=14; } doc.addImage(sitePhoto, "JPEG", 14, y, 60, 35); doc.text("Site Photo", 80, y+10); y+=40; }catch(e){} }
    const drawTableHeader = (yy:number)=>{
      doc.setFillColor(212,175,55); doc.rect(14, yy, 182, 7, "F");
      doc.setTextColor(0,0,0); doc.setFont("helvetica","bold"); doc.setFontSize(9);
      doc.text("No.",15,yy+5); doc.text("Item",24,yy+5); doc.text("Qty",110,yy+5); doc.text("Rate",140,yy+5); doc.text("Amount",165,yy+5);
      return yy+7;
    };
    if(y+14>270){ doc.addPage(); y=14; }
    y = drawTableHeader(y);
    doc.setFont("helvetica","normal"); doc.setTextColor(0,0,0); doc.setFontSize(8);
    mats.forEach((m,i)=>{
      const pdfCompany = m.id==="steel" ? steelDisplayName(m.company) : m.company;
      const pdfCompanyLabel = shouldShowCompanies(m.cat) ? pdfCompany : "Labour - No Company";
      const fullName = `${m.name} - ${pdfCompanyLabel} - Market Rate Rs.${m.rate}`;
      const nameLines = doc.splitTextToSize(fullName, 82);
      const rowH = Math.max(5.5, nameLines.length * 4 + 1.5);
      if(y + rowH > 265){ doc.addPage(); y=14; y = drawTableHeader(y); doc.setFont("helvetica","normal"); doc.setFontSize(8); }
      doc.text(`${i+1}.`,15,y+4);
      doc.text(nameLines,24,y+4);
      const qtyLines = doc.splitTextToSize(`${m.qty} ${m.unit}`, 28);
      doc.text(qtyLines,110,y+4);
      const rateLines = doc.splitTextToSize(`Rs.${m.rate}`, 24);
      doc.text(rateLines,140,y+4);
      const amtLines = doc.splitTextToSize(`Rs.${inr(m.qty*m.rate)}`, 30);
      doc.text(amtLines,165,y+4);
      y+=rowH;
    });
    y+=2;
    if(!HIDE_PROFIT_IN_PDF) writeWrapped(`BOQ Rs.${inr(subTotal)} + Profit ${profitP}% Rs.${inr(profit)} = Grand Total Rs.${inr(finalTotal)}`, 9, true, 0.5);
    else writeWrapped(`Grand Total Rs.${inr(finalTotal)}`, 9, true, 0.5);
    const payLinesArr = getPaymentLines(contract, finalTotal, lang);
    payLinesArr.forEach(l=> writeWrapped(`Payment: ${l}`, 9, false, 0));
    y+=1;
    writeWrapped(getNotInc(contract,lang), 9, false, 0.5);
    writeWrapped(lang==="hi" ? "नियम व शर्तें:" : "TERMS & CONDITIONS:", 10, true, 0.5);
    doc.setFont("helvetica","normal"); doc.setFontSize(7.5);
    const pdfTerms = getTerms(contract,lang);
    pdfTerms.forEach((term,idx)=>{ const lines = doc.splitTextToSize(`${idx+1}. ${term}`,182); if(y + lines.length*3.8 > 265){doc.addPage(); y=14;} doc.text(lines,14,y); y+=lines.length*3.8+0.5; });
    y+=2;
    if(y+42>280){ doc.addPage(); y=14; }
    try{
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=https://wa.me/91${compPhone || "9823000000"}`;
      const qrImg = await fetch(qrUrl).then(r=>r.blob()).then(b=>new Promise<string>((res)=>{ const fr=new FileReader(); fr.onload=()=>res(String(fr.result)); fr.readAsDataURL(b); })).catch(()=> "");
      if(qrImg) doc.addImage(qrImg, "PNG", 150, y, 24, 24);
    }catch(e){}
    if(clientSign){ try{ doc.addImage(clientSign, "PNG", 14, y, 45, 14); }catch(e){} }
    if(contractorSign){ try{ doc.addImage(contractorSign, "PNG", 85, y, 45, 14); }catch(e){} }
    y+=18;
    writeWrapped(`Signature: Client ${clientNameFixed||""}`, 10, false, 0.5);
    writeWrapped(`Contractor __________  Stamp: __________  Date: ${today}`, 10, false, 0.5);
    writeWrapped(`QR is for WhatsApp Chat Only - Not UPI Payment`, 8, false, 0.5);
    const totalPages = doc.getNumberOfPages();
    for(let p=1;p<=totalPages;p++){ doc.setPage(p); doc.setFontSize(8); doc.setTextColor(100,100,100); const footerLines = doc.splitTextToSize(`Page ${p} of ${totalPages} | ${quoteNo} | Total Rs.${inr(finalTotal)} | ${COMPANY.name}`, 182); doc.text(footerLines, 14, 290); }
    const e={name:capName(cname),geo,built:built115,total:finalTotal,gstMode:gstOn?"With GST":"GST Extra",contract:contract,date:today,quoteNo};
    const nh=dedupeHistory([e,...history.filter(h=>h.quoteNo!==quoteNo)].slice(0,20)); setHistory(nh);
    try{ localStorage.setItem("aw_history",JSON.stringify(nh)); }catch(err){}
    setIsLocked(true);
    setSaveMsg(`✅ ${t.savedMsg} - ${quoteNo} - PDF Bani`);
    doc.save(`${COMPANY.name}_${quoteNo}_${built115}.pdf`);
  };

  const newQuote = ()=>{ const q=makeQuote(); setQuoteNo(q); setCname(""); setCphone(""); setPlot("2000"); setCov(64); setStoreys("1"); setBhk(2); setPhase(1); setSitePhoto(""); setClientSign(""); setContractorSign(""); setIsLocked(false); setDiscount(0); setAdvance(0); setGstOn(false); setSaveMsg(""); setToday(getTodayStr()); setValidTill(getValidTillStr()); editedIds.current.clear(); try{ localStorage.setItem("aw_quote",q); }catch(e){} alert(lang==="hi" ? `Naya Quote: ${q} - Profit 18% LOCK` : `New Quote: ${q} - Profit 18% LOCK`); };

  useEffect(()=>{ setToday(getTodayStr()); setValidTill(getValidTillStr()); setQuoteNo(makeQuote()); },[]);
  useEffect(()=>{ rebuildBOQ(false); },[]);
  useEffect(()=>{
    const load = async()=>{
      try{
        const r = await fetch(`/api/calculate?city=${encodeURIComponent(geo)}&state=${encodeURIComponent(geoState)}&plotArea=${plot||2000}&storeys=${storeys||1}`);
        const j = await r.json();
        setBackendData(j);
        if(j?.materials?.cement) setMarketCement(Number(j.materials.cement));
        if(j?.materials?.steel) setMarketSteel(Number(j.materials.steel));
        if(j?.market?.cement) setMarketCement(Number(j.market.cement));
        if(j?.market?.steel) setMarketSteel(Number(j.market.steel));
        // FINAL FIX - ASLI MARKET RATE - Route TS se cementRate / steelRate / editBothBoxes bhi lega - Sheet wala rate hi aayega - Omerga 375, Nagpur 355
        if(j?.cementRate) setMarketCement(Number(j.cementRate));
        if(j?.steelRate) setMarketSteel(Number(j.steelRate));
        if(j?.editBothBoxes?.cement?.rate) setMarketCement(Number(j.editBothBoxes.cement.rate));
        if(j?.editBothBoxes?.steel?.rate) setMarketSteel(Number(j.editBothBoxes.steel.rate));
        if(j?.rateSource?.currency?.usdInr) setUsdInr(j.rateSource.currency.usdInr);
      }catch(e){}
    };
    load();
  },[geo, geoState]);
  useEffect(()=>{ if(mats.length===0) return; const tt=setTimeout(()=>rebuildBOQ(true), 150); return ()=>clearTimeout(tt); },[geo,pkg,contract,bhk,storeys,plot,cov,pkgOverride, geoState, lang, mistriRate, beldarRate, marketCement, marketSteel]);
  useEffect(()=>{ try{ const h=JSON.parse(localStorage.getItem("aw_history")||"[]"); setHistory(Array.isArray(h)?h:[]); const d=JSON.parse(localStorage.getItem("aw_draft")||"{}"); if(d.cname) setCname(d.cname); if(d.cphone) setCphone(d.cphone);
    const c=JSON.parse(localStorage.getItem("aw_company")||"{}"); if(c.phone) setCompPhone(c.phone); if(c.address) setCompAddress(c.address); if(c.email) setCompEmail(c.email); if(c.upi) setCompUpi(c.upi); if(c.logo) setCompLogo(c.logo); if(c.gstin && c.gstin.length>=10) setCompGstin(c.gstin); if(c.pan && c.pan.length>=8) setCompPan(c.pan);
    const s=JSON.parse(localStorage.getItem("aw_sign")||"{}"); if(s.client) setClientSign(s.client); if(s.contractor) setContractorSign(s.contractor);
  }catch(e){} },[]);
  useEffect(()=>{ try{ localStorage.setItem("aw_draft", JSON.stringify({cname,cphone,geo,plot,storeys,pkg,bhk})); }catch(e){} },[cname,cphone,geo,plot,storeys,pkg,bhk]);
  useEffect(()=>{ try{ localStorage.setItem("aw_company", JSON.stringify({phone:compPhone,address:compAddress,email:compEmail,upi:compUpi,logo:compLogo,gstin:compGstin,pan:compPan})); }catch(e){} },[compPhone,compAddress,compEmail,compUpi,compLogo,compGstin,compPan]);
  useEffect(()=>{ try{ localStorage.setItem("aw_sign", JSON.stringify({client:clientSign,contractor:contractorSign})); }catch(e){} },[clientSign,contractorSign]);

  const filteredHistory = history.filter(h=> (h.name||"").toLowerCase().includes(historySearch.toLowerCase()) || (h.quoteNo||"").toLowerCase().includes(historySearch.toLowerCase()) || (h.geo||"").toLowerCase().includes(historySearch.toLowerCase()) || String(h.total||"").includes(historySearch));
  const dedupedHistory = dedupeHistory(filteredHistory);
  const advanceLabelFixed = getAdvanceLabelFixed(advance===0?0:30);

  return (
  <div className="min-h-screen bg-[#02020a] text-white p-2 pb-32" style={{ background: ABUILDWISE_DESIGN.primary }}>
    <div className="max-w-[720px] mx-auto min-w-0">
      <div className="bg-[#0f141f] border border-[#d4af37]/20 rounded-2xl px-4 py-3 mb-2 text-center min-w-0">
        <b className="break-words text-[16px] leading-snug block">{COMPANY.name}</b>
        <div className="text-[11px] text-[#d4af37] font-bold">{ABUILDWISE_DESIGN.tagline}</div>
        {compLogo && <img src={compLogo} alt="Logo" className="mx-auto h-[60px] object-contain mt-2 bg-white rounded p-1" />}
        <label className="block mt-2 text-[11px] text-white/60 cursor-pointer break-words">{lang==="hi" ? "📷 Company Logo Upload - PDF me bhi jayega" : "📷 Company Logo Upload - Will also appear in PDF"}<input type="file" accept="image/*" className="hidden" onChange={e=>{ const f=e.target.files?.[0]; if(f){ const r=new FileReader(); r.onload=()=>setCompLogo(String(r.result)); r.readAsDataURL(f); } }} /></label>
        <div className="grid grid-cols-2 gap-1.5 mt-2 text-left min-w-0">
          <input value={compPhone} onChange={e=>setCompPhone(e.target.value)} placeholder={lang==="hi" ? "Phone: Apna number likho * - Client se alag hona chahiye" : "Phone: Enter your number * - Must be different from Client"} className="bg-black border border-white/20 rounded-full px-3 py-2 text-[12px] placeholder:text-white/40 min-w-0 break-words" />
          <input value={compAddress} onChange={e=>setCompAddress(e.target.value)} placeholder={lang==="hi" ? "Address: Gaon / City - Email nahi *" : "Address: Village / City - Do not enter Email here *"} className="bg-black border border-white/20 rounded-full px-3 py-2 text-[12px] placeholder:text-white/40 min-w-0 break-words" />
        </div>
        <details className="mt-2 text-left">
          <summary className="text-[12px] text-[#d4af37] font-bold cursor-pointer text-center">{lang==="hi" ? "⚙️ Company Details - Ek baar bharo" : "⚙️ Company Details - Fill once"}</summary>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            <input value={compEmail} onChange={e=>setCompEmail(e.target.value)} placeholder="Email: akshaypatle9425@gmail.com - Optional" className="bg-black border border-white/20 rounded-full px-3 py-2 text-[12px] placeholder:text-white/40 min-w-0 break-words" />
            <input value={compUpi} onChange={e=>setCompUpi(e.target.value)} placeholder={lang==="hi" ? "UPI ID: Advance ke liye - Header me nahi dikhega" : "UPI ID: For Advance - Will not show in Header"} className="bg-black border border-white/20 rounded-full px-3 py-2 text-[12px] placeholder:text-white/40 min-w-0 break-words" />
            <input value={compGstin} onChange={e=>setCompGstin(e.target.value)} placeholder={lang==="hi" ? "GSTIN: 22XXXXX - Sahi ho to hi dalo, nahi to khaali chhodo" : "GSTIN: 22XXXXX - Enter only if correct, else leave blank"} className="bg-black border border-white/20 rounded-full px-3 py-2 text-[12px] placeholder:text-white/40 min-w-0 break-words" />
            <input value={compPan} onChange={e=>setCompPan(e.target.value)} placeholder={lang==="hi" ? "PAN: ABCDE1234F - Sahi ho to hi dalo, nahi to khaali chhodo" : "PAN: ABCDE1234F - Enter only if correct, else leave blank"} className="bg-black border border-white/20 rounded-full px-3 py-2 text-[12px] placeholder:text-white/40 min-w-0 break-words" />
            <input value={plotNo} onChange={e=>setPlotNo(e.target.value)} placeholder="Plot No: Plot No. / Survey No." className="bg-black border border-white/20 rounded-full px-3 py-2 text-[12px] placeholder:text-white/40 min-w-0 break-words" />
            <input value={fullAddress} onChange={e=>setFullAddress(e.target.value)} placeholder={lang==="hi" ? "Full Site Address: Road / Gaon / Tehsil / District" : "Full Site Address: Road / Village / Tehsil / District"} className="bg-black border border-white/20 rounded-full px-3 py-2 text-[12px] placeholder:text-white/40 min-w-0 break-words" />
          </div>
        </details>
        <div className="flex justify-center mt-2">
          <div className="flex bg-black rounded-full p-1 gap-1 border border-white/20">
            <button onClick={()=>setLang("en")} className={`px-4 py-1.5 rounded-full text-[12px] font-bold ${lang==="en"?"bg-[#d4af37] text-black":"text-white/70"}`}>English</button>
            <button onClick={()=>setLang("hi")} className={`px-4 py-1.5 rounded-full text-[12px] font-bold ${lang==="hi"?"bg-[#d4af37] text-black":"text-white/70"}`}>हिंदी</button>
          </div>
        </div>
        <div className="text-[11px] mt-1 break-words leading-relaxed">Quote: {quoteNo} | Date: {today} | {t.valid}: {validTill} (30 Days) {isLocked && <span className="bg-green-500 text-white px-2 py-0.5 rounded-full font-bold">🔒 LOCKED</span>} <button onClick={newQuote} className="ml-1 px-2 py-0.5 rounded-full bg-[#d4af37] text-black font-bold">{t.newQuote}</button>
        {isLocked && <button onClick={unlockQuote} className="ml-1 px-2 py-0.5 rounded-full bg-red-500 text-white font-bold">🔓 {t.unlockBtn}</button>}
        </div>
        {saveMsg && <div className="text-[12px] mt-1 bg-green-500 text-white px-2 py-1 rounded-full font-bold break-words">{saveMsg}</div>}
      </div>

      <div className="flex justify-between items-center bg-[#0f141f] border rounded-2xl px-4 py-2.5 mb-2 min-w-0 flex-wrap gap-2">
        <b className="break-words">{t.appTitle}</b>
        <div className="flex bg-black rounded-full p-1 gap-1 flex-wrap">
          <button onClick={()=>setView("all")} className={`px-2 py-1 rounded-full text-[11px] font-bold ${view==="all"?"bg-white text-black":"text-white/70"}`}>All: {mats.length}</button>
          <button onClick={()=>setView("owner")} className={`px-2 py-1 rounded-full text-[11px] font-bold ${view==="owner"?"bg-white text-black":"text-white/70"}`}>Owner: {ownerMats.length}</button>
          <button onClick={()=>setView("contractor")} className={`px-2 py-1 rounded-full text-[11px] font-bold ${view==="contractor"?"bg-[#d4af37] text-black":"text-white/70"}`}>Contractor: {contMats.length}</button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1 mb-2">{[1,2,3].map(n=><button key={n} onClick={()=>setPhase(n)} className={`text-center text-[11px] py-1.5 rounded-full font-bold break-words ${phase===n?"bg-[#d4af37] text-black":"bg-white/10"}`}>{n===1?"1. Contract":n===2?"2. Location":"3. Final"}</button>)}</div>

      <div className="bg-black/60 border border-cyan-400/20 rounded-2xl px-3 py-2 mb-3 text-center min-w-0">
        <div className="text-[12px] text-[#d4af37] font-bold break-words">Built-up {built115} Sqft ({sqmt} Sqmt) | {today} | {geo} - {geoState}</div>
        <div className="font-black text-[18px] break-words">Total {displaySymbol}{inr(displayTotal)} | {contractLabel(contract,"en")}</div>
        {view==="contractor" ? (
          <div className="text-[12px] flex flex-col gap-0.5 break-words">
            <span>Owner Rs.{inr(ownerCost)} {contract!=="full" ? (lang==="hi" ? "(Client dega - Total me 0)" : "(Client will provide - 0 in Total)") : ""}</span>
            <span>Contractor Rs.{inr(contCost)}</span>
            <span>Profit Rs.{inr(profit)} - Only For You</span>
            <span className="font-bold">Total = Rs.{inr(baseTotal)}</span>
          </div>
        ) : (
          <div className="text-[12px] break-words">Client Total - {displaySymbol}{inr(displayTotal)} | Effective {displaySymbol}{effRateDisplay}/sqft | {contractLabel(contract,"en")}</div>
        )}
        <div className="text-[12px] text-cyan-300 mt-1 break-words">{plotNum} x {cov}% = {ground} + 15% {extra} = {built115} | {gstOn?`GST CGST ${inr(cgst)} + SGST ${inr(sgst)}`:t.gstExtra} | Effective {displaySymbol}{effRateDisplay}/sqft</div>
        <div className="text-[11px] italic break-words">{inWords(finalTotal)}</div>
        {view==="contractor" && <div className="text-[11px] text-[#d4af37] break-words">BOQ Rs.{inr(subTotal)} + Profit {profitP}% Rs.{inr(profit)} = Total Rs.{inr(baseTotal)} - Only For You</div>}
        {discountAmt>0 && <div className="text-[12px] text-green-400 break-words">Discount: -Rs.{inr(discountAmt)}</div>}
        {advance>0 && <div className="text-[12px] break-words">Advance: Rs.{inr(advance)} | Balance: Rs.{inr(Math.max(0, finalTotal-advance))}</div>}
        {advance===0 && <div className="text-[11px] text-yellow-200 break-words">{lang==="hi" ? "Advance: 0 - Plinth par 30% milega" : "Advance: 0 - 30% will be received on Plinth"}</div>}
        <div className="text-[11px] mt-1 bg-white/10 rounded p-1 break-words">{advanceLabelFixed} | Grand Total Fixed: {displaySymbol}{inr(grandTotalToShow)} | Steel: {STEEL_GRADE_FIXED}</div>
        {/* PAGE 1 SE MISTRI / BELDAR RATE HATAYA - SIRF PDF ME DIKHEGA - HIDE_LABOUR_ON_PAGE1 = true */}
        {!HIDE_LABOUR_ON_PAGE1 && <div className="text-[11px] mt-1 bg-white/10 rounded p-1 break-words">Location: {geo} - Mistri Rs.{locRate.mistri} / Beldar Rs.{locRate.beldar} | Without Material: 9 Included + 4 Separate - Tiles Alag, Curing Included - Excavation Se Flooring Tak - Market Rate Har Item Par</div>}
        {HIDE_LABOUR_ON_PAGE1 && <div className="text-[11px] mt-1 bg-white/10 rounded p-1 break-words">Location: {geo} | Without Material: 9 Included + 4 Separate - Tiles Alag, Curing Included - Excavation Se Flooring Tak - Market Rate Har Item Par</div>}
      </div>

      {/* PHASE 1 */}
      {phase===1 && (
        <div className="bg-[#0f141f] border rounded-2xl p-3 space-y-2">
          <b>{t.page1}</b>
          <input value={cname} onChange={e=>setCname(e.target.value)} placeholder={t.clientName} className="w-full bg-black border border-white/20 rounded-xl px-3 py-2 text-sm" />
          <input value={cphone} onChange={e=>setCphone(e.target.value.replace(/\D/g,"").slice(0,10))} placeholder={t.clientPhone} className="w-full bg-black border border-white/20 rounded-xl px-3 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <button onClick={()=>setContract("full")} className={`p-2 rounded-xl text-xs font-bold ${contract==="full"?"bg-[#d4af37] text-black":"bg-white/10"}`}>{t.withMat}</button>
            <button onClick={()=>setContract("centering")} className={`p-2 rounded-xl text-xs font-bold ${contract==="centering"?"bg-[#d4af37] text-black":"bg-white/10"}`}>{t.withoutMat}</button>
            <button onClick={()=>setContract("labour")} className={`p-2 rounded-xl text-xs font-bold ${contract==="labour"?"bg-[#d4af37] text-black":"bg-white/10"}`}>{t.labourOnly}<div className="text-[10px] font-normal">{t.onlyLabourDesc}</div></button>
            <button onClick={()=>setContract("item")} className={`p-2 rounded-xl text-xs font-bold ${contract==="item"?"bg-[#d4af37] text-black":"bg-white/10"}`}>{t.itemRate}<div className="text-[10px] font-normal">{t.itemDesc}</div></button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs">Plot Sqft<input value={plot} onChange={e=>setPlot(e.target.value.replace(/\D/g,""))} placeholder={t.onlyNumber} className="w-full bg-black border border-white/20 rounded-xl px-3 py-2 text-sm mt-1" /></label>
            <label className="text-xs">Coverage %<input type="number" value={cov} onChange={e=>setCov(Number(e.target.value))} className="w-full bg-black border border-white/20 rounded-xl px-3 py-2 text-sm mt-1" /></label>
          </div>
          <div>
            <p className="text-xs mb-1">Storeys - {getLabel(storeys,lang)}</p>
            {/* STORIES - 1 BOX - G+0 SE G+50 TAK - ABUILDWISE */}
            <select value={storeys} onChange={e=>setStoreys(e.target.value)} className="w-full bg-black border border-white/20 rounded-xl px-3 py-2.5 text-sm font-bold text-white">
              {STORIES_0_TO_50.map((sLabel, sIdx)=>{
                const sVal = String(sIdx + 1);
                return <option key={sLabel} value={sVal}>{sLabel} - {getLabel(sVal, lang)}</option>;
              })}
            </select>
          </div>
          <div>
            <p className="text-xs mb-1">{t.bhkSelect}</p>
            <div className="flex gap-1">{[1,2,3].map(b=><button key={b} onClick={()=>setBhk(b)} className={`px-4 py-1.5 rounded-full text-xs font-bold ${bhk===b?"bg-[#d4af37] text-black":"bg-white/10"}`}>{b} BHK</button>)}</div>
          </div>
          {contract==="full" && (
            <div>
              <p className="text-xs mb-1">Package - Rs./sqft</p>
              <div className="grid grid-cols-3 gap-1">{(["basic","standard","premium"] as const).map(p=><button key={p} onClick={()=>setPkg(p)} className={`p-2 rounded-xl text-xs font-bold ${pkg===p?"bg-[#d4af37] text-black":"bg-white/10"}`}>{p}<br/>Rs.{pkgRates[p]}</button>)}</div>
              {editPkg ? <div className="flex flex-col gap-1 mt-2 min-w-0"><div className="flex gap-1 min-w-0"><input value={eRate} onChange={e=>setERate(e.target.value.replace(/\D/g,""))} placeholder="New Rate" className="flex-1 bg-black border rounded-xl px-3 py-2 text-sm min-w-0" /></div><div className="flex gap-1"><button onClick={savePkg} className="flex-1 bg-green-500 px-3 py-2 rounded-xl text-sm font-bold">Save</button><button onClick={()=>setEditPkg(null)} className="flex-1 bg-white/10 px-3 py-2 rounded-xl text-sm">X</button></div></div> : <button onClick={()=>setEditPkg(pkg as any)} className="text-xs text-[#d4af37] mt-1">Edit {pkg} Rate</button>}
            </div>
          )}
          <button onClick={()=>setPhase(2)} className="w-full bg-[#d4af37] text-black font-bold py-2.5 rounded-xl">{t.nextLoc}</button>
        </div>
      )}

      {/* PHASE 2 */}
      {phase===2 && (
        <div className="bg-[#0f141f] border rounded-2xl p-3 space-y-2">
          <b>Page 2 - Location + GST + Currency</b>
          <div className="relative">
            <input value={geo} onChange={e=>{setGeo(e.target.value); setShowCityDrop(true);}} onFocus={()=>setShowCityDrop(true)} placeholder={t.searchCity} className="w-full bg-black border border-white/20 rounded-xl px-3 py-2 text-sm" />
            {showCityDrop && <div className="absolute z-20 w-full bg-white text-black rounded-xl max-h-[180px] overflow-auto mt-1">{filteredCities.slice(0,30).map(c=><button key={c} onClick={()=>{setGeo(c); setGeoState(getStateForCity(c,geoState)); setShowCityDrop(false);}} className="block w-full text-left px-3 py-2 text-sm border-b">{c} - {getStateForCity(c,geoState)}</button>)}</div>}
          </div>
          <div className="flex gap-2">
            <button onClick={gps} className="flex-1 bg-cyan-500 text-black font-bold py-2 rounded-xl text-sm">📍 GPS - {gpsOk?"Done":"Get Location"}</button>
            <input value={geoState} onChange={e=>setGeoState(e.target.value)} placeholder={t.stateLabel} className="flex-1 bg-black border border-white/20 rounded-xl px-3 py-2 text-sm" />
          </div>
          <div className="text-xs bg-white/10 rounded-xl p-2">City Rate: Rs.{cityRate}/sqft | Mistri Rs.{locRate.mistri} | Beldar Rs.{locRate.beldar} | Cement Rs.{marketCement||359} | Steel Rs.{marketSteel||68} ({STEEL_GRADE_FIXED})</div>
          <div className="flex gap-2">
            <button onClick={()=>setGstOn(!gstOn)} className={`flex-1 py-2 rounded-xl text-xs font-bold ${gstOn?"bg-green-500 text-white":"bg-white/10"}`}>{gstOn?t.gstOnLabel:t.gstOffLabel}</button>
            <button onClick={()=>setCurrencyMode(currencyMode==="INR"?"USD":"INR")} className="px-3 py-2 rounded-xl bg-white/10 text-xs font-bold">{currencyMode==="INR"?"Rs. INR → $ USD":"$ USD → Rs. INR"}</button>
          </div>
          {currencyMode==="USD" && <input type="number" value={usdInr} onChange={e=>setUsdInr(Number(e.target.value))} placeholder="USD to INR Rate - 88.5" className="w-full bg-black border rounded-xl px-3 py-2 text-sm" />}
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs">Discount Rs.<input type="number" value={discount||""} onChange={e=>setDiscount(Number(e.target.value))} className="w-full bg-black border rounded-xl px-3 py-2 text-sm mt-1" /></label>
            <label className="text-xs">Advance Rs.<input type="number" value={advance||""} onChange={e=>setAdvance(Number(e.target.value))} className="w-full bg-black border rounded-xl px-3 py-2 text-sm mt-1" /></label>
          </div>
          <label className="block text-xs">{t.sitePhotoLabel}<input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0]; if(f){const r=new FileReader(); r.onload=()=>setSitePhoto(String(r.result)); r.readAsDataURL(f);}}} className="block mt-1 text-xs" />{sitePhoto && <span className="text-green-400">✅ {t.photoSelected}</span>}</label>
          <div className="flex gap-2">
            <button onClick={()=>setPhase(1)} className="flex-1 bg-white/10 py-2.5 rounded-xl font-bold">{t.back}</button>
            <button onClick={()=>setPhase(3)} className="flex-1 bg-[#d4af37] text-black py-2.5 rounded-xl font-bold">{t.nextFinal}</button>
          </div>
        </div>
      )}

      {/* PHASE 3 */}
      {phase===3 && (
        <div className="space-y-2">
          <div className="bg-[#0f141f] border rounded-2xl p-3">
            <b>BOQ - {list.length} Items - {t.final}</b>
            {/* NAYA ADD - CLEAR BOQ - Client ko dene se pehle - Excavation, PCC, Foundation, RCC Column, Beam, Slab, Brickwork, Plaster, Flooring alag-alag */}
            <div className="text-[11px] mt-1 bg-white/10 rounded p-1 break-words">Clear BOQ: {CLEAR_BOQ_9_BEFORE_CLIENT.join(" | ")} - Har Item Me Matra + Rate + Total Alag</div>
            <div className="space-y-2 mt-2">
              {list.map((m,idx)=>{
                const realIdx = mats.findIndex(x=>x===m);
                return (
                <div key={m.id} className="bg-black/40 border border-white/10 rounded-xl p-2 min-w-0 overflow-hidden">
                  <div className="flex justify-between gap-2"><b className="text-sm">{idx+1}. {m.name}</b><b className="text-sm whitespace-nowrap">Rs.{inr(m.qty*m.rate)}</b></div>
                  <div className="text-[11px] text-white/60">{m.qty} {m.unit} x Rs.{m.rate} | {m.displayFactor} | {companyLabelFixed(m.cat)} - {shouldShowCompanies(m.cat)?m.company:"Labour"} | Market Rate Rs.{m.rate}</div>
                  {shouldShowCompanies(m.cat) && <div className="flex gap-1 flex-wrap mt-1">{m.companies.map((c,ci)=><button key={c} onClick={()=>changeCompany(m.id,ci)} className={`px-2 py-1 rounded-full text-[11px] ${m.company===c?"bg-[#d4af37] text-black font-bold":"bg-white/10"}`}>{c}</button>)}</div>}
                  {/* HAR EDIT BUTTON ME 2 LINE BOX - Line 1 = Qty + Rate, Line 2 = Save + X - Box bahar nahi jayega */}
                  {editMat===idx ? <div className="flex flex-col gap-1 mt-2 min-w-0"><div className="flex gap-1 min-w-0"><input value={eQty} onChange={e=>setEQty(e.target.value.replace(/\D/g,""))} placeholder="Qty" className="flex-1 bg-black border rounded-lg px-2 py-1 text-sm min-w-0" /><input value={eMatRate} onChange={e=>setEMatRate(e.target.value.replace(/\D/g,""))} placeholder="Rate" className="flex-1 bg-black border rounded-lg px-2 py-1 text-sm min-w-0" /></div><div className="flex gap-1"><button onClick={()=>saveMat(idx)} className="flex-1 bg-green-500 px-2 py-1.5 rounded-lg text-sm font-bold">Save</button><button onClick={()=>setEditMat(null)} className="flex-1 bg-white/10 px-2 py-1.5 rounded-lg text-sm">X</button></div></div> : <button onClick={()=>{setEditMat(idx); setEQty(String(m.qty)); setEMatRate(String(m.rate));}} className="text-[11px] text-[#d4af37] mt-1">Edit Qty / Rate</button>}
                </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white text-black rounded-2xl p-3">
            <b className="text-sm">{t.signHint}</b>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <SignatureBox label={t.clientSign} value={clientSign} onChange={setClientSign} hint={t.signHint} clearLabel={t.clear} />
              <SignatureBox label={t.contractorSign} value={contractorSign} onChange={setContractorSign} hint={t.signHint} clearLabel={t.clear} />
            </div>
            <div className="text-[11px] mt-1 text-center">{t.signDate} - {today} | {t.companySeal} / {t.stamp}</div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button onClick={saveEst} className="bg-green-500 font-bold py-3 rounded-xl">{t.save}</button>
            <button onClick={wa} className="bg-[#25D366] text-black font-bold py-3 rounded-xl">{t.whatsapp}</button>
          </div>
          <button onClick={pdf} className="w-full bg-[#d4af37] text-black font-bold py-3 rounded-xl text-base">📄 {t.download} - {displaySymbol}{inr(displayTotal)}</button>
          <button onClick={()=>setPhase(2)} className="w-full bg-white/10 py-2.5 rounded-xl font-bold">{t.back}</button>

          <div className="bg-[#0f141f] border rounded-2xl p-3">
            <div className="flex justify-between items-center"><b>{t.history} ({dedupedHistory.length})</b><div className="flex gap-1"><button onClick={exportBackup} className="text-[11px] bg-white/10 px-2 py-1 rounded-full">Backup</button><button onClick={clearHistory} className="text-[11px] bg-red-500 px-2 py-1 rounded-full">Clear All</button></div></div>
            <input value={historySearch} onChange={e=>setHistorySearch(e.target.value)} placeholder={t.searchHistory} className="w-full bg-black border rounded-xl px-3 py-2 text-sm mt-2" />
            {dedupedHistory.length===0 ? <p className="text-xs text-white/50 mt-2">{t.noHistory}</p> : dedupedHistory.map((h:any)=><div key={h.quoteNo} className="flex justify-between items-center bg-black/40 rounded-xl px-3 py-2 mt-1 text-xs"><span>{h.name||h.clientName} - {h.geo} - {h.built} Sqft - Rs.{inr(h.total)} - {h.quoteNo}</span><button onClick={()=>deleteOneHistory(h.quoteNo)} className="bg-red-500 px-2 py-1 rounded-full">{t.deleteBtn}</button></div>)}
          </div>
        </div>
      )}

    </div>
  </div>
  );
}
// ===== PAGE 2 END - FINAL =====

// ===== PAGE 1 END - YAHAN SE PAGE 2 SHURU HOGA - KHALI LINE CHHODNA =====
