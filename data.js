// ============================================================
// data.js — SafeRoute Static Seed Data Layer
// Zero build tools. Pure ES6 module-style globals.
// ============================================================

// ── API KEY (persisted in localStorage) ─────────────────────
let MAPS_EMBED_API_KEY = localStorage.getItem("saferoute_embed_key") || "";

// ── PUNE LANDMARKS ───────────────────────────────────────────
const PUNE_LOCATIONS = [
  { id: "sppu",        label: "Savitribai Phule Pune University (SPPU Main Gate)", mapQuery: "Savitribai Phule Pune University Main Gate, Pune" },
  { id: "shivajinagar",label: "Shivajinagar Metro Station",                         mapQuery: "Shivajinagar Metro Station, Pune" },
  { id: "fc_road",     label: "Fergusson College (FC) Road",                         mapQuery: "Fergusson College Road, Pune" },
  { id: "kothrud",     label: "Kothrud Bus Stand",                                   mapQuery: "Kothrud Bus Stand, Pune" },
  { id: "viman_nagar", label: "Viman Nagar IT Park",                                 mapQuery: "Viman Nagar IT Park, Pune" },
  { id: "koregaon",    label: "Koregaon Park Lane 7",                                mapQuery: "Koregaon Park Lane 7, Pune" },
  { id: "custom",      label: "Enter custom address…",                               mapQuery: "" },
];

// ── ROUTE DEFINITIONS (3 per O→D pair, dynamically scored) ──
// Base sub-scores out of 100; engine applies time/pref weights
const ROUTE_TEMPLATES = [
  {
    id: "route_a",
    name: "Well-Lit Arterial Corridor",
    description: "Via FC Road / JM Road Main Stretch — wide lit arterial, active shops, Metro connection.",
    waypoint: "FC Road, Pune, Maharashtra, India",
    baseScores: { lighting: 88, activeAreas: 85, accessibleTransport: 78, footpathAccess: 72, helpPoints: 80 },
    etaWalking: 22, etaTransit: 14, etaDriving: 10,
    pills: ["Well-lit arterial", "2 step-free Metro/Bus stops", "5 active commercial spots", "2 verified help points"],
    checkpoints: [
      { label: "Departing", note: "Starting on well-lit FC Road main stretch. Street lights active, 7 shops open.", icon: "🚶‍♀️" },
      { label: "Shivajinagar Metro", note: "Passing Accessible Metro/Bus Stop & Verified 24/7 Pharmacy 120m ahead.", icon: "🚇" },
      { label: "JM Road", note: "Heads-Up: Community-verified broken streetlight 80m ahead (confirmed by 4 commuters). Stay on main road.", icon: "⚠️" },
      { label: "Destination", note: "Reached destination safely via well-lit arterial corridor.", icon: "✅" },
    ],
  },
  {
    id: "route_b",
    name: "Accessible Transit Feeder Corridor",
    description: "Via Shivajinagar Metro & Main Bus Corridor — step-free infrastructure, frequent service.",
    waypoint: "Shivajinagar Bus Stand, Pune, Maharashtra, India",
    baseScores: { lighting: 80, activeAreas: 76, accessibleTransport: 95, footpathAccess: 90, helpPoints: 82 },
    etaWalking: 28, etaTransit: 12, etaDriving: 13,
    pills: ["Step-free Metro access", "3 PMPML bus stops", "Wheelchair ramps", "1 Sakhi Help Point"],
    checkpoints: [
      { label: "Departing", note: "Boarding accessible transit feeder. All stops have ramps and tactile paving.", icon: "♿" },
      { label: "Metro Feeder Stop", note: "Connecting to Metro Line 1. Well-lit covered platform, security guard present.", icon: "🚍" },
      { label: "Bus Corridor", note: "Main PMPML corridor — high foot traffic, CCTV active overhead.", icon: "📷" },
      { label: "Destination", note: "Arrived via step-free transit corridor. Sakhi Centre 200m to your left.", icon: "✅" },
    ],
  },
  {
    id: "route_c",
    name: "Direct Inner Shortcut",
    description: "Faster ETA via inner lanes — fewer active shops, darker stretches at night.",
    waypoint: "Model Colony, Pune, Maharashtra, India",
    baseScores: { lighting: 55, activeAreas: 48, accessibleTransport: 50, footpathAccess: 60, helpPoints: 45 },
    etaWalking: 16, etaTransit: 11, etaDriving: 7,
    pills: ["Fastest route", "Fewer active areas at night", "Limited lighting on inner lanes", "No step-free segments"],
    checkpoints: [
      { label: "Departing", note: "Inner shortcut — faster but fewer lit stretches. Recommended in daylight only.", icon: "⚡" },
      { label: "Model Colony Lane", note: "Narrower lane, fewer shops open. Keep to lit side of road.", icon: "🌙" },
      { label: "Inner Junction", note: "No CCTV at this junction. Community-flagged isolated stretch.", icon: "⚠️" },
      { label: "Destination", note: "Reached destination. Consider this route only during daytime.", icon: "⚠️" },
    ],
  },
];

// ── COMMUNITY REPORTS ─────────────────────────────────────────
// 12 pre-seeded realistic Pune reports; stored/extended in localStorage
const DEFAULT_REPORTS = [
  { id: "r1",  corridor: "route_a", category: "Broken Streetlight",   severity: "High",   note: "3 consecutive lights out near Goodluck Chowk.",           confirmations: 4, status: "verified",  createdAt: Date.now() - 2*86400000,  expiryDays: 14 },
  { id: "r2",  corridor: "route_a", category: "Harassment Hotspot",   severity: "High",   note: "Reported catcalling near Chaturshringi temple side lane.",  confirmations: 6, status: "verified",  createdAt: Date.now() - 4*86400000,  expiryDays: 14 },
  { id: "r3",  corridor: "route_a", category: "Broken Footpath",      severity: "Medium", note: "Broken tiles near FC College gate — tripping hazard.",       confirmations: 3, status: "verified",  createdAt: Date.now() - 1*86400000,  expiryDays: 7  },
  { id: "r4",  corridor: "route_b", category: "Inaccessible Transit", severity: "High",   note: "Wheelchair ramp at Shivajinagar Bus Stand broken.",          confirmations: 5, status: "verified",  createdAt: Date.now() - 3*86400000,  expiryDays: 14 },
  { id: "r5",  corridor: "route_b", category: "Broken Streetlight",   severity: "Medium", note: "Light flickering outside Shivajinagar Metro exit.",          confirmations: 2, status: "pending",   createdAt: Date.now() - 1*86400000,  expiryDays: 7  },
  { id: "r6",  corridor: "route_b", category: "Broken Footpath",      severity: "Low",    note: "Uneven footpath near Deccan bus stop.",                      confirmations: 1, status: "pending",   createdAt: Date.now() - 6*86400000,  expiryDays: 7  },
  { id: "r7",  corridor: "route_c", category: "Isolated Stretch",     severity: "High",   note: "Inner Model Colony lane is unlit after 8 PM.",              confirmations: 7, status: "verified",  createdAt: Date.now() - 2*86400000,  expiryDays: 14 },
  { id: "r8",  corridor: "route_c", category: "Harassment Hotspot",   severity: "High",   note: "Persistent loitering near Model Colony inner junction.",     confirmations: 5, status: "verified",  createdAt: Date.now() - 5*86400000,  expiryDays: 14 },
  { id: "r9",  corridor: "route_c", category: "Broken Streetlight",   severity: "High",   note: "Entire inner lane dark — no functional streetlights.",       confirmations: 8, status: "verified",  createdAt: Date.now() - 1*86400000,  expiryDays: 14 },
  { id: "r10", corridor: "route_a", category: "Broken Footpath",      severity: "Medium", note: "Deep pothole near Law College Road junction.",              confirmations: 2, status: "pending",   createdAt: Date.now() - 7*86400000,  expiryDays: 14 },
  { id: "r11", corridor: "route_b", category: "Inaccessible Transit", severity: "Medium", note: "Lift at Shivajinagar Metro out of service.",                confirmations: 3, status: "verified",  createdAt: Date.now() - 2*86400000,  expiryDays: 7  },
  { id: "r12", corridor: "route_c", category: "Isolated Stretch",     severity: "Medium", note: "No shops or activity post 7 PM near shortcut junction.",    confirmations: 4, status: "verified",  createdAt: Date.now() - 3*86400000,  expiryDays: 14 },
];

// ── VERIFIED CLINICS & HELP POINTS (PS 02 SakhiCare) ──────────
const VERIFIED_CLINICS = [
  {
    id: "c1", name: "Pune Municipal One-Stop Sakhi Centre",
    type: "One-Stop Centre", address: "Near Sassoon Hospital, Pune",
    hours: "24/7", phone: "181",
    verificationSource: "PMC Women & Child Dept", lastUpdated: "Nov 2026",
    mapQuery: "Sassoon Hospital Pune",
    services: ["Crisis counselling", "Legal aid", "Medical referral", "Shelter coordination"],
    nextSteps: "If you have experienced violence, call 181 (Sakhi Helpline). Staff will guide you through medical, legal, and shelter options without disclosing your identity.",
  },
  {
    id: "c2", name: "Jehangir Hospital 24/7 Pharmacy",
    type: "24/7 Pharmacy", address: "32 Sassoon Road, Pune 411001",
    hours: "24/7", phone: "020-66814444",
    verificationSource: "Verified via PMC Health Directory", lastUpdated: "Nov 2026",
    mapQuery: "Jehangir Hospital Pune",
    services: ["Prescription dispensing", "Emergency medicines", "First aid supplies"],
    nextSteps: "Open round the clock. For medical emergencies, call 108. This pharmacy can direct you to nearest on-call doctor.",
  },
  {
    id: "c3", name: "Snehalaya Women's NGO Support Hub",
    type: "NGO / Support Centre", address: "Ahmednagar Road, Pune",
    hours: "Mon–Sat 9AM–7PM", phone: "020-26056000",
    verificationSource: "Verified via iCall / TISS Network", lastUpdated: "Oct 2026",
    mapQuery: "Snehalaya NGO Pune",
    services: ["Trauma counselling", "Legal documentation support", "Reintegration programs"],
    nextSteps: "Snehalaya provides survivor-centred support. Walk-in or call for appointment. All services are confidential and free.",
  },
  {
    id: "c4", name: "Sangam Police Women's Help Booth",
    type: "Police Booth", address: "FC Road Near Sangam Bridge, Pune",
    hours: "24/7", phone: "100 / 1091",
    verificationSource: "Pune City Police Dept", lastUpdated: "Nov 2026",
    mapQuery: "Sangam Bridge FC Road Pune",
    services: ["Immediate police response", "Escort service", "FIR filing assistance"],
    nextSteps: "Women's Help Booths have female officers on call. For immediate danger, call 112. For harassment FIR, call 1091.",
  },
  {
    id: "c5", name: "KEM Hospital OPD & Emergency",
    type: "Government Hospital", address: "Rasta Peth, Pune 411011",
    hours: "24/7 Emergency", phone: "020-26121111",
    verificationSource: "Maharashtra Health Dept", lastUpdated: "Nov 2026",
    mapQuery: "KEM Hospital Pune",
    services: ["Emergency care", "Free OPD", "Medico-legal certificate", "PMSSY services"],
    nextSteps: "KEM provides free emergency services. For medico-legal cases, ask for the Medical Social Worker on duty.",
  },
  {
    id: "c6", name: "iCall TISS Counselling Helpline",
    type: "Counselling Helpline", address: "Remote / Online",
    hours: "Mon–Sat 8AM–10PM", phone: "9152987821",
    verificationSource: "Tata Institute of Social Sciences (TISS)", lastUpdated: "Nov 2026",
    mapQuery: "TISS Mumbai iCall",
    services: ["Mental health counselling", "Trauma support", "Online sessions available"],
    nextSteps: "iCall offers professional counselling by trained psychologists. Completely confidential. Available in English, Hindi, and Marathi.",
  },
];

// ── SKILLING & WORK HUBS (PS 02 SakhiCare) ───────────────────
const SKILLING_HUBS = [
  {
    id: "s1", name: "Stree Shakti Women's Skilling Centre",
    address: "Kothrud, Pune", type: "Govt Skilling",
    programs: ["Digital literacy", "Tailoring & design", "Financial inclusion"],
    dayScore: 78, nightScore: 55,
    mapQuery: "Kothrud Bus Stand Pune",
    verificationSource: "Maharashtra Skill Development Dept", lastUpdated: "Nov 2026",
  },
  {
    id: "s2", name: "Cybage Software Women Returner Hub",
    address: "Viman Nagar IT Park, Pune", type: "Corporate Re-entry",
    programs: ["Tech refresher", "Interview prep", "Flexible remote roles"],
    dayScore: 88, nightScore: 70,
    mapQuery: "Viman Nagar IT Park Pune",
    verificationSource: "Nasscom Foundation", lastUpdated: "Oct 2026",
  },
  {
    id: "s3", name: "YWCA Pune Career Accelerator",
    address: "Shivajinagar, Pune", type: "NGO Skilling",
    programs: ["English communication", "Hospitality", "Placement support"],
    dayScore: 82, nightScore: 60,
    mapQuery: "YWCA Pune Shivajinagar",
    verificationSource: "YWCA India / UNDP", lastUpdated: "Nov 2026",
  },
  {
    id: "s4", name: "PMC Sakhi Udyog Women's BizHub",
    address: "Koregaon Park, Pune", type: "Entrepreneur Support",
    programs: ["MSME registration", "Microfinance linkage", "Market access"],
    dayScore: 85, nightScore: 68,
    mapQuery: "Koregaon Park Lane 7 Pune",
    verificationSource: "PMC Smart City / DPIIT", lastUpdated: "Nov 2026",
  },
  {
    id: "s5", name: "Infosys BPM Women's Leadership Programme",
    address: "Hinjewadi IT Park, Pune", type: "Corporate Re-entry",
    programs: ["Leadership coaching", "Data analytics", "Part-time / hybrid roles"],
    dayScore: 90, nightScore: 72,
    mapQuery: "Hinjewadi IT Park Pune",
    verificationSource: "Infosys Foundation / NASSCOM", lastUpdated: "Oct 2026",
  },
];

// ── INSTITUTIONAL DASHBOARD SEED ──────────────────────────────
const DASHBOARD_TICKETS = [
  { id: "t1", corridor: "route_a", category: "Broken Streetlight",   count: 4, status: "Reported",      partner: "campus",    ward: "Shivajinagar" },
  { id: "t2", corridor: "route_b", category: "Inaccessible Transit", count: 5, status: "Acknowledged",  partner: "transport", ward: "Deccan" },
  { id: "t3", corridor: "route_c", category: "Isolated Stretch",     count: 7, status: "Reported",      partner: "civic",     ward: "Model Colony" },
  { id: "t4", corridor: "route_a", category: "Broken Footpath",      count: 3, status: "Acknowledged",  partner: "employer",  ward: "FC Road" },
  { id: "t5", corridor: "route_c", category: "Harassment Hotspot",   count: 5, status: "Reported",      partner: "campus",    ward: "Model Colony" },
  { id: "t6", corridor: "route_b", category: "Broken Streetlight",   count: 2, status: "Fixed",         partner: "civic",     ward: "Shivajinagar" },
];

const DASHBOARD_METRICS = {
  reportsResolved: 18,
  avgTimeToAction: 3.8,
  hotspots: 4,
  confidenceIndex: 76,
  supportReferrals: 93,
};

// ── CORRIDOR READINESS DATA (SVG Chart) ───────────────────────
const CORRIDOR_READINESS = [
  { label: "FC Road / JM Road",         lighting: 88, footpath: 72, transit: 78 },
  { label: "Shivajinagar Metro Feeder", lighting: 80, footpath: 90, transit: 95 },
  { label: "Model Colony Shortcut",     lighting: 55, footpath: 60, transit: 50 },
];

// ── I18N TRANSLATIONS ─────────────────────────────────────────
const I18N = {
  en: {
    appName: "SafeRoute",
    tagline: "Safer Journeys, Stronger Communities",
    commuterTab: "Commuter View",
    dashboardTab: "Civic & Institutional Dashboard",
    origin: "Starting Point",
    destination: "Destination",
    swap: "Swap",
    compareRoutes: "Compare Routes",
    dayMode: "Day",
    nightMode: "Night",
    startJourney: "Start Journey",
    googleMaps: "Google Maps ↗️",
    listen: "Listen",
    disclaimer: "Condition scores reflect community-verified reports and public data—not a guarantee of safety.",
    freeTag: "Free for Individuals",
    saasTag: "Institutional SaaS Partner Portal",
    submitReport: "+ Report Street Condition",
    confirmBtn: "+1 Confirm",
    flagBtn: "Flag",
    previewMap: "Preview on Map",
    directions: "Directions ↗️",
    planRoute: "Plan SafeRoute Here",
    wipeAll: "Wipe All Local Records Now",
    liteMode: "Lite Mode",
    quickHide: "Quick Hide",
    highContrast: "High Contrast",
    reducedMotion: "Reduced Motion",
    textSize: "Text Size",
    listenRoute: "Listen to Route",
    stepFree: "Step-Free / Wheelchair",
    reportTab: "Community Reports",
    clinicsTab: "Verified Clinics & Help",
    skillingTab: "Skilling & Work Hubs",
    vaultTab: "Incident Vault",
    wellLit: "Well-Lit Streets",
    activePublic: "Active Public Areas",
    accessibleTransport: "Accessible Transport",
    stepFreeFilter: "Step-Free Footpaths",
    helpPoints: "Near Verified Help Points",
    routeScore: "Route Condition Score",
    checkIn: "I'm Okay — Check In",
    navigateLive: "Navigate Live in Google Maps ↗️",
  },
  hi: {
    appName: "सेफ़रूट",
    tagline: "सुरक्षित यात्राएं, मजबूत समुदाय",
    commuterTab: "यात्री दृश्य",
    dashboardTab: "नागरिक और संस्थागत डैशबोर्ड",
    origin: "प्रारंभिक स्थान",
    destination: "गंतव्य",
    swap: "बदलें",
    compareRoutes: "मार्ग तुलना करें",
    dayMode: "दिन",
    nightMode: "रात",
    startJourney: "यात्रा शुरू करें",
    googleMaps: "Google Maps ↗️",
    listen: "सुनें",
    disclaimer: "स्थिति स्कोर सामुदायिक-सत्यापित रिपोर्टों पर आधारित है—सुरक्षा की गारंटी नहीं।",
    freeTag: "व्यक्तियों के लिए निःशुल्क",
    saasTag: "संस्थागत SaaS पोर्टल",
    submitReport: "+ सड़क स्थिति रिपोर्ट करें",
    confirmBtn: "+1 पुष्टि करें",
    flagBtn: "फ्लैग करें",
    previewMap: "नक्शे पर देखें",
    directions: "दिशा-निर्देश ↗️",
    planRoute: "यहाँ सेफ़रूट बनाएं",
    wipeAll: "सभी स्थानीय रिकॉर्ड हटाएं",
    liteMode: "लाइट मोड",
    quickHide: "त्वरित छुपाएं",
    highContrast: "उच्च कंट्रास्ट",
    reducedMotion: "कम गति",
    textSize: "टेक्स्ट आकार",
    listenRoute: "मार्ग सुनें",
    stepFree: "सीढ़ी-मुक्त / व्हीलचेयर",
    reportTab: "सामुदायिक रिपोर्ट",
    clinicsTab: "सत्यापित क्लीनिक और सहायता",
    skillingTab: "कौशल और कार्य केंद्र",
    vaultTab: "घटना वॉल्ट",
    wellLit: "अच्छी रोशनी वाली सड़कें",
    activePublic: "सक्रिय सार्वजनिक क्षेत्र",
    accessibleTransport: "सुलभ परिवहन",
    stepFreeFilter: "सीढ़ी-मुक्त फुटपाथ",
    helpPoints: "सत्यापित सहायता केंद्र के पास",
    routeScore: "मार्ग स्थिति स्कोर",
    checkIn: "मैं ठीक हूं — चेक इन",
    navigateLive: "Google Maps पर लाइव नेविगेट करें ↗️",
  },
  mr: {
    appName: "सेफ़रूट",
    tagline: "सुरक्षित प्रवास, सशक्त समुदाय",
    commuterTab: "प्रवासी दृश्य",
    dashboardTab: "नागरी व संस्थात्मक डॅशबोर्ड",
    origin: "प्रारंभ स्थान",
    destination: "गंतव्य",
    swap: "बदला",
    compareRoutes: "मार्ग तुलना करा",
    dayMode: "दिवस",
    nightMode: "रात्र",
    startJourney: "प्रवास सुरू करा",
    googleMaps: "Google Maps ↗️",
    listen: "ऐका",
    disclaimer: "स्थिती गुण समुदाय-सत्यापित अहवालांवर आधारित आहेत—सुरक्षिततेची हमी नाही.",
    freeTag: "व्यक्तींसाठी विनामूल्य",
    saasTag: "संस्थात्मक SaaS पोर्टल",
    submitReport: "+ रस्त्याची स्थिती कळवा",
    confirmBtn: "+1 पुष्टी करा",
    flagBtn: "फ्लॅग करा",
    previewMap: "नकाशावर पहा",
    directions: "दिशा ↗️",
    planRoute: "येथे सेफ़रूट नियोजित करा",
    wipeAll: "सर्व स्थानिक नोंदी मिटवा",
    liteMode: "लाइट मोड",
    quickHide: "त्वरित लपवा",
    highContrast: "उच्च कॉन्ट्रास्ट",
    reducedMotion: "कमी गती",
    textSize: "मजकूर आकार",
    listenRoute: "मार्ग ऐका",
    stepFree: "सीढी-मुक्त / व्हीलचेअर",
    reportTab: "सामुदायिक अहवाल",
    clinicsTab: "सत्यापित दवाखाने व मदत",
    skillingTab: "कौशल्य व कार्य केंद्रे",
    vaultTab: "घटना व्हॉल्ट",
    wellLit: "चांगल्या प्रकाशाच्या रस्त्या",
    activePublic: "सक्रिय सार्वजनिक क्षेत्र",
    accessibleTransport: "सुलभ वाहतूक",
    stepFreeFilter: "सीढी-मुक्त फुटपाथ",
    helpPoints: "सत्यापित मदत केंद्राजवळ",
    routeScore: "मार्ग स्थिती गुण",
    checkIn: "मी ठीक आहे — चेक इन",
    navigateLive: "Google Maps वर थेट नेव्हिगेट करा ↗️",
  },
};

// ── SCORING ENGINE ────────────────────────────────────────────
function computeRouteScore(route, reports, isNight, prefs) {
  const W_BASE = {
    lighting: isNight ? 0.35 : 0.20,
    activeAreas: isNight ? 0.25 : 0.20,
    accessibleTransport: 0.20,
    footpathAccess: prefs.stepFree ? 0.15 : 0.10,
    helpPoints: 0.10,
  };

  // Apply preference boosts
  if (prefs.wellLit)            W_BASE.lighting           += 0.08;
  if (prefs.activePublic)       W_BASE.activeAreas        += 0.06;
  if (prefs.accessibleTransport)W_BASE.accessibleTransport+= 0.08;
  if (prefs.stepFree)           W_BASE.footpathAccess     += 0.08;
  if (prefs.helpPoints)         W_BASE.helpPoints         += 0.06;

  // Normalize
  const total = Object.values(W_BASE).reduce((a, b) => a + b, 0);
  const W = {};
  for (const k in W_BASE) W[k] = W_BASE[k] / total;

  let score = 0;
  for (const k in W) score += W[k] * route.baseScores[k];

  // Hazard penalty from verified reports on this corridor
  const relevantReports = reports.filter(r => r.corridor === route.id && r.status === "verified");
  for (const r of relevantReports) {
    const ageDays = (Date.now() - r.createdAt) / 86400000;
    if (ageDays >= r.expiryDays) continue;

    const CAT_WEIGHTS = {
      "Broken Streetlight":   isNight ? 8 : 4,
      "Harassment Hotspot":   10,
      "Broken Footpath":      prefs.stepFree ? 10 : 5,
      "Isolated Stretch":     isNight ? 9 : 3,
      "Inaccessible Transit": prefs.accessibleTransport ? 10 : 5,
    };
    const baseW = CAT_WEIGHTS[r.category] || 5;
    const penalty = baseW * (1 + 0.2 * Math.min(r.confirmations, 5)) * Math.max(0, 1 - ageDays / r.expiryDays);
    score -= penalty;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

// ── HELPERS ───────────────────────────────────────────────────
function getScoreColor(score) {
  if (score >= 75) return "#16A34A";
  if (score >= 50) return "#D97757";
  return "#DC2626";
}

function getScoreLabel(score) {
  if (score >= 75) return "Good Conditions";
  if (score >= 50) return "Moderate Conditions";
  return "Use Caution";
}

function daysUntilExpiry(report) {
  const ageMs = Date.now() - report.createdAt;
  const ageDays = ageMs / 86400000;
  return Math.max(0, Math.ceil(report.expiryDays - ageDays));
}

function initReports() {
  const stored = localStorage.getItem("saferoute_reports");
  return stored ? JSON.parse(stored) : JSON.parse(JSON.stringify(DEFAULT_REPORTS));
}

function saveReports(reports) {
  localStorage.setItem("saferoute_reports", JSON.stringify(reports));
}

function initTickets() {
  const stored = localStorage.getItem("saferoute_tickets");
  return stored ? JSON.parse(stored) : JSON.parse(JSON.stringify(DASHBOARD_TICKETS));
}

function saveTickets(tickets) {
  localStorage.setItem("saferoute_tickets", JSON.stringify(tickets));
}

function initMetrics() {
  const stored = localStorage.getItem("saferoute_metrics");
  return stored ? JSON.parse(stored) : Object.assign({}, DASHBOARD_METRICS);
}

function saveMetrics(m) {
  localStorage.setItem("saferoute_metrics", JSON.stringify(m));
}

function initVault() {
  const stored = localStorage.getItem("saferoute_vault");
  return stored ? JSON.parse(stored) : [];
}

function saveVault(vault) {
  localStorage.setItem("saferoute_vault", JSON.stringify(vault));
}

