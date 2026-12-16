import type { LanguageCode } from "../types/vidyut.ts";

export interface TranslationTree {
  brandWordmark: string;
  tagline: string;
  prabhaTitle: string;
  prabhaSubtitle: string;
  nav: {
    home: string;
    platform: string;
    features: string;
    howItWorks: string;
    chargingMap: string;
    partners: string;
    prabhaAi: string;
    signIn: string;
    getStarted: string;
  };
  sidebar: {
    overview: string;
    stations: string;
    liveSessions: string;
    partners: string;
    authorisations: string;
    billing: string;
    disputes: string;
    analytics: string;
    chargingMap: string;
    apiManagement: string;
    contractTesting: string;
    devops: string;
    availability: string;
    alerts: string;
    prabhaAi: string;
    settings: string;
    help: string;
    signOut: string;
    collapse: string;
    expand: string;
  };
  hero: {
    badge: string;
    title: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
    ctaMap: string;
    statPoints: string;
    statPartners: string;
    statSla: string;
    statThreshold: string;
    simNotice: string;
    liveFlowTitle: string;
    liveFlowCaption: string;
    videoBadge: string;
  };
  landing: {
    aboutKicker: string;
    aboutTitle: string;
    aboutDesc: string;
    aboutCard1Title: string;
    aboutCard1Desc: string;
    aboutCard2Title: string;
    aboutCard2Desc: string;
    aboutCard3Title: string;
    aboutCard3Desc: string;
    howKicker: string;
    howTitle: string;
    howDesc: string;
    steps: ReadonlyArray<{ num: string; title: string; desc: string }>;
    roamingTitle: string;
    roamingDesc: string;
    roamingCta: string;
    partnersTitle: string;
    partnersDesc: string;
    cadenceLabel: string;
    versionLabel: string;
    prabhaSectionTitle: string;
    prabhaSectionDesc: string;
    prabhaBullets: ReadonlyArray<string>;
    prabhaTryBtn: string;
    sustainabilityTitle: string;
    sustainabilityDesc: string;
    sustainabilityCta: string;
    sustainabilityStats: ReadonlyArray<{ label: string; value: string; note: string }>;
    mapPreviewTitle: string;
    mapPreviewDesc: string;
    mapPreviewBtn: string;
    mediaKicker: string;
    mediaTitle: string;
    mediaDesc: string;
  };
  auth: {
    signInTitle: string;
    signInSub: string;
    createTitle: string;
    createSub: string;
    email: string;
    password: string;
    confirmPassword: string;
    fullName: string;
    role: string;
    rememberMe: string;
    forgotPassword: string;
    signInBtn: string;
    createBtn: string;
    googleBtn: string;
    demoBtn: string;
    switchCreate: string;
    switchSignIn: string;
    terms: string;
    backToHome: string;
    errEmailRequired: string;
    errPasswordShort: string;
    errPasswordMatch: string;
    errAcceptTerms: string;
    resetEmailNote: string;
    demoQuickFill: string;
  };
  overview: {
    title: string;
    subtitle: string;
    kpiNetworkScope: string;
    kpiNetworkNote: string;
    kpiActiveSessions: string;
    kpiActiveNote: string;
    kpiPartnerNetworks: string;
    kpiPartnerNote: string;
    kpiAvailability: string;
    kpiAvailabilityNote: string;
    kpiDisputes: string;
    kpiDisputesNote: string;
    kpiContracts: string;
    kpiContractsNote: string;
    chartWeeklyTitle: string;
    chartWeeklySub: string;
    chartPartnerTitle: string;
    chartPartnerSub: string;
    simSpotlightTitle: string;
    simSpotlightSub: string;
    openSimBtn: string;
    openMapBtn: string;
    recentAlertsTitle: string;
    viewAllAlertsBtn: string;
  };
  stations: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCities: string;
    allStatuses: string;
    cityCol: string;
    stationCol: string;
    connectorCol: string;
    lockCol: string;
    currentCol: string;
    meterCol: string;
    statusCol: string;
    actionsCol: string;
    viewOnMap: string;
    simulateHere: string;
    clusterNote: string;
    detailTitle: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  simulator: {
    title: string;
    subtitle: string;
    stateMachineTitle: string;
    currentState: string;
    billingStatus: string;
    meterQuality: string;
    verifiedEnergy: string;
    lowCurrentTimer: string;
    controlsTitle: string;
    stationLabel: string;
    partnerLabel: string;
    lockConnector: string;
    unlockConnector: string;
    currentSlider: string;
    meterToggle: string;
    reachable: string;
    unreachable: string;
    advance30s: string;
    advance90s: string;
    reconcileOk: string;
    reconcileFail: string;
    completeSession: string;
    resetSession: string;
    scenariosTitle: string;
    scenValid: string;
    scenFalseStart: string;
    scenSlowStart: string;
    scenUnlockFault: string;
    scenMeterOutage: string;
    auditTitle: string;
    cfgMetricsTitle: string;
    cfgDetails: string;
    rule05Note: string;
  };
  partners: {
    title: string;
    subtitle: string;
    cadence: string;
    apiVersion: string;
    authRequests: string;
    sessions: string;
    contractGate: string;
    healthScore: string;
    deprecationAck: string;
    deprecationTitle: string;
    deprecationBody: string;
    boundaryTitle: string;
    boundaryBody: string;
  };
  authorisations: {
    title: string;
    subtitle: string;
    simulateAllowed: string;
    simulateDenied: string;
    selectPartner: string;
    selectStation: string;
    authIdCol: string;
    partnerCol: string;
    stationCol: string;
    decisionCol: string;
    expiresCol: string;
    reasonCol: string;
    sequenceTitle: string;
  };
  billing: {
    title: string;
    subtitle: string;
    rulesTitle: string;
    ledgerTitle: string;
    testIdempotencyTitle: string;
    sessionIdInput: string;
    idempKeyInput: string;
    energyInput: string;
    submitCdrBtn: string;
    duplicatePreventedMsg: string;
    createdCdrMsg: string;
    ses4012Badge: string;
    inspectCdr: string;
    downloadCdrBtn: string;
  };
  disputes: {
    title: string;
    subtitle: string;
    openNewTitle: string;
    selectSession: string;
    reportedEnergy: string;
    reasonInput: string;
    submitDispute: string;
    workflowTitle: string;
    investigateBtn: string;
    upholdBtn: string;
    partlyBtn: string;
    rejectBtn: string;
    verifiedKwh: string;
    disputedKwh: string;
    evidenceLabel: string;
  };
  analytics: {
    title: string;
    subtitle: string;
    downloadCsvBtn: string;
    copyCsvBtn: string;
    copyModalTitle: string;
    copyModalFormat: string;
    weeklyChartTitle: string;
    partnerChartTitle: string;
    auditSampleTitle: string;
  };
  maps: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchAreaBtn: string;
    myLocationBtn: string;
    clearRouteBtn: string;
    layerGooglePlaces: string;
    layerDemoHubs: string;
    viewMap: string;
    viewList: string;
    sourceLiveNote: string;
    sourceDemoNote: string;
    availabilityDisclaimer: string;
    notConfiguredTitle: string;
    notConfiguredDesc: string;
    geolocationDenied: string;
    geolocationSuccess: string;
    getDirections: string;
    openInGoogleMaps: string;
    routeSummaryTitle: string;
    routeDistance: string;
    routeDuration: string;
    routeOriginUser: string;
    routeOriginHub: string;
    connectorsLabel: string;
    ratingLabel: string;
    noPlacesFound: string;
    loadingPlaces: string;
    selectHubToRoute: string;
    retrySearch: string;
    termsAttribution: string;
  };
  apiMgmt: {
    title: string;
    subtitle: string;
    endpointsTitle: string;
    playgroundTitle: string;
    deprecationTitle: string;
    errorModelTitle: string;
    testEndpointBtn: string;
    responseTitle: string;
  };
  contractTesting: {
    title: string;
    subtitle: string;
    runAllPassBtn: string;
    simulateBreakingBtn: string;
    downloadJsonBtn: string;
    copyJsonBtn: string;
    copyModalTitle: string;
    copyModalFormat: string;
    gateAlertTitle: string;
    gateAlertDesc: string;
    allPassBanner: string;
  };
  devops: {
    title: string;
    subtitle: string;
    pipelineTitle: string;
    gatesTitle: string;
    triggerPassBtn: string;
    triggerBreakBtn: string;
    durationLabel: string;
  };
  availability: {
    title: string;
    subtitle: string;
    mtbfLabel: string;
    mttrLabel: string;
    formulaTitle: string;
    meetsSla: string;
    fallsShort: string;
    headroomNote: string;
    remediationTitle: string;
    interactiveMttrTitle: string;
    resetValuesBtn: string;
    downloadReportBtn: string;
  };
  alerts: {
    title: string;
    subtitle: string;
    markAllReadBtn: string;
    resolveBtn: string;
    markReadBtn: string;
    activeOnly: string;
    allAlerts: string;
  };
  prabhaPage: {
    title: string;
    subtitle: string;
    liveMode: string;
    demoContextMode: string;
    inputPlaceholder: string;
    sendBtn: string;
    clearBtn: string;
    suggestedTitle: string;
    prompts: ReadonlyArray<string>;
    welcomeMsg: string;
    unavailableMsg: string;
    authorityNote: string;
  };
  settings: {
    title: string;
    subtitle: string;
    profileTitle: string;
    appearanceTitle: string;
    languageTitle: string;
    notificationsTitle: string;
    notifLabels: {
      chargingAlerts: string;
      meterAlerts: string;
      partnerApiAlerts: string;
      billingAlerts: string;
      disputeUpdates: string;
      incidentNotifications: string;
    };
    resetDemoBtn: string;
    savedToast: string;
  };
  help: {
    title: string;
    subtitle: string;
    tabs: {
      architecture: string;
      rules: string;
      testing: string;
      sla: string;
      caseStudy: string;
    };
  };
  charts: {
    hoverHint: string;
    demoSample: string;
    targetSla: string;
    availabilityAria: string;
    sensitivityAria: string;
    caseStudyMttr: string;
    breakEvenLabel: string;
  };
  common: {
    liveBadge: string;
    demoBadge: string;
    notConfiguredBadge: string;
    search: string;
    filter: string;
    all: string;
    reset: string;
    copyToClipboard: string;
    copied: string;
    copyHint: string;
    save: string;
    close: string;
    actions: string;
    viewDetails: string;
    status: string;
    loading: string;
    noResults: string;
    light: string;
    dark: string;
    system: string;
    english: string;
    hindi: string;
    connectorLocked: string;
    unlocked: string;
    activeAlertsLabel: string;
    openFullPrabha: string;
    simStateLabel: string;
    downloadBtn: string;
  };
  footer: {
    crafted: string;
    copyright: string;
    academic: string;
  };
  faq: {
    kicker: string;
    title: string;
    subtitle: string;
    expandAll: string;
    collapseAll: string;
    items: ReadonlyArray<{ q: string; a: string }>;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationTree> = {
  en: {
    brandWordmark: "vidyut",
    tagline: "Bringing Intelligence to Every Charge.",
    prabhaTitle: "prabha",
    prabhaSubtitle: "Your Intelligent Energy Companion",
    nav: {
      home: "Home",
      platform: "Platform",
      features: "Features",
      howItWorks: "How It Works",
      chargingMap: "Charging Locations",
      partners: "Partners",
      prabhaAi: "prabha AI",
      signIn: "Sign In",
      getStarted: "Get Started",
    },
    sidebar: {
      overview: "Overview",
      stations: "Charging Stations",
      liveSessions: "Live Sessions",
      partners: "Roaming & Partners",
      authorisations: "Authorisations",
      billing: "Billing & Settlement",
      disputes: "Disputes & Support",
      analytics: "Analytics & Reports",
      chargingMap: "Charging Locations Map",
      apiManagement: "API Management",
      contractTesting: "Contract Testing",
      devops: "DevOps & Releases",
      availability: "Availability & SLA",
      alerts: "Alerts & Incidents",
      prabhaAi: "prabha AI",
      settings: "Settings",
      help: "Help & Docs",
      signOut: "Sign Out",
      collapse: "Collapse Sidebar",
      expand: "Expand Sidebar",
    },
    hero: {
      badge: "⚡ Case Study No. 17 · VoltPoint Open Roaming Architecture",
      title: "Smart EV Charging & Open Roaming Platform",
      description:
        "An intelligent open-roaming ecosystem connecting EV drivers, 2,300 network charge points, and three partner eMSPs through verified charging sessions, false-start protection, live Google Maps station discovery, and prabha AI.",
      ctaPrimary: "Explore Dashboard",
      ctaSecondary: "Meet prabha AI",
      ctaMap: "🗺️ Find Charging Locations",
      statPoints: "Charging Points (Scope)",
      statPartners: "Partner Networks",
      statSla: "Contracted SLA",
      statThreshold: "Billing Threshold",
      simNotice: "Project-defined VoltPoint figures · Interactive Academic Simulation",
      liveFlowTitle: "⚡ Current-Verified Energy Handshake",
      liveFlowCaption: "Billing activates only when Connector Locked = TRUE and Current > 0.5 A",
      videoBadge: "EV Charging Plaza & CCS2 Live Loop",
    },
    landing: {
      aboutKicker: "🔋 Built for Zero False-Start Billing",
      aboutTitle: "Reliability Engineering Meets Open Roaming",
      aboutDesc:
        "A previous quarter defect billed drivers solely from connector lock. vidyut enforces current verification (> 0.5 A), safe 90 s false-start recovery, contract testing across partner cadences, and complete audit trails.",
      aboutCard1Title: "Strict 0.5 A Gate & 90 s Recovery",
      aboutCard1Desc:
        "Locked connectors at <= 0.5 A hold in Waiting for Current. After 90 s continuous <= 0.5 A, the attempt aborts cleanly, unlocks, and records zero charge.",
      aboutCard2Title: "Partner-Safe Version Contracts",
      aboutCard2Desc:
        "Three partner eMSPs release bi-weekly, monthly, and quarterly. Schema and contract tests block breaking changes in CI/CD before production.",
      aboutCard3Title: "99.6377% Computed Availability",
      aboutCard3Desc:
        "With MTBF 1,100 h and MTTR 4 h, availability exceeds the 99.6% SLA by 0.0377 percentage points — tracked alongside preventive MTTR improvements.",
      howKicker: "🤝 Open Roaming Lifecycle",
      howTitle: "Six Steps from Discovery to Verified Settlement",
      howDesc: "Clear separation between VoltPoint (CPO) hardware operations and home eMSP driver billing.",
      steps: [
        { num: "01", title: "Discover & Route", desc: "Drivers locate public EV stations via Google Maps or representative VoltPoint hubs." },
        { num: "02", title: "Home eMSP Auth", desc: "Partner validates driver eligibility and sends a time-bound assertion token." },
        { num: "03", title: "Lock & Monitor", desc: "Connector locks; session enters Waiting for Current with zero billing yet." },
        { num: "04", title: "Current > 0.5 A", desc: "Verified energy delivery starts billing; 90 s <= 0.5 A safely aborts & unlocks." },
        { num: "05", title: "Outage & Unlock Guard", desc: "Meter outage holds state & alarms; unexpected unlock halts billing and flags FAULT." },
        { num: "06", title: "Verified CDR Settlement", desc: "Idempotent CDR is delivered to home eMSP for transparent driver invoicing." },
      ],
      roamingTitle: "Three Partner eMSP Cadences in Harmony",
      roamingDesc:
        "Each roaming partner ships on its own release train. vidyut preserves backward compatibility on /v1 endpoints with a concrete 12-month deprecation window.",
      roamingCta: "Inspect Partner Ecosystem",
      partnersTitle: "Partner Network Snapshot",
      partnersDesc: "Independent contract gates keep every partner release safe.",
      cadenceLabel: "Cadence",
      versionLabel: "API",
      prabhaSectionTitle: "☀️ Meet prabha AI — Your Intelligent Energy Companion",
      prabhaSectionDesc:
        "Grounded in live station telemetry, session state rules, and Case Study 17 metrics, prabha explains anomalies, disputes, and SLA headroom in English or हिंदी.",
      prabhaBullets: [
        "Explains why billing waited or aborted at <= 0.5 A after 90 seconds",
        "Summarises meter reconciliation gaps and disputed CDR evidence",
        "Responds fluently in English or Hindi without altering operational authority limits",
      ],
      prabhaTryBtn: "Open prabha AI Workspace",
      sustainabilityTitle: "🌍 Cleaner Mobility, Verified Kilowatt by Kilowatt",
      sustainabilityDesc:
        "Trustworthy open roaming accelerates EV adoption when drivers never pay for phantom sessions and operators monitor station uptime proactively.",
      sustainabilityCta: "Open Live Simulator",
      sustainabilityStats: [
        { label: "False-Start Phantom Billing", value: "0.00 INR", note: "Prevented by > 0.5 A & 90 s rule" },
        { label: "Illustrative Verified CDR", value: "2.52 kWh", note: "ses-4012 · 24.00 INR · aud-77631" },
        { label: "White-Box Coverage", value: "100%", note: "V(G) = 5 · 14 unit & branch tests" },
      ],
      mapPreviewTitle: "🗺️ Charging Locations & Turn-by-Turn Navigation",
      mapPreviewDesc:
        "Search live public EV charging places powered by Google Maps Platform Places & Routes APIs alongside representative VoltPoint regional hubs across India.",
      mapPreviewBtn: "Launch Interactive EV Map",
      mediaKicker: "🎥 Network Plazas & Hardware Showcase",
      mediaTitle: "EV Charging Infrastructure & Motion Highlights",
      mediaDesc:
        "Explore live-looping station footage and curated plaza photography across solar highway canopies, urban fast-charging bays, and CCS2 connectors.",
    },
    auth: {
      signInTitle: "Welcome back to vidyut",
      signInSub: "Sign in to manage roaming sessions, contracts, and billing integrity.",
      createTitle: "Create your vidyut account",
      createSub: "Select your operational role or explore immediately in Demo Mode.",
      email: "Email address",
      password: "Password",
      confirmPassword: "Confirm password",
      fullName: "Full name",
      role: "Operational role",
      rememberMe: "Remember me",
      forgotPassword: "Forgot password?",
      signInBtn: "Sign In",
      createBtn: "Create Account",
      googleBtn: "Continue with Google",
      demoBtn: "Enter Academic Demo Mode",
      switchCreate: "Need an account? Create one",
      switchSignIn: "Already have an account? Sign in",
      terms: "I accept the vidyut academic simulation terms and data-handling rules.",
      backToHome: "Back to Home",
      errEmailRequired: "Please enter a valid email address.",
      errPasswordShort: "Password must be at least 6 characters.",
      errPasswordMatch: "Passwords do not match.",
      errAcceptTerms: "Please accept the simulation terms to continue.",
      resetEmailNote: "Use Academic Demo Mode or sign in with Google if your password was set externally.",
      demoQuickFill: "One-click entry as Akhila Anish Das (Administrator)",
    },
    overview: {
      title: "⚡ Network Operations Overview",
      subtitle: "Case Study 17 posture across 2,300 network points, 3 eMSPs, and live safety telemetry.",
      kpiNetworkScope: "Project Network Scope",
      kpiNetworkNote: "2,300 points represented by 14 regional demo hubs",
      kpiActiveSessions: "Charging & Waiting Bays",
      kpiActiveNote: "Current-verified sessions in active fleet sample",
      kpiPartnerNetworks: "Partner eMSP Networks",
      kpiPartnerNote: "Bi-weekly, monthly & quarterly cadences",
      kpiAvailability: "Computed Availability",
      kpiAvailabilityNote: "MTBF 1,100 h / MTTR 4 h · Target 99.6%",
      kpiDisputes: "Open / Investigating Disputes",
      kpiDisputesNote: "Unverified outage energy withheld under BR-09",
      kpiContracts: "CI Contract Gate Status",
      kpiContractsNote: "Schema, compatibility & CDR rules checked",
      chartWeeklyTitle: "📊 Weekly Charging Session Volume",
      chartWeeklySub: "Illustrative 7-day roaming activity sample",
      chartPartnerTitle: "🤝 Partner Authorisation Share",
      chartPartnerSub: "Distribution across Network A, B, and C",
      simSpotlightTitle: "🔋 Interactive Session State Simulator",
      simSpotlightSub: "Test connector lock, > 0.5 A current threshold, 90 s false-start abort, and meter recovery.",
      openSimBtn: "Open Session Simulator",
      openMapBtn: "Open Google Maps View",
      recentAlertsTitle: "🤝 Partner Network & API Cadence",
      viewAllAlertsBtn: "Inspect Partner Ecosystem",
    },
    stations: {
      title: "📍 Charging Stations Directory",
      subtitle: "14 representative regional hubs modelling VoltPoint's 2,300-point Indian open-roaming footprint.",
      searchPlaceholder: "Search station ID, hub, or city...",
      allCities: "All Cities",
      allStatuses: "All Statuses",
      cityCol: "City",
      stationCol: "Station & Connector",
      connectorCol: "Plug / Max kW",
      lockCol: "Connector Lock",
      currentCol: "Current Draw",
      meterCol: "Meter Health",
      statusCol: "Status",
      actionsCol: "Actions",
      viewOnMap: "View on Map",
      simulateHere: "Simulate Here",
      clusterNote: "Each representative bay models a cluster slice of the 2,300-point case study network.",
      detailTitle: "Station & Telemetry Inspection",
      emptyTitle: "No Matching Stations",
      emptyDesc: "Try clearing city or status filters to view all representative VoltPoint charging bays.",
    },
    simulator: {
      title: "⚡ Live Session & State-Machine Simulator",
      subtitle: "Verify CFG transitions (V(G)=5), strict > 0.5 A billing start, 90 s false-start abort, and meter recovery.",
      stateMachineTitle: "Live Hardware & Billing State",
      currentState: "Session State",
      billingStatus: "Billing Status",
      meterQuality: "Meter Quality",
      verifiedEnergy: "Verified Energy",
      lowCurrentTimer: "Low-Current Timer (<= 0.5 A)",
      controlsTitle: "Hardware Telemetry Controls",
      stationLabel: "Target Charge Point",
      partnerLabel: "Home eMSP Partner",
      lockConnector: "Lock Connector",
      unlockConnector: "Unlock Connector",
      currentSlider: "Measured Current (A)",
      meterToggle: "Meter Communication",
      reachable: "Reachable",
      unreachable: "Unreachable",
      advance30s: "+30 s Step",
      advance90s: "+90 s Step",
      reconcileOk: "Recover & Reconcile OK",
      reconcileFail: "Recover Unreconciled -> DISPUTED",
      completeSession: "Driver Stop (Complete CDR)",
      resetSession: "Reset Simulator",
      scenariosTitle: "Quick Case Study Scenarios",
      scenValid: "Valid Charge (Lock + 16 A)",
      scenFalseStart: "False Start (Lock + 0.5 A x 90 s)",
      scenSlowStart: "Slow Start Recovery (0.3 A -> 12 A at 60 s)",
      scenUnlockFault: "Unexpected Unlock Mid-Session",
      scenMeterOutage: "Meter Unreachable Hold & Alarm",
      auditTitle: "Append-Only Session Audit Trail",
      cfgMetricsTitle: "White-Box CFG & Coverage Metrics",
      cfgDetails: "12 Nodes · 15 Edges · 4 Decision Nodes (D1–D4) · V(G) = 5 · 14 Unit Tests (100% Statement & Branch Coverage)",
      rule05Note: "Strict > 0.5 A rule: exactly 0.5 A keeps billing NOT_STARTED.",
    },
    partners: {
      title: "🤝 Roaming & Partner Networks",
      subtitle: "Three partner eMSPs operating across independent release cadences with strict API contracts.",
      cadence: "Release Cadence",
      apiVersion: "Active API Version",
      authRequests: "Authorisations",
      sessions: "Roaming Sessions",
      contractGate: "Contract Status",
      healthScore: "Health Score",
      deprecationAck: "Deprecation Status",
      deprecationTitle: "12-Month Concrete Deprecation Policy",
      deprecationBody:
        "No Tuesday breaking changes: additive fields only within /v1; breaking schema shifts require a /v2 major prefix plus 12 months dual-running, sunset headers, and partner-cadence migration windows.",
      boundaryTitle: "CPO vs Home eMSP Responsibility Boundary",
      boundaryBody:
        "VoltPoint (CPO) manages physical stations, current verification, and signed CDRs. Partner eMSPs manage driver identities and retail invoicing — VoltPoint never directly debits driver cards.",
    },
    authorisations: {
      title: "🔑 Roaming Authorisations",
      subtitle: "Home eMSP token verification before any connector lock or session creation.",
      simulateAllowed: "Simulate ALLOWED Auth",
      simulateDenied: "Simulate DENIED Auth",
      selectPartner: "Partner Network",
      selectStation: "Target Station",
      authIdCol: "Authorisation ID",
      partnerCol: "Partner",
      stationCol: "Station / Connector",
      decisionCol: "Decision",
      expiresCol: "Expires (UTC)",
      reasonCol: "Reason / Outcome",
      sequenceTitle: "Roaming Authorisation Sequence",
    },
    billing: {
      title: "🧾 Billing Integrity & CDR Settlement",
      subtitle: "Evidence-backed settlement rules (BR-01 to BR-16) and idempotent CDR replay protection.",
      rulesTitle: "Core Billing Correctness Rules",
      ledgerTitle: "Charge Detail Record (CDR) Ledger",
      testIdempotencyTitle: "Test Idempotent CDR Submission",
      sessionIdInput: "Session ID",
      idempKeyInput: "Idempotency-Key Header",
      energyInput: "Verified Energy (kWh)",
      submitCdrBtn: "Submit / Replay CDR",
      duplicatePreventedMsg: "Duplicate prevented: Idempotency-Key matched existing CDR without double-billing.",
      createdCdrMsg: "New verified CDR stored and queued for partner eMSP settlement.",
      ses4012Badge: "Case Study Benchmark Record",
      inspectCdr: "Inspect CDR JSON",
      downloadCdrBtn: "Download CDR JSON",
    },
    disputes: {
      title: "🛠️ Disputes & Audit Resolution",
      subtitle: "Challenge investigation workflow, withheld unverified energy, and immutable audit evidence.",
      openNewTitle: "Open New Dispute Case",
      selectSession: "Select Session",
      reportedEnergy: "Disputed / Claimed Energy (kWh)",
      reasonInput: "Dispute Reason",
      submitDispute: "Log Dispute Case",
      workflowTitle: "7-Step Dispute Resolution Workflow",
      investigateBtn: "Move to Investigating",
      upholdBtn: "Uphold (0.00 INR Credit)",
      partlyBtn: "Partly Uphold (Verified Only)",
      rejectBtn: "Reject (Evidence Valid)",
      verifiedKwh: "Verified Energy",
      disputedKwh: "Withheld / Disputed",
      evidenceLabel: "Audit Evidence Summary",
    },
    analytics: {
      title: "📊 Analytics & Audit Reports",
      subtitle: "Fleet activity trends, partner throughput breakdown, and downloadable or copyable audit CSV exports.",
      downloadCsvBtn: "Download Audit CSV",
      copyCsvBtn: "Copy Audit CSV",
      copyModalTitle: "Audit Trail CSV Export",
      copyModalFormat: "RFC 4180 CSV · Copy directly or download as a spreadsheet-ready file",
      weeklyChartTitle: "Weekly Roaming Session Activity",
      partnerChartTitle: "Authorisation Share by Partner",
      auditSampleTitle: "Recent Audit Trail Entries",
    },
    maps: {
      title: "🗺️ EV Charging Locations & Directions",
      subtitle: "Search live public EV charging stations via Google Maps Platform or inspect representative VoltPoint demo hubs across India.",
      searchPlaceholder: "Search city, area, or EV station (e.g. Bandra Mumbai, Indiranagar)...",
      searchAreaBtn: "Search EV Chargers",
      myLocationBtn: "Use My Location",
      clearRouteBtn: "Clear Route",
      layerGooglePlaces: "Public EV Places (Live Google Maps)",
      layerDemoHubs: "VoltPoint Case Study Hubs",
      viewMap: "Map View",
      viewList: "List View",
      sourceLiveNote: "Live location & address data returned by Google Maps Platform Places API (New).",
      sourceDemoNote: "Representative regional coordinates for Case Study 17 demo telemetry simulation.",
      availabilityDisclaimer: "Availability information is not currently provided by the data source (Google Places).",
      notConfiguredTitle: "Google Maps API Key Not Configured",
      notConfiguredDesc: "Add VITE_GOOGLE_MAPS_API_KEY in environment secrets to load interactive map tiles, EV place search, and routing.",
      geolocationDenied: "Location permission was denied or unavailable. You can still search any Indian city manually.",
      geolocationSuccess: "Origin centered on your browser location for route calculation.",
      getDirections: "Get Directions",
      openInGoogleMaps: "Open in Google Maps",
      routeSummaryTitle: "Turn-by-Turn Route Summary",
      routeDistance: "Distance",
      routeDuration: "Estimated Drive Time",
      routeOriginUser: "Your Current Location",
      routeOriginHub: "BKC Mumbai Hub (Default Origin)",
      connectorsLabel: "Connectors",
      ratingLabel: "Rating",
      noPlacesFound: "No public EV stations returned for that query. Try another city or broaden the search.",
      loadingPlaces: "Searching Google Places for public EV stations...",
      selectHubToRoute: "Select any station pin or list card to inspect details and compute road directions.",
      retrySearch: "Retry Search",
      termsAttribution: "Map, place, and route data powered by Google Maps Platform. Never used for model training.",
    },
    apiMgmt: {
      title: "🔌 Partner API v1 Management",
      subtitle: "OpenAPI contract endpoints, OAuth 2.0 scopes, idempotency, and live simulated endpoint playground.",
      endpointsTitle: "Public Roaming & Session API Contract",
      playgroundTitle: "Interactive API Playground (Express Server)",
      deprecationTitle: "Versioning & Deprecation Matrix",
      errorModelTitle: "Standard Error Envelope & Correlation IDs",
      testEndpointBtn: "Run Live Request",
      responseTitle: "Server Response",
    },
    contractTesting: {
      title: "🧪 Partner Contract Testing",
      subtitle: "Automated schema, idempotency, and semantic-version gates across Networks A, B, and C.",
      runAllPassBtn: "Run Green Contract Suite",
      simulateBreakingBtn: "Simulate Field Rename (authId)",
      downloadJsonBtn: "Download JSON Report",
      copyJsonBtn: "Copy JSON Report",
      copyModalTitle: "Contract Test Suite JSON Report",
      copyModalFormat: "Structured JSON verification payload · Ready to download or copy",
      gateAlertTitle: "Compatibility Gate G2 Failed Fast",
      gateAlertDesc: 'Breaking change detected: "authorizationId" renamed to "authId" without MAJOR /v2 bump. Release blocked before staging.',
      allPassBanner: "All 9 partner contract suites passed — zero breaking schema drift detected.",
    },
    devops: {
      title: "🛠️ DevOps CI/CD & Release Gates",
      subtitle: "13-stage delivery pipeline pairing white-box unit coverage with multi-partner contract enforcement.",
      pipelineTitle: "Active Release Pipeline",
      gatesTitle: "Quality & Compatibility Gates (G1–G9)",
      triggerPassBtn: "Run Clean Release Build",
      triggerBreakBtn: "Simulate Breaking PR Block",
      durationLabel: "Stage Duration",
    },
    availability: {
      title: "📈 Reliability, Availability & SLA",
      subtitle: "Steady-state availability math for MTBF 1,100 h and MTTR 4 h against the 99.6% contracted SLA.",
      mtbfLabel: "Mean Time Between Failures (MTBF, hours)",
      mttrLabel: "Mean Time To Repair (MTTR, hours)",
      formulaTitle: "Availability Computation",
      meetsSla: "Meets Contracted 99.6% SLA",
      fallsShort: "Below Contracted 99.6% SLA",
      headroomNote: "At case-study baseline (1,100 h / 4 h), headroom is only +0.0377% (~3.3 h/year). Preventive MTTR remediation is essential.",
      remediationTitle: "Remediation Plan to Protect SLA Margin",
      interactiveMttrTitle: "Interactive MTTR / MTBF Sensitivity Curve",
      resetValuesBtn: "Reset to Case Study Data (1100 h / 4 h)",
      downloadReportBtn: "Download SLA Report",
    },
    alerts: {
      title: "🔔 Alerts & Incident Feed",
      subtitle: "Meter communication alarms, false-start recovery logs, unlock faults, and SLA advisories.",
      markAllReadBtn: "Mark All Read",
      resolveBtn: "Mark Resolved",
      markReadBtn: "Mark Read",
      activeOnly: "Active Only",
      allAlerts: "All Incidents",
    },
    prabhaPage: {
      title: "☀️ prabha AI — Intelligent Energy Companion",
      subtitle: "Context-aware Case Study 17 analyst grounded in live simulator, CDR, dispute, and SLA telemetry.",
      liveMode: "Gemini Connected",
      demoContextMode: "Offline Case Study Fallback",
      inputPlaceholder: "Ask prabha about the 0.5 A rule, ses-4012, contract gates, or SLA headroom...",
      sendBtn: "Ask prabha",
      clearBtn: "Clear Chat",
      suggestedTitle: "Quick Prompts",
      prompts: [
        "Why does vidyut require current > 0.5 A before starting billing?",
        "Explain what happened during session ses-4015 meter outage.",
        "How does the CI/CD pipeline protect all 3 partner eMSPs?",
        "Does MTBF 1,100 h and MTTR 4 h safely meet our 99.6% SLA?",
      ],
      welcomeMsg:
        "Namaste! I am prabha, your intelligent energy companion inside vidyut. Ask me anything about live simulator states, billing integrity (BR-01 to BR-16), partner contracts, or SLA availability.",
      unavailableMsg:
        "prabha could not reach Gemini right now, so I answered using verified Case Study 17 rules and live simulator context.",
      authorityNote: "Advisory companion only — cannot approve sessions, mutate CDRs, or override hardware locks.",
    },
    settings: {
      title: "⚙️ Settings & Preferences",
      subtitle: "Manage theme appearance, language (English / हिंदी), operator profile, and alert channels.",
      profileTitle: "Operator Profile",
      appearanceTitle: "Low-Glare Theme Appearance",
      languageTitle: "Interface & AI Language",
      notificationsTitle: "Operational Alert Preferences",
      notifLabels: {
        chargingAlerts: "Charging state & false-start notifications",
        meterAlerts: "Meter unreachable & reconciliation alarms",
        partnerApiAlerts: "Partner API latency & schema warnings",
        billingAlerts: "Disputed CDR & settlement holds",
        disputeUpdates: "Dispute ticket updates",
        incidentNotifications: "SLA margin advisories",
      },
      resetDemoBtn: "Reset All Demo Simulation Data",
      savedToast: "Preferences saved locally.",
    },
    help: {
      title: "📚 Help, Engineering Docs & Case Study 17",
      subtitle: "Complete reference pack for API contracts, state diagrams, white-box testing, and reliability.",
      tabs: {
        architecture: "Architecture & UML",
        rules: "Billing Rules (BR-01–16)",
        testing: "White-Box CFG & Tests",
        sla: "SLA & Deprecation",
        caseStudy: "Case Study Profile",
      },
    },
    charts: {
      hoverHint: "Hover bars for session count & verified kWh",
      demoSample: "Demo 7-day sample",
      targetSla: "Target SLA",
      availabilityAria: "Availability SLA Gauge",
      sensitivityAria: "MTTR Sensitivity Chart",
      caseStudyMttr: "4h (Case Study)",
      breakEvenLabel: "Break-even MTTR = 4.418 h",
    },
    common: {
      liveBadge: "LIVE / CONNECTED",
      demoBadge: "DEMO / SIMULATED",
      notConfiguredBadge: "NOT CONFIGURED",
      search: "Search...",
      filter: "Filter",
      all: "All",
      reset: "Reset",
      copyToClipboard: "Copy to Clipboard",
      copied: "Copied!",
      copyHint: "Copy directly or download the generated file.",
      save: "Save Changes",
      close: "Close",
      actions: "Actions",
      viewDetails: "View Details",
      status: "Status",
      loading: "Loading...",
      noResults: "No matching records found",
      light: "Light (Natural Linen)",
      dark: "Dark (Slate Obsidian)",
      system: "System",
      english: "English",
      hindi: "हिंदी",
      connectorLocked: "Connector Locked",
      unlocked: "Unlocked",
      activeAlertsLabel: "Active alerts",
      openFullPrabha: "Open Full prabha AI",
      simStateLabel: "Simulator state",
      downloadBtn: "Download",
    },
    footer: {
      crafted: "Crafted by Akhila Anish Das ⚡️",
      copyright: "© 2026 vidyut · Powered for reliable open-roaming mobility.",
      academic: "B.Tech CSE 2025–2029 · Sem III · Case Study No. 17 (Roll No. 150096725016)",
    },
    faq: {
      kicker: "❓ Frequently Asked Questions",
      title: "Everything You Need to Know About vidyut",
      subtitle: "Click any question to expand clear answers on open roaming, false-start billing protection, API contracts, Google login, and SLA math.",
      expandAll: "Expand All",
      collapseAll: "Collapse All",
      items: [
        {
          q: "1. Why does vidyut require current > 0.5 A before starting billing?",
          a: "Inferring charging solely from connector lock caused a phantom billing defect when power never flowed. In vidyut, the strict > 0.5 A gate ensures billing stays NOT_STARTED at 0.0 A or even exactly 0.5 A, activating only after verified energy delivery.",
        },
        {
          q: "2. What happens if a connector stays locked at <= 0.5 A for 90 seconds?",
          a: "The session transitions safely from WAITING_FOR_CURRENT to ABORTED, unlocks the connector hardware, records an immutable audit event, and issues 0.00 INR charge so drivers never pay for a false start.",
        },
        {
          q: "3. How does the platform respond to an unexpected connector unlock mid-session?",
          a: "During an active session, an unexpected connector unlock immediately stops billing, transitions state to FAULT, and raises a critical UNEXPECTED_CONNECTOR_UNLOCK incident alarm for operator investigation.",
        },
        {
          q: "4. What occurs if the EV charger meter becomes unreachable during charging?",
          a: "When meter communication fails, vidyut holds the last confirmed session state, raises a METER_UNREACHABLE alarm, and pauses unverified energy increments until meter readings are cleanly reconciled.",
        },
        {
          q: "5. How are three partner eMSP networks with different release cadences supported safely?",
          a: "Partner Networks A, B, and C ship on bi-weekly, monthly, and quarterly cadences. vidyut exposes stable versioned /v1 contracts so one partner's release schedule never disrupts another partner's billing or roaming flows.",
        },
        {
          q: "6. What is vidyut's API deprecation policy instead of sudden breaking changes?",
          a: "Only additive fields are permitted inside /v1. Any breaking change requires a new /v2 major endpoint prefix backed by a formal 12-month dual-running deprecation window, Sunset HTTP headers, and scheduled partner migration support.",
        },
        {
          q: "7. How does CI/CD contract testing block breaking field renames before production?",
          a: "Gate G2 executes automated schema and contract checks against OpenAPI contracts for all three partners. Renaming a field like authorizationId to authId without a major version bump immediately fails the build before staging.",
        },
        {
          q: "8. Does MTBF 1,100 h and MTTR 4 h meet the contracted 99.6% SLA?",
          a: "Yes — steady-state availability is 1,100 / (1,100 + 4) = 99.6377%, which sits +0.0377 percentage points above 99.6%. Because headroom is slim (~3.3 hours/year), vidyut pairs telemetry with an MTTR reduction remediation plan.",
        },
        {
          q: "9. How does idempotency protect partner billing against duplicate CDR retries?",
          a: "Every POST /api/v1/billing/records request carries an Idempotency-Key header. Retrying the same key returns the existing verified CDR cleanly without creating a second charge.",
        },
        {
          q: "10. How do Google Sign-In, Firestore cloud sync, and Academic Demo Mode work together?",
          a: "Operators can sign in securely with Google via Firebase Authentication to save profile preferences, simulator CDRs, and dispute tickets to Cloud Firestore, or explore the entire platform instantly in Academic Demo Mode.",
        },
        {
          q: "11. How do Google Maps and prabha AI assist drivers and network operators?",
          a: "Google Maps Platform discovers live public EV charging stations with road routing alongside representative regional hubs, while prabha AI explains live simulator transitions, BR-01–BR-16 rules, and SLA metrics in English or हिंदी.",
        },
      ],
    },
  },
  hi: {
    brandWordmark: "विद्युत",
    tagline: "हर चार्ज में बुद्धिमत्ता का प्रकाश।",
    prabhaTitle: "प्रभा",
    prabhaSubtitle: "आपका बुद्धिमान ऊर्जा साथी",
    nav: {
      home: "होम",
      platform: "प्लेटफ़ॉर्म",
      features: "विशेषताएँ",
      howItWorks: "कैसे काम करता है",
      chargingMap: "चार्जिंग स्थान",
      partners: "पार्टनर्स",
      prabhaAi: "प्रभा AI",
      signIn: "साइन इन",
      getStarted: "शुरू करें",
    },
    sidebar: {
      overview: "अवलोकन",
      stations: "चार्जिंग स्टेशन",
      liveSessions: "लाइव सेशन",
      partners: "रोमिंग और पार्टनर्स",
      authorisations: "प्राधिकरण (Auth)",
      billing: "बिलिंग और निपटान",
      disputes: "विवाद और सहायता",
      analytics: "विश्लेषण और रिपोर्ट",
      chargingMap: "चार्जिंग स्थान मानचित्र",
      apiManagement: "API प्रबंधन",
      contractTesting: "कॉन्ट्रैक्ट टेस्टिंग",
      devops: "DevOps और रिलीज़",
      availability: "उपलब्धता और SLA",
      alerts: "अलर्ट और घटनाएँ",
      prabhaAi: "प्रभा AI",
      settings: "सेटिंग्स",
      help: "सहायता और दस्तावेज़",
      signOut: "साइन आउट",
      collapse: "साइडबार समेटें",
      expand: "साइडबार फैलाएँ",
    },
    hero: {
      badge: "⚡ केस स्टडी सं. 17 · VoltPoint ओपन रोमिंग आर्किटेक्चर",
      title: "स्मार्ट EV चार्जिंग और ओपन रोमिंग प्लेटफ़ॉर्म",
      description:
        "EV चालकों, 2,300 चार्जिंग पॉइंट्स और तीन पार्टनर eMSPs को सत्यापित सेशन, फ़ॉल्स-स्टार्ट सुरक्षा, लाइव Google Maps स्टेशन खोज और प्रभा AI से जोड़ने वाला बुद्धिमान इकोसिस्टम।",
      ctaPrimary: "डैशबोर्ड खोलें",
      ctaSecondary: "प्रभा AI से मिलें",
      ctaMap: "🗺️ चार्जिंग स्थान खोजें",
      statPoints: "चार्जिंग पॉइंट्स (परियोजना)",
      statPartners: "पार्टनर नेटवर्क",
      statSla: "अनुबंधित SLA",
      statThreshold: "बिलिंग करंट सीमा",
      simNotice: "परियोजना-निर्धारित VoltPoint आँकड़े · इंटरैक्टिव शैक्षणिक सिमुलेशन",
      liveFlowTitle: "⚡ करंट-सत्यापित ऊर्जा हैंडशेक",
      liveFlowCaption: "बिलिंग तभी शुरू होती है जब कनेक्टर लॉक = सही और करंट > 0.5 A हो",
      videoBadge: "EV चार्जिंग प्लाज़ा और CCS2 लाइव प्रीव्यू",
    },
    landing: {
      aboutKicker: "🔋 शून्य फ़ॉल्स-स्टार्ट बिलिंग के लिए निर्मित",
      aboutTitle: "विश्वसनीय इंजीनियरिंग और ओपन रोमिंग का संगम",
      aboutDesc:
        "पिछली तिमाही में केवल कनेक्टर लॉक के आधार पर चालक से गलत शुल्क लिया गया था। विद्युत करंट सत्यापन (> 0.5 A), 90 सेकंड फ़ॉल्स-स्टार्ट रिकवरी, पार्टनर कॉन्ट्रैक्ट टेस्टिंग और पूर्ण ऑडिट ट्रेल सुनिश्चित करता है।",
      aboutCard1Title: "सख्त 0.5 A नियम और 90 सेकंड रिकवरी",
      aboutCard1Desc:
        "कनेक्टर लॉक होने पर करंट <= 0.5 A रहने तक बिलिंग शुरू नहीं होती। लगातार 90 सेकंड तक <= 0.5 A रहने पर सेशन सुरक्षित रूप से रद्द व अनलॉक हो जाता है।",
      aboutCard2Title: "पार्टनर-सुरक्षित वर्ज़न कॉन्ट्रैक्ट",
      aboutCard2Desc:
        "तीन पार्टनर eMSPs द्वि-साप्ताहिक, मासिक और त्रैमासिक रिलीज़ करते हैं। स्कीमा और कॉन्ट्रैक्ट टेस्ट CI/CD में ही ब्रेकिंग बदलावों को रोक देते हैं।",
      aboutCard3Title: "99.6377% परिकलित उपलब्धता",
      aboutCard3Desc:
        "MTBF 1,100 घंटे और MTTR 4 घंटे पर उपलब्धता 99.6% SLA से +0.0377% ऊपर है — निरंतर रोकथाम सुधार के साथ।",
      howKicker: "🤝 ओपन रोमिंग जीवनचक्र",
      howTitle: "खोज से सत्यापित निपटान तक छह चरण",
      howDesc: "VoltPoint (CPO) हार्डवेयर संचालन और होम eMSP चालक बिलिंग के बीच स्पष्ट सीमा।",
      steps: [
        { num: "01", title: "खोज और मार्ग", desc: "चालक Google Maps या प्रतिनिधि VoltPoint हब से चार्जिंग स्टेशन खोजते हैं।" },
        { num: "02", title: "होम eMSP अनुमति", desc: "पार्टनर चालक पात्रता जाँचकर समयबद्ध प्राधिकरण टोकन भेजता है।" },
        { num: "03", title: "लॉक और निगरानी", desc: "कनेक्टर लॉक होता है; बिना बिलिंग शुरू किए सेशन करंट की प्रतीक्षा करता है।" },
        { num: "04", title: "करंट > 0.5 A नियम", desc: "ऊर्जा प्रवाह सत्यापित होने पर ही बिलिंग शुरू; 90 सेकंड <= 0.5 A पर सुरक्षित रद्दीकरण।" },
        { num: "05", title: "आउटेज व अनलॉक सुरक्षा", desc: "मीटर टूटने पर स्थिति होल्ड व अलार्म; अचानक अनलॉक होने पर बिलिंग तुरंत बंद।" },
        { num: "06", title: "सत्यापित CDR निपटान", desc: "चालक के चालान हेतु होम eMSP को आइडेम्पोटेंट CDR भेजा जाता है।" },
      ],
      roamingTitle: "तीन पार्टनर eMSP कैडेंस एक साथ सुरक्षित",
      roamingDesc:
        "हर पार्टनर नेटवर्क अपनी गति से अपडेट करता है। विद्युत 12-माह की स्पष्ट डेप्रिकेशन नीति के साथ /v1 संगतता बनाए रखता है।",
      roamingCta: "पार्टनर नेटवर्क देखें",
      partnersTitle: "पार्टनर नेटवर्क सारांश",
      partnersDesc: "स्वतंत्र कॉन्ट्रैक्ट टेस्ट हर पार्टनर रिलीज़ को सुरक्षित रखते हैं।",
      cadenceLabel: "रिलीज़ चक्र",
      versionLabel: "API",
      prabhaSectionTitle: "☀️ प्रभा AI से मिलें — आपका बुद्धिमान ऊर्जा साथी",
      prabhaSectionDesc:
        "लाइव स्टेशन टेलीमेट्री, सेशन नियमों और केस स्टडी 17 पर आधारित प्रभा विसंगतियों, विवादों और SLA स्थिति को हिंदी या अंग्रेज़ी में स्पष्ट समझाती है।",
      prabhaBullets: [
        "बताती है कि 90 सेकंड बाद <= 0.5 A पर सेशन क्यों रुका या रद्द हुआ",
        "मीटर आउटेज मिलान अंतर और विवादित CDR साक्ष्यों का सार प्रस्तुत करती है",
        "बिना परिचालन सीमा तोड़े अंग्रेज़ी या हिंदी में सहज उत्तर देती है",
      ],
      prabhaTryBtn: "प्रभा AI कार्यक्षेत्र खोलें",
      sustainabilityTitle: "🌍 हर किलोवाट-घंटे के साथ स्वच्छ और पारदर्शी मोबिलिटी",
      sustainabilityDesc:
        "जब चालकों से कभी काल्पनिक शुल्क न लिया जाए और ऑपरेटर उपलब्धता की समय पर निगरानी करें, तो ओपन रोमिंग पर भरोसा बढ़ता है।",
      sustainabilityCta: "लाइव सिम्युलेटर खोलें",
      sustainabilityStats: [
        { label: "फ़ॉल्स-स्टार्ट गलत शुल्क", value: "0.00 INR", note: "> 0.5 A व 90 सेकंड नियम से शून्य" },
        { label: "उदाहरण सत्यापित CDR", value: "2.52 kWh", note: "ses-4012 · 24.00 INR · aud-77631" },
        { label: "व्हाइट-बॉक्स कवरेज", value: "100%", note: "V(G) = 5 · 14 यूनिट व ब्रांच टेस्ट" },
      ],
      mapPreviewTitle: "🗺️ चार्जिंग स्थान और दिशा-निर्देश",
      mapPreviewDesc:
        "Google Maps Platform Places और Routes API से लाइव सार्वजनिक EV चार्जिंग स्थान खोजें या भारत भर के प्रतिनिधि VoltPoint हब देखें।",
      mapPreviewBtn: "इंटरैक्टिव EV मानचित्र खोलें",
      mediaKicker: "🎥 नेटवर्क प्लाज़ा और हार्डवेयर गैलरी",
      mediaTitle: "EV चार्जिंग अवसंरचना व लाइव दृश्य झलकियाँ",
      mediaDesc:
        "सौर राजमार्ग कैनोपी, शहरी फ़ास्ट-चार्जिंग बे और CCS2 कनेक्टर संचालन के वीडियो व फ़ोटो देखें।",
    },
    auth: {
      signInTitle: "विद्युत में पुनः स्वागत है",
      signInSub: "रोमिंग सेशन, API कॉन्ट्रैक्ट और बिलिंग पारदर्शिता प्रबंधित करने के लिए साइन इन करें।",
      createTitle: "अपना विद्युत खाता बनाएँ",
      createSub: "अपनी परिचालन भूमिका चुनें या तुरंत डेमो मोड में प्रवेश करें।",
      email: "ईमेल पता",
      password: "पासवर्ड",
      confirmPassword: "पासवर्ड की पुष्टि करें",
      fullName: "पूरा नाम",
      role: "परिचालन भूमिका",
      rememberMe: "मुझे याद रखें",
      forgotPassword: "पासवर्ड भूल गए?",
      signInBtn: "साइन इन करें",
      createBtn: "खाता बनाएँ",
      googleBtn: "Google के साथ जारी रखें",
      demoBtn: "शैक्षणिक डेमो मोड खोलें",
      switchCreate: "खाता नहीं है? नया बनाएँ",
      switchSignIn: "पहले से खाता है? साइन इन करें",
      terms: "मैं विद्युत शैक्षणिक सिमुलेशन की शर्तों और डेटा नियमों को स्वीकार करता/करती हूँ।",
      backToHome: "होम पर वापस जाएँ",
      errEmailRequired: "कृपया मान्य ईमेल पता दर्ज करें।",
      errPasswordShort: "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।",
      errPasswordMatch: "दोनों पासवर्ड मेल नहीं खा रहे हैं।",
      errAcceptTerms: "आगे बढ़ने के लिए कृपया सिमुलेशन शर्तें स्वीकार करें।",
      resetEmailNote: "यदि खाता बाहरी रूप से बना है तो कृपया Google साइन-इन या शैक्षणिक डेमो मोड का उपयोग करें।",
      demoQuickFill: "Akhila Anish Das (प्रशासक) के रूप में एक-क्लिक प्रवेश",
    },
    overview: {
      title: "⚡ नेटवर्क संचालन अवलोकन",
      subtitle: "2,300 नेटवर्क पॉइंट्स, 3 eMSPs और लाइव सुरक्षा नियमों का केस स्टडी 17 सारांश।",
      kpiNetworkScope: "परियोजना नेटवर्क दायरा",
      kpiNetworkNote: "14 क्षेत्रीय डेमो हब द्वारा 2,300 पॉइंट्स का प्रतिनिधित्व",
      kpiActiveSessions: "सक्रिय व प्रतीक्षारत बे",
      kpiActiveNote: "करंट-सत्यापित सक्रिय सेशन नमूना",
      kpiPartnerNetworks: "पार्टनर eMSP नेटवर्क",
      kpiPartnerNote: "द्वि-साप्ताहिक, मासिक और त्रैमासिक चक्र",
      kpiAvailability: "परिकलित उपलब्धता",
      kpiAvailabilityNote: "MTBF 1,100 घंटे / MTTR 4 घंटे · लक्ष्य 99.6%",
      kpiDisputes: "खुले / जाँचाधीन विवाद",
      kpiDisputesNote: "BR-09 के तहत असत्यापित ऊर्जा रोकी गई",
      kpiContracts: "CI कॉन्ट्रैक्ट गेट स्थिति",
      kpiContractsNote: "स्कीमा, संगतता व CDR नियम जाँचे गए",
      chartWeeklyTitle: "📊 साप्ताहिक चार्जिंग सेशन गतिविधि",
      chartWeeklySub: "7-दिवसीय रोमिंग गतिविधि का डेमो नमूना",
      chartPartnerTitle: "🤝 पार्टनर प्राधिकरण हिस्सेदारी",
      chartPartnerSub: "नेटवर्क A, B और C में वितरण",
      simSpotlightTitle: "🔋 इंटरैक्टिव सेशन स्टेट सिम्युलेटर",
      simSpotlightSub: "कनेक्टर लॉक, > 0.5 A सीमा, 90 सेकंड फ़ॉल्स-स्टार्ट रद्दीकरण और मीटर रिकवरी आज़माएँ।",
      openSimBtn: "सेशन सिम्युलेटर खोलें",
      openMapBtn: "Google Maps मानचित्र खोलें",
      recentAlertsTitle: "🤝 पार्टनर नेटवर्क व API कैडेंस",
      viewAllAlertsBtn: "पार्टनर नेटवर्क देखें",
    },
    stations: {
      title: "📍 चार्जिंग स्टेशन निर्देशिका",
      subtitle: "भारत भर में VoltPoint के 2,300-पॉइंट ओपन-रोमिंग नेटवर्क का प्रतिनिधित्व करने वाले 14 क्षेत्रीय हब।",
      searchPlaceholder: "स्टेशन ID, हब नाम या शहर खोजें...",
      allCities: "सभी शहर",
      allStatuses: "सभी स्थितियाँ",
      cityCol: "शहर",
      stationCol: "स्टेशन व कनेक्टर",
      connectorCol: "प्लग / अधिकतम kW",
      lockCol: "कनेक्टर लॉक",
      currentCol: "करंट प्रवाह",
      meterCol: "मीटर स्थिति",
      statusCol: "स्थिति",
      actionsCol: "कार्रवाई",
      viewOnMap: "मानचित्र पर देखें",
      simulateHere: "यहाँ सिम्युलेट करें",
      clusterNote: "प्रत्येक प्रतिनिधि बे 2,300-पॉइंट नेटवर्क के एक क्लस्टर हिस्से को दर्शाता है।",
      detailTitle: "स्टेशन और टेलीमेट्री विवरण",
      emptyTitle: "कोई मेल खाने वाला स्टेशन नहीं",
      emptyDesc: "सभी प्रतिनिधि VoltPoint चार्जिंग बे देखने के लिए शहर या स्थिति फ़िल्टर रीसेट करें।",
    },
    simulator: {
      title: "⚡ लाइव सेशन और स्टेट-मशीन सिम्युलेटर",
      subtitle: "CFG पथ (V(G)=5), सख्त > 0.5 A बिलिंग प्रारंभ, 90 सेकंड फ़ॉल्स-स्टार्ट और मीटर रिकवरी की जाँच करें।",
      stateMachineTitle: "लाइव हार्डवेयर व बिलिंग स्थिति",
      currentState: "सेशन स्थिति",
      billingStatus: "बिलिंग स्थिति",
      meterQuality: "मीटर गुणवत्ता",
      verifiedEnergy: "सत्यापित ऊर्जा",
      lowCurrentTimer: "कम-करंट टाइमर (<= 0.5 A)",
      controlsTitle: "हार्डवेयर टेलीमेट्री नियंत्रण",
      stationLabel: "लक्षित चार्ज पॉइंट",
      partnerLabel: "होम eMSP पार्टनर",
      lockConnector: "कनेक्टर लॉक करें",
      unlockConnector: "कनेक्टर अनलॉक करें",
      currentSlider: "मापा गया करंट (A)",
      meterToggle: "मीटर संचार",
      reachable: "संपर्क में (Reachable)",
      unreachable: "संपर्क से बाहर",
      advance30s: "+30 सेकंड आगे बढ़ें",
      advance90s: "+90 सेकंड आगे बढ़ें",
      reconcileOk: "रिकवर व सफल मिलान",
      reconcileFail: "अमिलानित रिकवरी -> विवादित",
      completeSession: "चालक स्टॉप (CDR पूरा करें)",
      resetSession: "सिम्युलेटर रीसेट करें",
      scenariosTitle: "त्वरित केस स्टडी परिदृश्य",
      scenValid: "मान्य चार्ज (लॉक + 16 A)",
      scenFalseStart: "फ़ॉल्स स्टार्ट (लॉक + 0.5 A x 90s)",
      scenSlowStart: "धीमी शुरुआत रिकवरी (0.3 A -> 12 A)",
      scenUnlockFault: "बीच सेशन में अचानक अनलॉक",
      scenMeterOutage: "मीटर संपर्क टूटने पर होल्ड व अलार्म",
      auditTitle: "अपेंड-ओनली सेशन ऑडिट ट्रेल",
      cfgMetricsTitle: "व्हाइट-बॉक्स CFG व कवरेज आँकड़े",
      cfgDetails: "12 नोड्स · 15 एजेज · 4 निर्णय नोड (D1–D4) · V(G) = 5 · 14 यूनिट टेस्ट (100% स्टेटमेंट व ब्रांच कवरेज)",
      rule05Note: "सख्त > 0.5 A नियम: ठीक 0.5 A पर भी बिलिंग शुरू नहीं होती।",
    },
    partners: {
      title: "🤝 रोमिंग और पार्टनर नेटवर्क",
      subtitle: "स्वतंत्र रिलीज़ चक्र और सख्त API कॉन्ट्रैक्ट के साथ जुड़े तीन पार्टनर eMSPs।",
      cadence: "रिलीज़ चक्र",
      apiVersion: "सक्रिय API वर्ज़न",
      authRequests: "प्राधिकरण अनुरोध",
      sessions: "रोमिंग सेशन",
      contractGate: "कॉन्ट्रैक्ट स्थिति",
      healthScore: "स्वास्थ्य स्कोर",
      deprecationAck: "डेप्रिकेशन स्थिति",
      deprecationTitle: "12-माह की ठोस डेप्रिकेशन नीति",
      deprecationBody:
        "मंगलवार को अचानक ब्रेकिंग बदलाव नहीं: /v1 में केवल योगात्मक फ़ील्ड अनुमत हैं; किसी ब्रेकिंग बदलाव के लिए /v2 प्रमुख वर्ज़न और 12 माह का समानांतर समर्थन अनिवार्य है।",
      boundaryTitle: "CPO बनाम होम eMSP जिम्मेदारी सीमा",
      boundaryBody:
        "VoltPoint (CPO) स्टेशन, करंट सत्यापन और प्रमाणित CDR संभालता है। होम eMSP चालक खातों और चालान का प्रबंधन करता है — VoltPoint सीधे चालक से पैसा नहीं काटता।",
    },
    authorisations: {
      title: "🔑 रोमिंग प्राधिकरण (Authorisations)",
      subtitle: "कनेक्टर लॉक या सेशन शुरू होने से पहले होम eMSP द्वारा चालक पात्रता की पुष्टि।",
      simulateAllowed: "ALLOWED अनुमति सिम्युलेट करें",
      simulateDenied: "DENIED अस्वीकृति सिम्युलेट करें",
      selectPartner: "पार्टनर नेटवर्क",
      selectStation: "लक्षित स्टेशन",
      authIdCol: "प्राधिकरण ID",
      partnerCol: "पार्टनर",
      stationCol: "स्टेशन / कनेक्टर",
      decisionCol: "निर्णय",
      expiresCol: "समाप्ति समय (UTC)",
      reasonCol: "कारण / परिणाम",
      sequenceTitle: "रोमिंग प्राधिकरण अनुक्रम",
    },
    billing: {
      title: "🧾 बिलिंग शुद्धता और CDR निपटान",
      subtitle: "साक्ष्य-आधारित बिलिंग नियम (BR-01 से BR-16) और आइडेम्पोटेंट CDR सुरक्षा।",
      rulesTitle: "मुख्य बिलिंग शुद्धता नियम",
      ledgerTitle: "चार्ज विवरण रिकॉर्ड (CDR) बहीखाता",
      testIdempotencyTitle: "आइडेम्पोटेंट CDR सबमिशन जाँचें",
      sessionIdInput: "सेशन ID",
      idempKeyInput: "Idempotency-Key हेडर",
      energyInput: "सत्यापित ऊर्जा (kWh)",
      submitCdrBtn: "CDR भेजें / दोहराएँ",
      duplicatePreventedMsg: "डुप्लिकेट रोका गया: Idempotency-Key मेल खाने से दोहरी बिलिंग नहीं हुई।",
      createdCdrMsg: "नया सत्यापित CDR सुरक्षित कर पार्टनर निपटान कतार में जोड़ा गया।",
      ses4012Badge: "केस स्टडी मानक रिकॉर्ड",
      inspectCdr: "CDR JSON देखें",
      downloadCdrBtn: "CDR JSON डाउनलोड करें",
    },
    disputes: {
      title: "🛠️ विवाद प्रबंधन और ऑडिट समाधान",
      subtitle: "विवाद जाँच प्रक्रिया, असत्यापित ऊर्जा पर रोक और अपरिवर्तनीय ऑडिट साक्ष्य।",
      openNewTitle: "नया विवाद दर्ज करें",
      selectSession: "सेशन चुनें",
      reportedEnergy: "दावा की गई ऊर्जा (kWh)",
      reasonInput: "विवाद का कारण",
      submitDispute: "विवाद दर्ज करें",
      workflowTitle: "7-चरणीय विवाद समाधान प्रक्रिया",
      investigateBtn: "जाँच प्रारंभ करें",
      upholdBtn: "स्वीकार करें (0.00 INR क्रेडिट)",
      partlyBtn: "आंशिक स्वीकार (केवल सत्यापित)",
      rejectBtn: "अस्वीकार करें (साक्ष्य सही)",
      verifiedKwh: "सत्यापित ऊर्जा",
      disputedKwh: "रोकी गई / विवादित ऊर्जा",
      evidenceLabel: "ऑडिट साक्ष्य सारांश",
    },
    analytics: {
      title: "📊 विश्लेषण और ऑडिट रिपोर्ट",
      subtitle: "फ्लीट गतिविधि रुझान, पार्टनर वितरण और डाउनलोड या कॉपी करने योग्य ऑडिट CSV निर्यात।",
      downloadCsvBtn: "ऑडिट CSV डाउनलोड करें",
      copyCsvBtn: "ऑडिट CSV कॉपी करें",
      copyModalTitle: "ऑडिट ट्रेल CSV निर्यात",
      copyModalFormat: "RFC 4180 CSV · फ़ाइल डाउनलोड करें या सीधे क्लिपबोर्ड पर कॉपी करें",
      weeklyChartTitle: "साप्ताहिक रोमिंग सेशन गतिविधि",
      partnerChartTitle: "पार्टनर अनुसार प्राधिकरण हिस्सा",
      auditSampleTitle: "हाल की ऑडिट प्रविष्टियाँ",
    },
    maps: {
      title: "🗺️ EV चार्जिंग स्थान और दिशा-निर्देश",
      subtitle: "Google Maps Platform द्वारा लाइव सार्वजनिक EV स्टेशन खोजें या भारत भर के प्रतिनिधि VoltPoint हब देखें।",
      searchPlaceholder: "शहर, क्षेत्र या EV स्टेशन खोजें (जैसे Bandra Mumbai, Indiranagar)...",
      searchAreaBtn: "EV चार्जर खोजें",
      myLocationBtn: "मेरा स्थान उपयोग करें",
      clearRouteBtn: "मार्ग हटाएँ",
      layerGooglePlaces: "सार्वजनिक EV स्थान (लाइव Google Maps)",
      layerDemoHubs: "VoltPoint केस स्टडी हब",
      viewMap: "मानचित्र दृश्य",
      viewList: "सूची दृश्य",
      sourceLiveNote: "Google Maps Platform Places API (New) से प्राप्त लाइव स्थान व पता डेटा।",
      sourceDemoNote: "केस स्टडी 17 डेमो टेलीमेट्री सिमुलेशन हेतु प्रतिनिधि क्षेत्रीय निर्देशांक।",
      availabilityDisclaimer: "वर्तमान डेटा स्रोत (Google Places) द्वारा लाइव कनेक्टर उपलब्धता जानकारी प्रदान नहीं की जाती है।",
      notConfiguredTitle: "Google Maps API कुंजी कॉन्फ़िगर नहीं है",
      notConfiguredDesc: "इंटरैक्टिव मानचित्र, EV स्थान खोज और रूटिंग के लिए एनवायरनमेंट सीक्रेट्स में VITE_GOOGLE_MAPS_API_KEY जोड़ें।",
      geolocationDenied: "लोकेशन अनुमति अस्वीकृत या अनुपलब्ध है। आप किसी भी शहर को मैन्युअल रूप से खोज सकते हैं।",
      geolocationSuccess: "रूट गणना के लिए आपका वर्तमान स्थान प्रारंभिक बिंदु के रूप में सेट किया गया।",
      getDirections: "दिशा-निर्देश प्राप्त करें",
      openInGoogleMaps: "Google Maps में खोलें",
      routeSummaryTitle: "रूट सारांश",
      routeDistance: "कुल दूरी",
      routeDuration: "अनुमानित समय",
      routeOriginUser: "आपका वर्तमान स्थान",
      routeOriginHub: "BKC मुंबई हब (डिफ़ॉल्ट प्रारंभ)",
      connectorsLabel: "कनेक्टर्स",
      ratingLabel: "रेटिंग",
      noPlacesFound: "इस खोज के लिए कोई सार्वजनिक EV स्टेशन नहीं मिला। कृपया कोई अन्य शहर आज़माएँ।",
      loadingPlaces: "सार्वजनिक EV स्टेशन खोजे जा रहे हैं...",
      selectHubToRoute: "विवरण देखने और सटीक सड़क मार्ग पाने के लिए किसी भी पिन या कार्ड को चुनें।",
      retrySearch: "पुनः खोजें",
      termsAttribution: "मानचित्र, स्थान और रूट डेटा Google Maps Platform द्वारा संचालित। मॉडल प्रशिक्षण हेतु उपयोग नहीं किया जाता।",
    },
    apiMgmt: {
      title: "🔌 पार्टनर API v1 प्रबंधन",
      subtitle: "OpenAPI कॉन्ट्रैक्ट एंडपॉइंट, OAuth 2.0 स्कोप, आइडेम्पोटेंसी और लाइव सिम्युलेटेड प्लेग्राउंड।",
      endpointsTitle: "सार्वजनिक रोमिंग और सेशन API कॉन्ट्रैक्ट",
      playgroundTitle: "इंटरैक्टिव API प्लेग्राउंड (Express सर्वर)",
      deprecationTitle: "वर्ज़निंग और डेप्रिकेशन मैट्रिक्स",
      errorModelTitle: "मानक त्रुटि लिफाफा व Correlation ID",
      testEndpointBtn: "लाइव अनुरोध चलाएँ",
      responseTitle: "सर्वर प्रतिक्रिया",
    },
    contractTesting: {
      title: "🧪 पार्टनर कॉन्ट्रैक्ट टेस्टिंग",
      subtitle: "नेटवर्क A, B और C में स्वचालित स्कीमा, आइडेम्पोटेंसी और सिमैंटिक-वर्ज़न गेट जाँच।",
      runAllPassBtn: "ग्रीन कॉन्ट्रैक्ट सूट चलाएँ",
      simulateBreakingBtn: "फ़ील्ड नाम बदलाव सिम्युलेट करें (authId)",
      downloadJsonBtn: "JSON रिपोर्ट डाउनलोड करें",
      copyJsonBtn: "JSON रिपोर्ट कॉपी करें",
      copyModalTitle: "कॉन्ट्रैक्ट टेस्ट सूट JSON रिपोर्ट",
      copyModalFormat: "संरचित JSON सत्यापन पेलोड · डाउनलोड या कॉपी-पेस्ट करने के लिए तैयार",
      gateAlertTitle: "संगतता गेट G2 तुरंत विफल हुआ",
      gateAlertDesc: 'ब्रेकिंग बदलाव मिला: बिना MAJOR /v2 वर्ज़न के "authorizationId" को "authId" किया गया। स्टेजिंग में जाने से पहले रिलीज़ रोकी गई।',
      allPassBanner: "सभी 9 पार्टनर कॉन्ट्रैक्ट सूट सफल — कोई ब्रेकिंग स्कीमा बदलाव नहीं मिला।",
    },
    devops: {
      title: "🛠️ DevOps CI/CD और रिलीज़ गेट",
      subtitle: "व्हाइट-बॉक्स यूनिट टेस्ट और मल्टी-पार्टनर कॉन्ट्रैक्ट सुरक्षा वाली 13-चरणीय पाइपलाइन।",
      pipelineTitle: "सक्रिय रिलीज़ पाइपलाइन",
      gatesTitle: "गुणवत्ता और संगतता गेट (G1–G9)",
      triggerPassBtn: "स्वच्छ रिलीज़ बिल्ड चलाएँ",
      triggerBreakBtn: "ब्रेकिंग PR अवरोध सिम्युलेट करें",
      durationLabel: "चरण अवधि",
    },
    availability: {
      title: "📈 विश्वसनीयता, उपलब्धता और SLA",
      subtitle: "99.6% अनुबंधित SLA के विरुद्ध MTBF 1,100 घंटे व MTTR 4 घंटे की उपलब्धता गणना।",
      mtbfLabel: "विफलताओं के बीच औसत समय (MTBF, घंटे)",
      mttrLabel: "मरम्मत का औसत समय (MTTR, घंटे)",
      formulaTitle: "उपलब्धता सूत्र गणना",
      meetsSla: "99.6% SLA लक्ष्य पूरा करता है",
      fallsShort: "99.6% SLA से कम है",
      headroomNote: "केस स्टडी मान (1,100 घंटे / 4 घंटे) पर मार्जिन केवल +0.0377% (~3.3 घंटे/वर्ष) है। रोकथाम MTTR सुधार आवश्यक है।",
      remediationTitle: "SLA मार्जिन सुरक्षित करने की सुधार योजना",
      interactiveMttrTitle: "इंटरैक्टिव MTTR / MTBF संवेदनशीलता वक्र",
      resetValuesBtn: "केस स्टडी डेटा पर रीसेट करें (1100 h / 4 h)",
      downloadReportBtn: "SLA रिपोर्ट डाउनलोड करें",
    },
    alerts: {
      title: "🔔 अलर्ट और घटना फ़ीड",
      subtitle: "मीटर संचार अलार्म, फ़ॉल्स-स्टार्ट लॉग, अनलॉक त्रुटियाँ और SLA चेतावनियाँ।",
      markAllReadBtn: "सभी पठित चिह्नित करें",
      resolveBtn: "हल घोषित करें",
      markReadBtn: "पठित चिह्नित करें",
      activeOnly: "केवल सक्रिय",
      allAlerts: "सभी घटनाएँ",
    },
    prabhaPage: {
      title: "☀️ प्रभा AI — आपका बुद्धिमान ऊर्जा साथी",
      subtitle: "लाइव सिम्युलेटर, CDR, विवाद और SLA टेलीमेट्री पर आधारित केस स्टडी 17 विश्लेषक।",
      liveMode: "Gemini से जुड़ा",
      demoContextMode: "ऑफ़लाइन केस स्टडी फ़ॉलबैक",
      inputPlaceholder: "प्रभा से 0.5 A नियम, ses-4012, कॉन्ट्रैक्ट गेट या SLA मार्जिन के बारे में पूछें...",
      sendBtn: "प्रभा से पूछें",
      clearBtn: "चैट साफ़ करें",
      suggestedTitle: "त्वरित प्रश्न",
      prompts: [
        "विद्युत में बिलिंग शुरू होने से पहले करंट > 0.5 A क्यों आवश्यक है?",
        "सेशन ses-4015 में मीटर आउटेज के दौरान क्या हुआ था?",
        "CI/CD पाइपलाइन तीनों पार्टनर eMSPs को कैसे सुरक्षित रखती है?",
        "क्या MTBF 1,100 घंटे व MTTR 4 घंटे से 99.6% SLA सुरक्षित रूप से पूरा होता है?",
      ],
      welcomeMsg:
        "नमस्ते! मैं प्रभा हूँ, विद्युत के भीतर आपकी बुद्धिमान ऊर्जा साथी। लाइव सिम्युलेटर स्थिति, बिलिंग नियमों (BR-01 से BR-16), पार्टनर कॉन्ट्रैक्ट या SLA के बारे में कुछ भी पूछें।",
      unavailableMsg:
        "प्रभा अभी Gemini सर्वर से संपर्क नहीं कर सकी, इसलिए यह उत्तर प्रमाणित केस स्टडी 17 नियमों और लाइव सिम्युलेटर संदर्भ के आधार पर दिया गया है।",
      authorityNote: "केवल सलाहकार साथी — यह सेशन स्वीकृत नहीं कर सकती, CDR नहीं बदल सकती और हार्डवेयर लॉक नहीं हटा सकती।",
    },
    settings: {
      title: "⚙️ सेटिंग्स और प्राथमिकताएँ",
      subtitle: "कम-चमक थीम, भाषा (English / हिंदी), ऑपरेटर प्रोफ़ाइल और अलर्ट चैनल प्रबंधित करें।",
      profileTitle: "ऑपरेटर प्रोफ़ाइल",
      appearanceTitle: "आँखों के अनुकूल थीम",
      languageTitle: "इंटरफ़ेस व AI भाषा",
      notificationsTitle: "परिचालन अलर्ट प्राथमिकताएँ",
      notifLabels: {
        chargingAlerts: "चार्जिंग स्थिति व फ़ॉल्स-स्टार्ट सूचनाएँ",
        meterAlerts: "मीटर असंपर्क व मिलान अलार्म",
        partnerApiAlerts: "पार्टनर API विलंबता व स्कीमा चेतावनियाँ",
        billingAlerts: "विवादित CDR व निपटान होल्ड",
        disputeUpdates: "विवाद टिकट अपडेट",
        incidentNotifications: "SLA मार्जिन सलाह",
      },
      resetDemoBtn: "सभी डेमो सिमुलेशन डेटा रीसेट करें",
      savedToast: "प्राथमिकताएँ स्थानीय रूप से सहेजी गईं।",
    },
    help: {
      title: "📚 सहायता, इंजीनियरिंग दस्तावेज़ व केस स्टडी 17",
      subtitle: "API कॉन्ट्रैक्ट, स्टेट आरेख, व्हाइट-बॉक्स परीक्षण और विश्वसनीयता हेतु संपूर्ण संदर्भ।",
      tabs: {
        architecture: "आर्किटेक्चर और UML",
        rules: "बिलिंग नियम (BR-01–16)",
        testing: "व्हाइट-बॉक्स CFG व टेस्ट",
        sla: "SLA व डेप्रिकेशन",
        caseStudy: "केस स्टडी प्रोफ़ाइल",
      },
    },
    charts: {
      hoverHint: "सेशन संख्या और सत्यापित kWh देखने के लिए बार पर होवर करें",
      demoSample: "7-दिवसीय डेमो नमूना",
      targetSla: "लक्ष्य SLA",
      availabilityAria: "उपलब्धता SLA गेज",
      sensitivityAria: "MTTR संवेदनशीलता चार्ट",
      caseStudyMttr: "4 घंटे (केस स्टडी)",
      breakEvenLabel: "ब्रेक-ईवन MTTR = 4.418 घंटे",
    },
    common: {
      liveBadge: "लाइव / कनेक्टेड",
      demoBadge: "डेमो / सिम्युलेटेड",
      notConfiguredBadge: "कॉन्फ़िगर नहीं है",
      search: "खोजें...",
      filter: "फ़िल्टर",
      all: "सभी",
      reset: "रीसेट",
      copyToClipboard: "क्लिपबोर्ड पर कॉपी करें",
      copied: "कॉपी हो गया!",
      copyHint: "सीधे क्लिपबोर्ड पर कॉपी करें या फ़ाइल डाउनलोड करें।",
      save: "परिवर्तन सहेजें",
      close: "बंद करें",
      actions: "कार्रवाई",
      viewDetails: "विवरण देखें",
      status: "स्थिति",
      loading: "लोड हो रहा है...",
      noResults: "कोई मेल खाने वाला रिकॉर्ड नहीं मिला",
      light: "लाइट (नैचुरल लिनन)",
      dark: "डार्क (स्लेट ऑब्सीडियन)",
      system: "सिस्टम",
      english: "English",
      hindi: "हिंदी",
      connectorLocked: "कनेक्टर लॉक है",
      unlocked: "अनलॉक",
      activeAlertsLabel: "सक्रिय अलर्ट",
      openFullPrabha: "पूर्ण प्रभा AI खोलें",
      simStateLabel: "सिम्युलेटर स्थिति",
      downloadBtn: "डाउनलोड करें",
    },
    footer: {
      crafted: "Akhila Anish Das द्वारा निर्मित ⚡️",
      copyright: "© 2026 विद्युत · विश्वसनीय ओपन-रोमिंग मोबिलिटी के लिए सशक्त।",
      academic: "B.Tech CSE 2025–2029 · Sem III · केस स्टडी सं. 17 (रोल सं. 150096725016)",
    },
    faq: {
      kicker: "❓ अक्सर पूछे जाने वाले प्रश्न (FAQ)",
      title: "विद्युत के बारे में मुख्य प्रश्न और उत्तर",
      subtitle: "ओपन रोमिंग, फ़ॉल्स-स्टार्ट बिलिंग सुरक्षा, API कॉन्ट्रैक्ट, Google लॉगिन और SLA गणित से जुड़े उत्तर देखने के लिए किसी भी प्रश्न पर क्लिक करें।",
      expandAll: "सभी खोलें",
      collapseAll: "सभी बंद करें",
      items: [
        {
          q: "1. विद्युत में बिलिंग शुरू होने से पहले करंट > 0.5 A होना क्यों आवश्यक है?",
          a: "पिछली त्रुटि में केवल कनेक्टर लॉक होने पर बिलिंग शुरू हो जाती थी, भले ही बिजली प्रवाहित न हो। विद्युत का सख्त > 0.5 A नियम 0.0 A या ठीक 0.5 A पर बिलिंग को NOT_STARTED रखता है और वास्तविक ऊर्जा प्रवाह पर ही शुल्क लागू करता है।",
        },
        {
          q: "2. यदि कनेक्टर 90 सेकंड तक <= 0.5 A करंट पर लॉक रहे तो क्या होता है?",
          a: "सेशन WAITING_FOR_CURRENT से सुरक्षित रूप से ABORTED स्थिति में जाता है, कनेक्टर अनलॉक हो जाता है, ऑडिट इवेंट दर्ज होता है और चालक से 0.00 INR शुल्क लिया जाता है।",
        },
        {
          q: "3. चार्जिंग के बीच में कनेक्टर अचानक अनलॉक होने पर सिस्टम क्या करता है?",
          a: "सक्रिय चार्जिंग के दौरान अचानक अनलॉक होते ही बिलिंग तुरंत बंद हो जाती है, सेशन FAULT स्थिति में चला जाता है और ऑपरेटर जाँच के लिए UNEXPECTED_CONNECTOR_UNLOCK अलार्म जारी होता है।",
        },
        {
          q: "4. चार्जिंग के दौरान एनर्जी मीटर से संपर्क टूटने पर क्या होता है?",
          a: "मीटर अनुपलब्ध होने पर विद्युत अंतिम प्रमाणित स्थिति को सुरक्षित रखता है, METER_UNREACHABLE अलार्म उठाता है और सत्यापित मिलान होने तक असत्यापित ऊर्जा बिलिंग को रोक देता है।",
        },
        {
          q: "5. अलग-अलग रिलीज़ चक्र वाले तीन पार्टनर eMSP नेटवर्क कैसे सुरक्षित रहते हैं?",
          a: "नेटवर्क A, B और C द्वि-साप्ताहिक, मासिक व त्रैमासिक चक्र पर चलते हैं। विद्युत स्थिर /v1 वर्ज़न कॉन्ट्रैक्ट बनाए रखता है ताकि एक पार्टनर का अपडेट दूसरों की बिलिंग को प्रभावित न करे।",
        },
        {
          q: "6. अचानक बदलावों के बजाय विद्युत की API डेप्रिकेशन नीति क्या है?",
          a: "/v1 में केवल योगात्मक फ़ील्ड जोड़े जा सकते हैं। किसी भी ब्रेकिंग बदलाव के लिए नया /v2 वर्ज़न, 12-माह की समानांतर अवधि, Sunset हेडर और पार्टनर-अनुकूल माइग्रेशन विंडो अनिवार्य है।",
        },
        {
          q: "7. CI/CD कॉन्ट्रैक्ट टेस्टिंग उत्पादन से पहले ब्रेकिंग बदलावों को कैसे रोकती है?",
          a: "गेट G2 तीनों पार्टनर्स के OpenAPI कॉन्ट्रैक्ट की स्वचालित जाँच करता है। यदि बिना प्रमुख वर्ज़न के authorizationId को authId किया जाए, तो पाइपलाइन बिल्ड को स्टेजिंग से पहले ही विफल कर देती है।",
        },
        {
          q: "8. क्या MTBF 1,100 घंटे और MTTR 4 घंटे 99.6% SLA को पूरा करते हैं?",
          a: "हाँ — परिकलित उपलब्धता 1,100 / (1,100 + 4) = 99.6377% है, जो 99.6% लक्ष्य से +0.0377 प्रतिशत अंक अधिक है। चूँकि अंतर छोटा (~3.3 घंटे/वर्ष) है, इसलिए MTTR घटाने की सुधार योजना लागू की गई है।",
        },
        {
          q: "9. आइडेम्पोटेंसी दोहराए गए CDR अनुरोधों से दोहरी बिलिंग को कैसे रोकती है?",
          a: "प्रत्येक POST /api/v1/billing/records अनुरोध में Idempotency-Key हेडर होता है। एक ही कुंजी दोहराने पर नया शुल्क बनाए बिना मौजूदा सत्यापित CDR ही लौटाया जाता है।",
        },
        {
          q: "10. Google साइन-इन, Firestore क्लाउड सिंक और शैक्षणिक डेमो मोड कैसे काम करते हैं?",
          a: "उपयोगकर्ता Firebase Authentication के माध्यम से Google साइन-इन करके अपनी प्राथमिकताएँ, CDR और विवाद Cloud Firestore में सहेज सकते हैं, या बिना लॉगिन के डेमो मोड में सभी सुविधाएँ आज़मा सकते हैं।",
        },
        {
          q: "11. Google Maps और प्रभा AI चालकों व ऑपरेटरों की किस प्रकार सहायता करते हैं?",
          a: "Google Maps Platform लाइव सार्वजनिक EV चार्जिंग स्टेशन और सड़क मार्ग दिखाता है, जबकि प्रभा AI अंग्रेज़ी व हिंदी में लाइव सिम्युलेटर स्थिति, बिलिंग नियम और SLA जानकारी समझाती है।",
        },
      ],
    },
  },
};

const STATUS_HI_MAP: Record<string, string> = {
  AVAILABLE: "उपलब्ध",
  OCCUPIED: "व्यस्त",
  OFFLINE: "ऑफ़लाइन",
  FAULTED: "त्रुटि (Faulted)",
  MAINTENANCE: "रखरखाव",
  REACHABLE: "संपर्क में",
  UNREACHABLE: "असंपर्कित",
  WAITING_FOR_CURRENT: "करंट प्रतीक्षारत",
  CHARGING: "चार्ज हो रहा है",
  ABORTED: "रद्द (शून्य शुल्क)",
  FAULT: "त्रुटि (FAULT)",
  COMPLETED: "पूर्ण",
  DISPUTED: "विवादित",
  ABORTED_NO_CHARGE: "रद्द (कोई शुल्क नहीं)",
  PENDING_RECONCILIATION: "मिलान लंबित",
  VALID: "मान्य (VALID)",
  UNAVAILABLE: "अनुपलब्ध",
  UNRECONCILED: "अमिलानित",
  NOT_STARTED: "शुरू नहीं",
  ACTIVE: "सक्रिय",
  SUSPENDED: "निलंबित",
  STOPPED: "बंद",
  PASS: "सफल (PASS)",
  FAIL: "विफल (FAIL)",
  BLOCKED: "अवरुद्ध",
  ALLOWED: "अनुमत (ALLOWED)",
  DENIED: "अस्वीकृत (DENIED)",
  EXPIRED: "समाप्त",
  PENDING: "लंबित",
  CONNECTED: "जुड़ा हुआ",
  DEGRADED: "धीमा",
  OPEN: "खुला",
  INVESTIGATING: "जाँच जारी",
  AWAITING_PARTNER: "पार्टनर प्रतीक्षारत",
  RESOLVED: "सुलझाया गया",
  REJECTED: "अस्वीकृत",
  CRITICAL: "गंभीर",
  WARNING: "चेतावनी",
  INFO: "सूचना",
};

export function formatStatusLabel(status: string, lang: LanguageCode): string {
  if (lang === "en") return status;
  const upper = status.toUpperCase();
  return STATUS_HI_MAP[upper] ?? status;
}

const ROLE_HI_MAP: Record<string, string> = {
  Administrator: "प्रशासक",
  "Operations Manager": "संचालन प्रबंधक",
  "Partner Network User": "पार्टनर नेटवर्क उपयोगकर्ता",
  "Billing and Support": "बिलिंग और सहायता",
  Viewer: "दर्शक",
};

export function formatRoleLabel(role: string, lang: LanguageCode): string {
  if (lang === "en") return role;
  return ROLE_HI_MAP[role] ?? role;
}

export function getCopy(lang: LanguageCode): TranslationTree {
  return TRANSLATIONS[lang];
}
