// ============================================================
// data.js — SafeRoute Static Seed Data & Scoring Layer
// Zero build tools. Pure ES6 browser globals.
// ============================================================

// ── API KEY (persisted in localStorage) ─────────────────────
let MAPS_EMBED_API_KEY = localStorage.getItem("saferoute_embed_key") || "";

// ── PUNE LANDMARKS ───────────────────────────────────────────
const PUNE_LOCATIONS = [
  { id: "sppu",         label: "Savitribai Phule Pune University (SPPU Main Gate)", mapQuery: "Savitribai Phule Pune University Main Gate, Pune" },
  { id: "shivajinagar", label: "Shivajinagar Metro Station",                         mapQuery: "Shivajinagar Metro Station, Pune" },
  { id: "fc_road",      label: "Fergusson College (FC) Road",                         mapQuery: "Fergusson College Road, Pune" },
  { id: "kothrud",      label: "Kothrud Bus Stand",                                   mapQuery: "Kothrud Bus Stand, Pune" },
  { id: "viman_nagar",  label: "Viman Nagar IT Park",                                 mapQuery: "Viman Nagar IT Park, Pune" },
  { id: "koregaon",     label: "Koregaon Park Lane 7",                                mapQuery: "Koregaon Park Lane 7, Pune" },
  { id: "custom",       label: "Enter custom address…",                               mapQuery: "" },
];

// ── VIA / STOPOVER OPTIONS ───────────────────────────────────
const VIA_STOPOVERS = [
  { id: "none",     label: "None (Direct Corridor)",              waypoint: "" },
  { id: "metro",    label: "Nearest Metro (Shivajinagar)",        waypoint: "Shivajinagar Metro Station, Pune, Maharashtra, India" },
  { id: "pharmacy", label: "24/7 Pharmacy (Jehangir / Sassoon)",  waypoint: "Jehangir Hospital, Sassoon Road, Pune, Maharashtra, India" },
  { id: "police",   label: "Police Help Booth (Sangam Bridge)",   waypoint: "Sangam Bridge, FC Road, Pune, Maharashtra, India" },
];

// ── ROUTE DEFINITIONS (3 per O→D pair, dynamically scored) ──
const ROUTE_TEMPLATES = [
  {
    id: "route_a",
    name: "Well-Lit Arterial Corridor",
    description: "Via FC Road / JM Road Main Stretch — wide lit arterial, active shops, 24/7 pharmacies, Metro access.",
    waypoint: "FC Road, Pune, Maharashtra, India",
    baseScores: {
      lighting: 88,
      activeAreas: 85,
      accessibleTransport: 78,
      footpathAccess: 72,
      helpPoints: 82,
      avoidIsolated: 84,
      openShops24x7: 86,
      cctvPatrolled: 84,
      womenFriendlyStops: 80,
      mainArterial: 92,
    },
    etaWalking: 22, etaTransit: 14, etaAuto: 11, etaDriving: 10,
    pills: ["Well-lit arterial", "24/7 pharmacies nearby", "5 active commercial spots", "2 verified help points"],
    checkpoints: [
      { label: "Departing", note: "Starting on well-lit FC Road main stretch. Streetlights active, 7 shops open.", icon: "walk" },
      { label: "Shivajinagar Metro", note: "Passing Accessible Metro/Bus Stop & Verified 24/7 Pharmacy 120m ahead.", icon: "transit" },
      { label: "JM Road", note: "Heads-Up: Community-verified broken streetlight 80m ahead (confirmed by 4 commuters). Stay on main road.", icon: "alert" },
      { label: "Destination", note: "Arrived via well-lit arterial corridor.", icon: "check" },
    ],
  },
  {
    id: "route_b",
    name: "Accessible Transit Feeder Corridor",
    description: "Via Shivajinagar Metro & Main Bus Corridor — step-free infrastructure, staffed platforms, frequent transit.",
    waypoint: "Shivajinagar Bus Stand, Pune, Maharashtra, India",
    baseScores: {
      lighting: 81,
      activeAreas: 77,
      accessibleTransport: 95,
      footpathAccess: 91,
      helpPoints: 83,
      avoidIsolated: 82,
      openShops24x7: 74,
      cctvPatrolled: 89,
      womenFriendlyStops: 93,
      mainArterial: 84,
    },
    etaWalking: 28, etaTransit: 12, etaAuto: 13, etaDriving: 13,
    pills: ["Step-free Metro access", "Women-friendly transit stops", "Wheelchair ramps", "CCTV patrolled corridor"],
    checkpoints: [
      { label: "Departing", note: "Boarding accessible transit feeder. All stops have ramps and tactile paving.", icon: "wheelchair" },
      { label: "Metro Feeder Stop", note: "Connecting to Metro Line 1. Well-lit covered platform, security guard present.", icon: "transit" },
      { label: "Bus Corridor", note: "Main PMPML corridor — high foot traffic, CCTV active overhead.", icon: "camera" },
      { label: "Destination", note: "Arrived via step-free transit corridor. Sakhi Centre 200m to your left.", icon: "check" },
    ],
  },
  {
    id: "route_c",
    name: "Direct Inner Shortcut",
    description: "Faster ETA via inner residential lanes — fewer active shops, low CCTV coverage, darker stretches after dusk.",
    waypoint: "Model Colony, Pune, Maharashtra, India",
    baseScores: {
      lighting: 52,
      activeAreas: 46,
      accessibleTransport: 50,
      footpathAccess: 58,
      helpPoints: 44,
      avoidIsolated: 34,
      openShops24x7: 36,
      cctvPatrolled: 40,
      womenFriendlyStops: 45,
      mainArterial: 30,
    },
    etaWalking: 16, etaTransit: 11, etaAuto: 8, etaDriving: 7,
    pills: ["Fastest ETA", "Inner residential lanes", "Limited lighting after dusk", "Fewer open shops"],
    checkpoints: [
      { label: "Departing", note: "Inner shortcut — faster ETA but fewer lit stretches. Recommended in daylight only.", icon: "bolt" },
      { label: "Model Colony Lane", note: "Narrower lane, fewer shops open. Keep to lit side of road.", icon: "moon" },
      { label: "Inner Junction", note: "No CCTV at this junction. Community-flagged isolated stretch.", icon: "alert" },
      { label: "Destination", note: "Reached destination. Prefer arterial corridors after sunset.", icon: "alert" },
    ],
  },
];

// ── PREFERENCE METADATA (10 Preferences) ─────────────────────
const PREFERENCE_TAGS = {
  wellLit: "Well-lit priority",
  activePublic: "Active hubs",
  accessibleTransport: "Accessible transit",
  stepFree: "Step-free paths",
  helpPoints: "Near help points",
  avoidIsolated: "No isolated lanes",
  openShops24x7: "24/7 open shops",
  cctvPatrolled: "CCTV patrolled",
  womenFriendlyStops: "Women-friendly stops",
  mainArterial: "Main arterial bias",
};

// ── COMMUNITY REPORTS ─────────────────────────────────────────
const DEFAULT_REPORTS = [
  { id: "r1",  corridor: "route_a", category: "Broken Streetlight",   severity: "High",   note: "3 consecutive lights out near Goodluck Chowk.",            confirmations: 4, status: "verified",  createdAt: Date.now() - 2*86400000,  expiryDays: 14 },
  { id: "r2",  corridor: "route_a", category: "Harassment Hotspot",   severity: "High",   note: "Reported catcalling near Chaturshringi temple side lane.",  confirmations: 6, status: "verified",  createdAt: Date.now() - 4*86400000,  expiryDays: 14 },
  { id: "r3",  corridor: "route_a", category: "Broken Footpath",      severity: "Medium", note: "Broken tiles near FC College gate — tripping hazard.",       confirmations: 3, status: "verified",  createdAt: Date.now() - 1*86400000,  expiryDays: 7  },
  { id: "r4",  corridor: "route_b", category: "Inaccessible Transit", severity: "High",   note: "Wheelchair ramp at Shivajinagar Bus Stand broken.",          confirmations: 5, status: "verified",  createdAt: Date.now() - 3*86400000,  expiryDays: 14 },
  { id: "r5",  corridor: "route_b", category: "Broken Streetlight",   severity: "Medium", note: "Light flickering outside Shivajinagar Metro exit.",          confirmations: 2, status: "pending",   createdAt: Date.now() - 1*86400000,  expiryDays: 7  },
  { id: "r6",  corridor: "route_b", category: "Broken Footpath",      severity: "Low",    note: "Uneven footpath near Deccan bus stop.",                      confirmations: 1, status: "pending",   createdAt: Date.now() - 6*86400000,  expiryDays: 7  },
  { id: "r7",  corridor: "route_c", category: "Isolated Stretch",     severity: "High",   note: "Inner Model Colony lane is unlit after 8 PM.",               confirmations: 7, status: "verified",  createdAt: Date.now() - 2*86400000,  expiryDays: 14 },
  { id: "r8",  corridor: "route_c", category: "Harassment Hotspot",   severity: "High",   note: "Persistent loitering near Model Colony inner junction.",     confirmations: 5, status: "verified",  createdAt: Date.now() - 5*86400000,  expiryDays: 14 },
  { id: "r9",  corridor: "route_c", category: "Broken Streetlight",   severity: "High",   note: "Entire inner lane dark — no functional streetlights.",       confirmations: 8, status: "verified",  createdAt: Date.now() - 1*86400000,  expiryDays: 14 },
  { id: "r10", corridor: "route_a", category: "Broken Footpath",      severity: "Medium", note: "Deep pothole near Law College Road junction.",               confirmations: 2, status: "pending",   createdAt: Date.now() - 7*86400000,  expiryDays: 14 },
  { id: "r11", corridor: "route_b", category: "Inaccessible Transit", severity: "Medium", note: "Lift at Shivajinagar Metro out of service.",                 confirmations: 3, status: "verified",  createdAt: Date.now() - 2*86400000,  expiryDays: 7  },
  { id: "r12", corridor: "route_c", category: "Isolated Stretch",     severity: "Medium", note: "No shops or activity post 7 PM near shortcut junction.",     confirmations: 4, status: "verified",  createdAt: Date.now() - 3*86400000,  expiryDays: 14 },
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
    nextSteps: "If you need immediate support, call 181 (Sakhi Helpline). Trained staff coordinate confidential medical, legal, and shelter referrals without disclosing your identity.",
  },
  {
    id: "c2", name: "Jehangir Hospital 24/7 Pharmacy",
    type: "24/7 Pharmacy", address: "32 Sassoon Road, Pune 411001",
    hours: "24/7", phone: "020-66814444",
    verificationSource: "Verified via PMC Health Directory", lastUpdated: "Nov 2026",
    mapQuery: "Jehangir Hospital Pune",
    services: ["Prescription dispensing", "Emergency medicines", "First aid supplies"],
    nextSteps: "Open round the clock. For medical emergencies, call 108. Pharmacy staff can guide you to the hospital's 24/7 casualty desk.",
  },
  {
    id: "c3", name: "Snehalaya Women's NGO Support Hub",
    type: "NGO / Support Centre", address: "Ahmednagar Road, Pune",
    hours: "Mon–Sat 9AM–7PM", phone: "020-26056000",
    verificationSource: "Verified via iCall / TISS Network", lastUpdated: "Oct 2026",
    mapQuery: "Snehalaya NGO Pune",
    services: ["Trauma counselling", "Legal documentation support", "Reintegration programs"],
    nextSteps: "Snehalaya provides survivor-centred support. Walk-in or call for a confidential appointment. All core services are free.",
  },
  {
    id: "c4", name: "Sangam Police Women's Help Booth",
    type: "Police Booth", address: "FC Road Near Sangam Bridge, Pune",
    hours: "24/7", phone: "100 / 1091",
    verificationSource: "Pune City Police Dept", lastUpdated: "Nov 2026",
    mapQuery: "Sangam Bridge FC Road Pune",
    services: ["Immediate police response", "Escort service", "FIR filing assistance"],
    nextSteps: "Women's Help Booths have female officers on call. For immediate emergencies, dial 112. For harassment support, call 1091.",
  },
  {
    id: "c5", name: "KEM Hospital OPD & Emergency",
    type: "Government Hospital", address: "Rasta Peth, Pune 411011",
    hours: "24/7 Emergency", phone: "020-26121111",
    verificationSource: "Maharashtra Health Dept", lastUpdated: "Nov 2026",
    mapQuery: "KEM Hospital Pune",
    services: ["Emergency care", "Free OPD", "Medico-legal certificate", "PMSSY services"],
    nextSteps: "KEM provides emergency care and referrals. Ask for the Medical Social Worker on duty for confidential documentation support.",
  },
  {
    id: "c6", name: "iCall TISS Counselling Helpline",
    type: "Counselling Helpline", address: "Remote / Online",
    hours: "Mon–Sat 8AM–10PM", phone: "9152987821",
    verificationSource: "Tata Institute of Social Sciences (TISS)", lastUpdated: "Nov 2026",
    mapQuery: "TISS Mumbai iCall",
    services: ["Mental health counselling", "Trauma support", "Online sessions available"],
    nextSteps: "iCall offers confidential counselling by trained psychologists in English, Hindi, and Marathi.",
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
    viaStopover: "Via / Stopover",
    swap: "Swap",
    compareRoutes: "Compare Routes",
    morningMode: "Morning",
    dayMode: "Day",
    eveningMode: "Evening",
    nightMode: "Late Night",
    walkingMode: "Walking",
    transitMode: "Metro / Bus",
    autoMode: "Auto / Cab",
    drivingMode: "Driving",
    startJourney: "Start Journey",
    googleMaps: "Google Maps",
    listen: "Listen",
    disclaimer: "Condition scores reflect community-verified reports and public data—not a guarantee of safety.",
    freeTag: "Free for Individuals",
    saasTag: "Institutional SaaS Partner Portal",
    reportConditionBtn: "Report Condition",
    submitReport: "Submit Report",
    confirmBtn: "+1 Confirm",
    flagBtn: "Flag",
    previewMap: "Preview on Map",
    directions: "Directions",
    planRoute: "Plan SafeRoute Here",
    wipeAll: "Wipe All Local Records Now",
    liteMode: "Data Saver",
    quickHide: "Quick Hide",
    highContrast: "High Contrast",
    reducedMotion: "Reduced Motion",
    textSize: "Text Size",
    listenRoute: "Listen to Route",
    stepFree: "Step-Free",
    reportTab: "Community Reports",
    clinicsTab: "Verified Clinics & Help",
    skillingTab: "Skilling & Work Hubs",
    vaultTab: "Incident Vault",
    wellLit: "Well-Lit Streets",
    activePublic: "Active Public Areas",
    accessibleTransport: "Accessible Transport",
    stepFreeFilter: "Step-Free Footpaths",
    helpPoints: "Near Verified Help Points",
    avoidIsolated: "Avoid Isolated Stretches",
    openShops24x7: "24/7 Open Shops & Pharmacies",
    cctvPatrolled: "CCTV / Patrolled Corridors",
    womenFriendlyStops: "Women-Friendly Transit Stops",
    mainArterial: "Main Arterial Roads Only",
    routeScore: "Route Condition Score",
    checkIn: "I'm Okay — Check In",
    navigateLive: "Navigate Live in Google Maps",
  },
  hi: {
    appName: "सेफ़रूट",
    tagline: "सुरक्षित यात्राएं, मजबूत समुदाय",
    commuterTab: "यात्री दृश्य",
    dashboardTab: "नागरिक और संस्थागत डैशबोर्ड",
    origin: "प्रारंभिक स्थान",
    destination: "गंतव्य",
    viaStopover: "वाया / पड़ाव",
    swap: "बदलें",
    compareRoutes: "मार्ग तुलना करें",
    morningMode: "सुबह",
    dayMode: "दोपहर",
    eveningMode: "शाम",
    nightMode: "रात",
    walkingMode: "पैदल",
    transitMode: "मेट्रो / बस",
    autoMode: "ऑटो / कैब",
    drivingMode: "ड्राइविंग",
    startJourney: "यात्रा शुरू करें",
    googleMaps: "Google Maps",
    listen: "सुनें",
    disclaimer: "स्थिति स्कोर सामुदायिक-सत्यापित रिपोर्टों पर आधारित है—सुरक्षा की गारंटी नहीं।",
    freeTag: "व्यक्तियों के लिए निःशुल्क",
    saasTag: "संस्थागत SaaS पोर्टल",
    reportConditionBtn: "स्थिति रिपोर्ट करें",
    submitReport: "रिपोर्ट सबमिट करें",
    confirmBtn: "+1 पुष्टि करें",
    flagBtn: "फ्लैग करें",
    previewMap: "नक्शे पर देखें",
    directions: "दिशा-निर्देश",
    planRoute: "यहाँ सेफ़रूट बनाएं",
    wipeAll: "सभी स्थानीय रिकॉर्ड हटाएं",
    liteMode: "डेटा सेवर",
    quickHide: "त्वरित छुपाएं",
    highContrast: "उच्च कंट्रास्ट",
    reducedMotion: "कम गति",
    textSize: "टेक्स्ट आकार",
    listenRoute: "मार्ग सुनें",
    stepFree: "सीढ़ी-मुक्त",
    reportTab: "सामुदायिक रिपोर्ट",
    clinicsTab: "सत्यापित क्लीनिक और सहायता",
    skillingTab: "कौशल और कार्य केंद्र",
    vaultTab: "घटना वॉल्ट",
    wellLit: "अच्छी रोशनी वाली सड़कें",
    activePublic: "सक्रिय सार्वजनिक क्षेत्र",
    accessibleTransport: "सुलभ परिवहन",
    stepFreeFilter: "सीढ़ी-मुक्त फुटपाथ",
    helpPoints: "सत्यापित सहायता केंद्र के पास",
    avoidIsolated: "सुनसान रास्तों से बचें",
    openShops24x7: "24/7 खुली दुकानें और फ़ार्मेसी",
    cctvPatrolled: "CCTV / गश्त वाले मार्ग",
    womenFriendlyStops: "महिला-अनुकूल ट्रांज़िट स्टॉप",
    mainArterial: "केवल मुख्य सड़कें",
    routeScore: "मार्ग स्थिति स्कोर",
    checkIn: "मैं ठीक हूं — चेक इन",
    navigateLive: "Google Maps पर लाइव नेविगेट करें",
  },
  mr: {
    appName: "सेफ़रूट",
    tagline: "सुरक्षित प्रवास, सशक्त समुदाय",
    commuterTab: "प्रवासी दृश्य",
    dashboardTab: "नागरी व संस्थात्मक डॅशबोर्ड",
    origin: "प्रारंभ स्थान",
    destination: "गंतव्य",
    viaStopover: "मार्गे / थांबा",
    swap: "बदला",
    compareRoutes: "मार्ग तुलना करा",
    morningMode: "सकाळ",
    dayMode: "दुपार",
    eveningMode: "संध्याकाळ",
    nightMode: "रात्र",
    walkingMode: "चालत",
    transitMode: "मेट्रो / बस",
    autoMode: "रिक्षा / कॅब",
    drivingMode: "ड्रायव्हिंग",
    startJourney: "प्रवास सुरू करा",
    googleMaps: "Google Maps",
    listen: "ऐका",
    disclaimer: "स्थिती गुण समुदाय-सत्यापित अहवालांवर आधारित आहेत—सुरक्षिततेची हमी नाही.",
    freeTag: "व्यक्तींसाठी विनामूल्य",
    saasTag: "संस्थात्मक SaaS पोर्टल",
    reportConditionBtn: "स्थिती कळवा",
    submitReport: "अहवाल पाठवा",
    confirmBtn: "+1 पुष्टी करा",
    flagBtn: "फ्लॅग करा",
    previewMap: "नकाशावर पहा",
    directions: "दिशा",
    planRoute: "येथे सेफ़रूट नियोजित करा",
    wipeAll: "सर्व स्थानिक नोंदी मिटवा",
    liteMode: "डेटा सेव्हर",
    quickHide: "त्वरित लपवा",
    highContrast: "उच्च कॉन्ट्रास्ट",
    reducedMotion: "कमी गती",
    textSize: "मजकूर आकार",
    listenRoute: "मार्ग ऐका",
    stepFree: "सीढी-मुक्त",
    reportTab: "सामुदायिक अहवाल",
    clinicsTab: "सत्यापित दवाखाने व मदत",
    skillingTab: "कौशल्य व कार्य केंद्रे",
    vaultTab: "घटना व्हॉल्ट",
    wellLit: "चांगल्या प्रकाशाचे रस्ते",
    activePublic: "सक्रिय सार्वजनिक क्षेत्र",
    accessibleTransport: "सुलभ वाहतूक",
    stepFreeFilter: "सीढी-मुक्त फुटपाथ",
    helpPoints: "सत्यापित मदत केंद्राजवळ",
    avoidIsolated: "निर्मनुष्य रस्ते टाळा",
    openShops24x7: "24/7 सुरू दुकाने व औषधालये",
    cctvPatrolled: "CCTV / गस्त असलेले मार्ग",
    womenFriendlyStops: "महिला-अनुकूल थांबे",
    mainArterial: "फक्त मुख्य रस्ते",
    routeScore: "मार्ग स्थिती गुण",
    checkIn: "मी ठीक आहे — चेक इन",
    navigateLive: "Google Maps वर थेट नेव्हिगेट करा",
  },
};

// ── NORMALIZE TIME CONTEXT ────────────────────────────────────
function normalizeTimeSlot(timeInput) {
  if (timeInput === true) return "night";
  if (timeInput === false) return "day";
  if (["morning", "day", "evening", "night"].includes(timeInput)) return timeInput;
  return "day";
}

function isDarkWindow(timeSlot) {
  return timeSlot === "evening" || timeSlot === "night";
}

// ── REPORT IMPACT CALCULATOR (Single Source of Truth) ─────────
function getReportRouteImpact(report, timeInput, prefs = {}) {
  if (report.status !== "verified") return 0;
  const ageDays = (Date.now() - report.createdAt) / 86400000;
  if (ageDays >= report.expiryDays) return 0;

  const slot = normalizeTimeSlot(timeInput);
  const darkWeight = slot === "night" ? 1 : slot === "evening" ? 0.75 : 0;

  const CAT_WEIGHTS = {
    "Broken Streetlight":   slot === "night" ? 9 : slot === "evening" ? 7 : 3,
    "Harassment Hotspot":   10,
    "Broken Footpath":      prefs.stepFree ? 10 : 5,
    "Isolated Stretch":     (slot === "night" ? 9 : slot === "evening" ? 7 : 3) + (prefs.avoidIsolated ? 3 : 0),
    "Inaccessible Transit": (prefs.accessibleTransport || prefs.womenFriendlyStops) ? 10 : 5,
  };
  let baseW = CAT_WEIGHTS[report.category] || 5;
  if (darkWeight > 0 && report.category === "Harassment Hotspot") baseW += 1;

  const penalty = baseW * (1 + 0.2 * Math.min(report.confirmations, 5)) * Math.max(0, 1 - ageDays / report.expiryDays);
  return penalty;
}

// ── SCORING ENGINE (10 Preferences + 4 Time Slots) ───────────
function computeRouteScore(route, reports, timeInput, prefs = {}, viaStopover = "none") {
  const slot = normalizeTimeSlot(timeInput);

  const TIME_WEIGHTS = {
    morning: {
      lighting: 0.08, activeAreas: 0.14, accessibleTransport: 0.16, footpathAccess: 0.12, helpPoints: 0.08,
      avoidIsolated: 0.08, openShops24x7: 0.06, cctvPatrolled: 0.08, womenFriendlyStops: 0.12, mainArterial: 0.08,
    },
    day: {
      lighting: 0.06, activeAreas: 0.15, accessibleTransport: 0.14, footpathAccess: 0.12, helpPoints: 0.10,
      avoidIsolated: 0.08, openShops24x7: 0.07, cctvPatrolled: 0.09, womenFriendlyStops: 0.10, mainArterial: 0.09,
    },
    evening: {
      lighting: 0.16, activeAreas: 0.14, accessibleTransport: 0.11, footpathAccess: 0.08, helpPoints: 0.10,
      avoidIsolated: 0.12, openShops24x7: 0.09, cctvPatrolled: 0.10, womenFriendlyStops: 0.05, mainArterial: 0.05,
    },
    night: {
      lighting: 0.20, activeAreas: 0.12, accessibleTransport: 0.07, footpathAccess: 0.06, helpPoints: 0.10,
      avoidIsolated: 0.15, openShops24x7: 0.10, cctvPatrolled: 0.10, womenFriendlyStops: 0.04, mainArterial: 0.06,
    },
  };

  const W_BASE = { ...TIME_WEIGHTS[slot] };

  // Apply preference boosts across all 10 preference keys
  const PREF_TO_DIM = {
    wellLit: "lighting",
    activePublic: "activeAreas",
    accessibleTransport: "accessibleTransport",
    stepFree: "footpathAccess",
    helpPoints: "helpPoints",
    avoidIsolated: "avoidIsolated",
    openShops24x7: "openShops24x7",
    cctvPatrolled: "cctvPatrolled",
    womenFriendlyStops: "womenFriendlyStops",
    mainArterial: "mainArterial",
  };

  for (const [prefKey, dimKey] of Object.entries(PREF_TO_DIM)) {
    if (prefs[prefKey]) W_BASE[dimKey] += 0.09;
  }

  // Normalize weights to sum to 1.0
  const total = Object.values(W_BASE).reduce((a, b) => a + b, 0);
  let score = 0;
  for (const k in W_BASE) {
    const dimScore = route.baseScores[k] ?? 70;
    score += (W_BASE[k] / total) * dimScore;
  }

  // Contextual Via Stopover nudge
  if (viaStopover === "metro" && route.id === "route_b") score += 2;
  if ((viaStopover === "pharmacy" || viaStopover === "police") && (route.id === "route_a" || route.id === "route_b")) score += 2;

  // Subtract verified & unexpired community hazard penalties
  const relevantReports = reports.filter(r => r.corridor === route.id && r.status === "verified");
  for (const r of relevantReports) {
    score -= getReportRouteImpact(r, slot, prefs);
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

function buildDynamicPills(route, prefs = {}, viaStopover = "none") {
  const dynamic = [...route.pills];
  const activeLabels = [];
  for (const [k, label] of Object.entries(PREFERENCE_TAGS)) {
    if (prefs[k] && (route.baseScores[k] || route.baseScores.lighting) >= 75) {
      activeLabels.push(label);
    }
  }
  if (viaStopover && viaStopover !== "none") {
    const stop = VIA_STOPOVERS.find(v => v.id === viaStopover);
    if (stop) activeLabels.unshift(stop.label);
  }
  return [...new Set([...activeLabels.slice(0, 2), ...dynamic])].slice(0, 5);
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
