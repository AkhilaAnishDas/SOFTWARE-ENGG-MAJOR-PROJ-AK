import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Globe,
  MapPin,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useApp, type AppRoute } from "../context/AppContext.tsx";
import { getCopy } from "../translations/i18n.ts";
import { BrandWordmark } from "../components/ui/BrandWordmark.tsx";
import { VidyutLogo } from "../components/ui/VidyutLogo.tsx";
import { AmbientVideo } from "../components/ui/AmbientVideo.tsx";
import { AuthGateModal } from "../components/auth/AuthGateModal.tsx";
import { DataSourceBadge, VidyutButton, VidyutCard } from "../components/ui/VidyutPrimitives.tsx";

interface MediaShowcaseItem {
  id: string;
  kind: "video" | "photo";
  src: string;
  poster?: string;
  titleEn: string;
  titleHi: string;
  captionEn: string;
  captionHi: string;
}

const SHOWCASE_MEDIA: MediaShowcaseItem[] = [
  {
    id: "m-video-hero",
    kind: "video",
    src: "/assets/vidyut_hero_loop.mp4",
    poster: "/src/assets/images/real_ev_station_dusk_1797361854616.jpg",
    titleEn: "Evening Urban & Highway Network Loop",
    titleHi: "सांध्य शहरी और राजमार्ग चार्जिंग नेटवर्क",
    captionEn: "Multi-bay DC fast chargers transitioning from evening rush to canopy bays.",
    captionHi: "शाम के व्यस्त समय से सोलर कैनोपी बे तक मल्टी-बे DC फास्ट चार्जर।",
  },
  {
    id: "m-video-highway",
    kind: "video",
    src: "/assets/vidyut_highway_loop.mp4",
    poster: "/src/assets/images/ev_highway_solar_hub_1797407619739.jpg",
    titleEn: "Solar Highway Corridor & Fleet Hub",
    titleHi: "सौर राजमार्ग कॉरिडोर और फ्लीट हब",
    captionEn: "Solar-roofed corridor chargers engineered for steady-state uptime.",
    captionHi: "सौर छत वाले राजमार्ग चार्जर उच्च उपलब्धता के लिए निर्मित।",
  },
  {
    id: "m-video-ccs2",
    kind: "video",
    src: "/assets/vidyut_connector_loop.mp4",
    poster: "/src/assets/images/ev_driver_plugging_in_1797407621410.jpg",
    titleEn: "CCS2 Connector Lock & Current Handshake",
    titleHi: "CCS2 कनेक्टर लॉक व करंट हैंडशेक",
    captionEn: "Lock engages first; billing starts strictly when current exceeds 0.5 A.",
    captionHi: "पहले लॉक लगता है; करंट > 0.5 A होने पर ही बिलिंग शुरू होती है।",
  },
  {
    id: "m-photo-dusk",
    kind: "photo",
    src: "/src/assets/images/real_ev_station_dusk_1797361854616.jpg",
    titleEn: "Dusk Fast-Charging Forecourt",
    titleHi: "संध्या फास्ट-चार्जिंग फोरकोर्ट",
    captionEn: "Dedicated EV bays with metered dual-gun dispensers.",
    captionHi: "मीटर्ड डुअल-गन डिस्पेंसर वाले समर्पित EV चार्जिंग बे।",
  },
  {
    id: "m-photo-solar",
    kind: "photo",
    src: "/src/assets/images/ev_highway_solar_hub_1797407619739.jpg",
    titleEn: "Expressway Solar Canopy Hub",
    titleHi: "एक्सप्रेसवे सोलर कैनोपी हब",
    captionEn: "High-output corridor chargers serving intercity electric SUVs.",
    captionHi: "इंटरसिटी इलेक्ट्रिक SUV के लिए उच्च क्षमता वाले कॉरिडोर चार्जर।",
  },
  {
    id: "m-photo-urban",
    kind: "photo",
    src: "/src/assets/images/ev_urban_night_plaza_1797407621740.jpg",
    titleEn: "Metropolitan Business District Plaza",
    titleHi: "महानगरीय बिज़नेस डिस्ट्रिक्ट प्लाज़ा",
    captionEn: "Multi-eMSP roaming bays synced with live route discovery.",
    captionHi: "लाइव रूट खोज से जुड़े मल्टी-eMSP रोमिंग बे।",
  },
  {
    id: "m-photo-fleet",
    kind: "photo",
    src: "/src/assets/images/ev_fleet_depot_daylight_1797407653303.jpg",
    titleEn: "Daylight Mobility Fleet Depot",
    titleHi: "डेलाइट मोबिलिटी फ्लीट डिपो",
    captionEn: "Scheduled multi-vehicle DC charging under clean timber-steel canopies.",
    captionHi: "स्वच्छ कैनोपी के नीचे एक साथ कई इलेक्ट्रिक वाहनों की चार्जिंग।",
  },
  {
    id: "m-photo-plug",
    kind: "photo",
    src: "/src/assets/images/ev_driver_plugging_in_1797407621410.jpg",
    titleEn: "Illuminated CCS2 Port Latch",
    titleHi: "प्रकाशित CCS2 पोर्ट लैच",
    captionEn: "Amber lock ring signals hardware verification prior to energy flow.",
    captionHi: "एम्बर लॉक रिंग ऊर्जा प्रवाह से पहले हार्डवेयर सत्यापन दर्शाती है।",
  },
];

const HERO_VIDEOS = [
  {
    src: "/assets/vidyut_hero_loop.mp4",
    poster: "/src/assets/images/real_ev_station_dusk_1797361854616.jpg",
  },
  {
    src: "/assets/vidyut_highway_loop.mp4",
    poster: "/src/assets/images/ev_highway_solar_hub_1797407619739.jpg",
  },
  {
    src: "/assets/vidyut_connector_loop.mp4",
    poster: "/src/assets/images/ev_driver_plugging_in_1797407621410.jpg",
  },
];

function pickRandomIndex(length: number, excludeIndex: number): number {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  if (next === excludeIndex) {
    next = (excludeIndex + 1 + Math.floor(Math.random() * (length - 1))) % length;
  }
  return next;
}

export const LandingPage: React.FC = () => {
  const {
    navigate,
    openAuthGate,
    language,
    setLanguage,
    resolvedTheme,
    setTheme,
    user,
    partners,
  } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";
  const prefersReducedMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroVideoIdx, setHeroVideoIdx] = useState<number>(() =>
    Math.floor(Math.random() * HERO_VIDEOS.length)
  );
  const [stageIndex, setStageIndex] = useState<number>(() => Math.floor(Math.random() * 3));
  const [openFaqIndices, setOpenFaqIndices] = useState<number[]>([0]);

  const openFeatureOrAuth = (
    targetRoute: AppRoute,
    preferredMode: "signin" | "signup" = "signin"
  ) => {
    setMobileMenuOpen(false);
    if (user) {
      navigate(targetRoute);
    } else {
      openAuthGate(preferredMode, targetRoute);
    }
  };

  const currentStageItem = SHOWCASE_MEDIA[stageIndex] ?? SHOWCASE_MEDIA[0];

  const advanceRandomStage = () => {
    setStageIndex((prev) => pickRandomIndex(SHOWCASE_MEDIA.length, prev));
  };

  useEffect(() => {
    if (prefersReducedMotion) return;
    const delayMs = currentStageItem.kind === "video" ? 8500 : 5200;
    const timer = window.setTimeout(() => {
      setStageIndex((prev) => pickRandomIndex(SHOWCASE_MEDIA.length, prev));
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [stageIndex, currentStageItem.kind, prefersReducedMotion]);

  const toggleFaqIndex = (idx: number) => {
    setOpenFaqIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [language]);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const fadeUp = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.45, ease: "easeOut" as const },
      };

  return (
    <div className="min-h-screen bg-[#EFEAE0] dark:bg-[#191817] text-[#26211D] dark:text-[#ECE6DA] transition-colors">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#26211D]/15 dark:border-[#3A3632] bg-[#2B4C43]/96 dark:bg-[#1F2725]/96 text-[#F7F4EC] backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate("landing")}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <VidyutLogo size="sm" />
            <BrandWordmark variant="vidyut" className="text-2xl text-[#F7F4EC]" />
          </button>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-[#ECE6DA]/90">
            <a href="#home" className="hover:text-[#FFFFFF] whitespace-nowrap shrink-0 transition-colors">
              {t.nav.home}
            </a>
            <button
              type="button"
              onClick={() => openFeatureOrAuth("overview")}
              className="hover:text-[#FFFFFF] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {t.nav.platform}
            </button>
            <button
              type="button"
              onClick={() => openFeatureOrAuth("live-sessions")}
              className="hover:text-[#FFFFFF] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {t.nav.features}
            </button>
            <button
              type="button"
              onClick={() => openFeatureOrAuth("charging-map")}
              className="hover:text-[#FFFFFF] whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1 text-[#F7F4EC]"
            >
              <MapPin className="w-3.5 h-3.5 text-[#D49B2A]" />
              <span>{t.nav.chargingMap}</span>
            </button>
            <button
              type="button"
              onClick={() => openFeatureOrAuth("partners")}
              className="hover:text-[#FFFFFF] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {t.nav.partners}
            </button>
            <button
              type="button"
              onClick={() => openFeatureOrAuth("prabha-ai")}
              className="hover:text-[#FFFFFF] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {t.nav.prabhaAi}
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              onClick={() => setLanguage(language === "en" ? "hi" : "en")}
              aria-label="Toggle language"
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[#233E37] dark:bg-[#2F2C29] text-[#F7F4EC] border border-[#F7F4EC]/18 hover:bg-[#1C322C] whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{language === "en" ? "EN / हिंदी" : "हिंदी / EN"}</span>
            </button>
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl bg-[#233E37] dark:bg-[#2F2C29] text-[#F7F4EC] border border-[#F7F4EC]/18 hover:bg-[#1C322C] shrink-0 cursor-pointer"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="w-4 h-4 text-[#D9A438]" />
              ) : (
                <Moon className="w-4 h-4 text-[#F7F4EC]" />
              )}
            </button>
            {user ? (
              <VidyutButton size="sm" onClick={() => navigate("overview")}>
                {t.hero.ctaPrimary}
              </VidyutButton>
            ) : (
              <>
                <button
                  onClick={() => openAuthGate("signin", "overview")}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-[#F7F4EC] hover:bg-[#233E37] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.nav.signIn}
                </button>
                <VidyutButton size="sm" onClick={() => openAuthGate("signup", "overview")}>
                  {t.nav.getStarted}
                </VidyutButton>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-xl bg-[#233E37] dark:bg-[#2F2C29] border border-[#F7F4EC]/20 text-[#F7F4EC] cursor-pointer"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#F7F4EC]/15 bg-[#2B4C43] dark:bg-[#1F2725] px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-sm font-semibold">
              <a href="#home" onClick={() => setMobileMenuOpen(false)} className="py-2 px-2 rounded-lg hover:bg-[#233E37]">
                {t.nav.home}
              </a>
              <button
                type="button"
                onClick={() => openFeatureOrAuth("overview")}
                className="py-2 px-2 rounded-lg text-left hover:bg-[#233E37] cursor-pointer"
              >
                {t.nav.platform}
              </button>
              <button
                type="button"
                onClick={() => openFeatureOrAuth("live-sessions")}
                className="py-2 px-2 rounded-lg text-left hover:bg-[#233E37] cursor-pointer"
              >
                {t.nav.features}
              </button>
              <button
                type="button"
                onClick={() => openFeatureOrAuth("charging-map")}
                className="py-2 px-2 rounded-lg text-left hover:bg-[#233E37] cursor-pointer"
              >
                {t.nav.chargingMap}
              </button>
              <button
                type="button"
                onClick={() => openFeatureOrAuth("partners")}
                className="py-2 px-2 rounded-lg text-left hover:bg-[#233E37] cursor-pointer"
              >
                {t.nav.partners}
              </button>
              <button
                type="button"
                onClick={() => openFeatureOrAuth("prabha-ai")}
                className="py-2 px-2 rounded-lg text-left hover:bg-[#233E37] cursor-pointer"
              >
                {t.nav.prabhaAi}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F7F4EC]/15">
              <VidyutButton
                size="sm"
                variant="secondary"
                onClick={() => setLanguage(language === "en" ? "hi" : "en")}
              >
                {language === "en" ? "हिंदी" : "English"}
              </VidyutButton>
              <VidyutButton size="sm" variant="secondary" onClick={toggleTheme}>
                {resolvedTheme === "dark" ? t.common.light : t.common.dark}
              </VidyutButton>
              <VidyutButton size="sm" onClick={() => openFeatureOrAuth("overview")}>
                {user ? t.hero.ctaPrimary : t.nav.signIn}
              </VidyutButton>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <motion.div
            className="lg:col-span-6 flex flex-col justify-center space-y-5"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <p className="text-xs font-bold tracking-wide text-[#2E6D5D] dark:text-[#589E89]">
              {t.hero.badge}
            </p>
            <div className="space-y-2.5">
              <div className="flex items-center gap-3 flex-wrap">
                <VidyutLogo size="lg" />
                <BrandWordmark
                  variant="vidyut"
                  className="text-4xl sm:text-5xl text-[#26211D] dark:text-[#ECE6DA]"
                />
                <DataSourceBadge kind="DEMO" />
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.12] text-[#26211D] dark:text-[#ECE6DA]">
                {t.hero.title}
              </h1>
              <p className="text-lg font-semibold text-[#946610] dark:text-[#D9A438]">
                “{t.tagline}”
              </p>
            </div>

            <p className="text-base leading-relaxed text-[#5C5248] dark:text-[#ADA496] max-w-xl">
              {t.hero.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <VidyutButton size="lg" onClick={() => openFeatureOrAuth("overview")}>
                <span>{t.hero.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4" />
              </VidyutButton>
              <VidyutButton size="lg" variant="teal" onClick={() => openFeatureOrAuth("charging-map")}>
                <span>{t.hero.ctaMap}</span>
              </VidyutButton>
              <VidyutButton
                size="lg"
                variant="secondary"
                onClick={() => openFeatureOrAuth("prabha-ai")}
              >
                <Sparkles className="w-4 h-4 text-[#B9831D] dark:text-[#D9A438]" />
                <span>{t.hero.ctaSecondary}</span>
              </VidyutButton>
            </div>

            <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{t.hero.simNotice}</p>
          </motion.div>

          {/* Hero Video + Animated Energy Handshake */}
          <motion.div
            className="lg:col-span-6 flex flex-col gap-4"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="relative rounded-3xl overflow-hidden border border-[#26211D]/20 dark:border-[#3A3632] shadow-lg bg-[#191817] flex-1 min-h-[320px]">
              {!prefersReducedMotion ? (
                <AmbientVideo
                  src={HERO_VIDEOS[heroVideoIdx].src}
                  poster={HERO_VIDEOS[heroVideoIdx].poster}
                  alt="EV charging plaza preview"
                  className="absolute inset-0"
                  onEnded={() => setHeroVideoIdx((prev) => pickRandomIndex(HERO_VIDEOS.length, prev))}
                />
              ) : (
                <img
                  src="/src/assets/images/real_ev_station_dusk_1797361854616.jpg"
                  alt="EV charging plaza preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover min-h-[320px]"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#191817]/88 via-[#191817]/20 to-transparent pointer-events-none" />
              {/* Transparent interaction shield prevents any cursor hover/click on the video element */}
              <div
                className="absolute inset-0 z-10 pointer-events-auto cursor-default select-none"
                aria-hidden="true"
                onContextMenu={(e) => e.preventDefault()}
              />

              <div className="absolute top-3 left-3 z-20 px-3 py-1.5 rounded-xl bg-[#191817]/80 text-[#ECE6DA] border border-[#3A3632] text-[11px] font-semibold pointer-events-none">
                {t.hero.videoBadge}
              </div>

              <div className="absolute bottom-3 left-3 right-3 z-20 rounded-2xl bg-[#191817]/88 backdrop-blur-sm border border-[#3A3632] p-3.5 text-[#ECE6DA] space-y-2.5 pointer-events-none">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/src/assets/images/prabha_ai_orb_1797359174004.jpg"
                      alt="prabha companion orb"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-[#D49B2A]/70 animate-orb-glow"
                    />
                    <div>
                      <p className="text-xs font-bold text-[#ECE6DA]">{t.hero.liveFlowTitle}</p>
                      <p className="text-[11px] text-[#ADA496]">{t.hero.liveFlowCaption}</p>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="text-xs font-bold text-[#589E89]">99.6377% SLA</p>
                    <p className="text-[11px] text-[#ADA496]">1,100 h / 4 h</p>
                  </div>
                </div>

                <svg viewBox="0 0 360 22" className="w-full h-5" aria-hidden="true">
                  <line x1="8" y1="11" x2="352" y2="11" stroke="#3A3632" strokeWidth="4" strokeLinecap="round" />
                  <line
                    x1="8"
                    y1="11"
                    x2="352"
                    y2="11"
                    stroke="#D49B2A"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="animate-energy-flow"
                  />
                  <circle cx="10" cy="11" r="4" fill="#589E89" />
                  <circle cx="180" cy="11" r="4" fill="#D49B2A" />
                  <circle cx="350" cy="11" r="4" fill="#589E89" />
                </svg>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Hero Statistics Strip */}
        <motion.div {...fadeUp} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          <div onClick={() => openFeatureOrAuth("stations")} className="cursor-pointer transition-transform hover:-translate-y-0.5">
            <VidyutCard tone="cream" className="p-5 h-full">
              <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">
                {t.hero.statPoints}
              </p>
              <p className="font-display text-3xl font-bold tabular-nums mt-1">2,300</p>
              <p className="text-xs text-[#5C5248] dark:text-[#ADA496] mt-1">
                {isHi ? "VoltPoint CPO अवसंरचना" : "VoltPoint CPO infrastructure"}
              </p>
            </VidyutCard>
          </div>
          <div onClick={() => openFeatureOrAuth("partners")} className="cursor-pointer transition-transform hover:-translate-y-0.5">
            <VidyutCard tone="sage" className="p-5 h-full">
              <p className="text-xs font-semibold text-[#24574A] dark:text-[#589E89]">
                {t.hero.statPartners}
              </p>
              <p className="font-display text-3xl font-bold tabular-nums mt-1">3 eMSPs</p>
              <p className="text-xs text-[#5C5248] dark:text-[#ADA496] mt-1">
                {isHi ? "स्वतंत्र रिलीज़ चक्र" : "Independent release cadences"}
              </p>
            </VidyutCard>
          </div>
          <div onClick={() => openFeatureOrAuth("availability")} className="cursor-pointer transition-transform hover:-translate-y-0.5">
            <VidyutCard tone="ivory" className="p-5 h-full">
              <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">
                {t.hero.statSla}
              </p>
              <p className="font-display text-3xl font-bold tabular-nums mt-1">99.6%</p>
              <p className="text-xs text-[#24574A] dark:text-[#589E89] font-semibold mt-1">
                {isHi ? "गणित मान: 99.6377% (+0.038 pp)" : "Calculated: 99.6377% (+0.038 pp)"}
              </p>
            </VidyutCard>
          </div>
          <div onClick={() => openFeatureOrAuth("live-sessions")} className="cursor-pointer transition-transform hover:-translate-y-0.5">
            <VidyutCard tone="beige" className="p-5 h-full">
              <p className="text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">
                {t.hero.statThreshold}
              </p>
              <p className="font-display text-3xl font-bold tabular-nums mt-1">&gt; 0.5 A</p>
              <p className="text-xs text-[#5C5248] dark:text-[#ADA496] mt-1">
                {isHi ? "90 सेकंड कम-करंट सुरक्षा" : "90 s low-current false-start abort"}
              </p>
            </VidyutCard>
          </div>
        </motion.div>
      </section>

      {/* Unified Single-Space Randomized Video & Scene Showcase */}
      <motion.section
        id="media-gallery"
        {...fadeUp}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#26211D]/12 dark:border-[#3A3632]"
      >
        <div className="space-y-2 mb-7">
          <p className="text-xs font-bold text-[#2E6D5D] dark:text-[#589E89]">
            {t.landing.mediaKicker}
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold">{t.landing.mediaTitle}</h2>
          <p className="text-sm sm:text-base text-[#5C5248] dark:text-[#ADA496] max-w-3xl">
            {t.landing.mediaDesc}
          </p>
        </div>

        <div className="relative rounded-3xl overflow-hidden border border-[#26211D]/15 dark:border-[#3A3632] bg-[#191817] shadow-lg aspect-16/9 max-h-[520px] w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStageItem.id}
              initial={prefersReducedMotion ? false : { opacity: 0.25 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0.25 }}
              transition={{ duration: 0.55, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full"
            >
              {currentStageItem.kind === "video" && !prefersReducedMotion ? (
                <AmbientVideo
                  src={currentStageItem.src}
                  poster={
                    currentStageItem.poster ||
                    "/src/assets/images/real_ev_station_dusk_1797361854616.jpg"
                  }
                  alt={isHi ? currentStageItem.titleHi : currentStageItem.titleEn}
                  onEnded={advanceRandomStage}
                  onError={advanceRandomStage}
                />
              ) : (
                <img
                  src={
                    currentStageItem.kind === "video"
                      ? currentStageItem.poster || "/src/assets/images/real_ev_station_dusk_1797361854616.jpg"
                      : currentStageItem.src
                  }
                  alt={isHi ? currentStageItem.titleHi : currentStageItem.titleEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover pointer-events-none select-none"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#191817]/88 via-[#191817]/20 to-transparent pointer-events-none" />
              {/* Transparent interaction shield ensures zero native browser hover/play/pause controls */}
              <div
                className="absolute inset-0 z-10 pointer-events-auto cursor-default select-none"
                aria-hidden="true"
                onContextMenu={(e) => e.preventDefault()}
              />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 z-20 flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-[#F7F4EC] pointer-events-none">
                <div className="space-y-1 max-w-2xl">
                  <h3 className="font-display text-lg sm:text-2xl font-bold">
                    {isHi ? currentStageItem.titleHi : currentStageItem.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#ECE6DA]/90">
                    {isHi ? currentStageItem.captionHi : currentStageItem.captionEn}
                  </p>
                </div>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-[#191817]/75 border border-[#F7F4EC]/18 text-[#D9A438] self-start sm:self-end tabular-nums">
                  {stageIndex + 1} / {SHOWCASE_MEDIA.length}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.section>

      {/* About & Core Engineering Pillars */}
      <motion.section
        id="platform"
        {...fadeUp}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#26211D]/12 dark:border-[#3A3632]"
      >
        <div className="space-y-3 mb-8">
          <p className="text-xs font-bold text-[#2E6D5D] dark:text-[#589E89]">
            {t.landing.aboutKicker}
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold">{t.landing.aboutTitle}</h2>
          <p className="text-sm sm:text-base text-[#5C5248] dark:text-[#ADA496] max-w-3xl">
            {t.landing.aboutDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div onClick={() => openFeatureOrAuth("live-sessions")} className="cursor-pointer transition-transform hover:-translate-y-0.5">
            <VidyutCard tone="ivory" className="p-6 space-y-2.5 h-full">
              <h3 className="font-display text-xl font-bold">{t.landing.aboutCard1Title}</h3>
              <p className="text-sm text-[#5C5248] dark:text-[#ADA496] leading-relaxed">
                {t.landing.aboutCard1Desc}
              </p>
            </VidyutCard>
          </div>
          <div onClick={() => openFeatureOrAuth("contract-testing")} className="cursor-pointer transition-transform hover:-translate-y-0.5">
            <VidyutCard tone="sage" className="p-6 space-y-2.5 h-full">
              <h3 className="font-display text-xl font-bold">{t.landing.aboutCard2Title}</h3>
              <p className="text-sm text-[#5C5248] dark:text-[#ADA496] leading-relaxed">
                {t.landing.aboutCard2Desc}
              </p>
            </VidyutCard>
          </div>
          <div onClick={() => openFeatureOrAuth("availability")} className="cursor-pointer transition-transform hover:-translate-y-0.5">
            <VidyutCard tone="cream" className="p-6 space-y-2.5 h-full">
              <h3 className="font-display text-xl font-bold">{t.landing.aboutCard3Title}</h3>
              <p className="text-sm text-[#5C5248] dark:text-[#ADA496] leading-relaxed">
                {t.landing.aboutCard3Desc}
              </p>
            </VidyutCard>
          </div>
        </div>
      </motion.section>

      {/* Six-Step Open Roaming Flow */}
      <motion.section
        id="features"
        {...fadeUp}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#26211D]/12 dark:border-[#3A3632]"
      >
        <div className="space-y-3 mb-8">
          <p className="text-xs font-bold text-[#2E6D5D] dark:text-[#589E89]">
            {t.landing.howKicker}
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold">{t.landing.howTitle}</h2>
          <p className="text-sm sm:text-base text-[#5C5248] dark:text-[#ADA496] max-w-3xl">
            {t.landing.howDesc}
          </p>
        </div>

        <VidyutCard tone="ivory" className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {t.landing.steps.map((st, idx) => {
              const stepRoutes: AppRoute[] = [
                "charging-map",
                "authorisations",
                "live-sessions",
                "live-sessions",
                "alerts",
                "billing",
              ];
              return (
                <button
                  type="button"
                  key={st.num}
                  onClick={() => openFeatureOrAuth(stepRoutes[idx] ?? "overview")}
                  className="text-left rounded-xl p-4 bg-[#E6DFD0]/75 dark:bg-[#2B2825] border border-[#26211D]/12 dark:border-[#3A3632] hover:border-[#D49B2A]/70 flex flex-col justify-between space-y-2 cursor-pointer transition-colors"
                >
                  <span className="text-xs font-bold text-[#B9831D] dark:text-[#D9A438] tabular-nums">
                    {st.num}
                  </span>
                  <p className="font-display font-bold text-base">{st.title}</p>
                  <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{st.desc}</p>
                </button>
              );
            })}
          </div>
        </VidyutCard>
      </motion.section>

      {/* Live Google Maps Charging Locations Spotlight */}
      <motion.section
        id="map-preview"
        {...fadeUp}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#26211D]/12 dark:border-[#3A3632]"
      >
        <VidyutCard tone="sage" className="p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-2">
                <DataSourceBadge kind="LIVE" />
                <DataSourceBadge kind="DEMO" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                {t.landing.mapPreviewTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#5C5248] dark:text-[#ADA496]">
                {t.landing.mapPreviewDesc}
              </p>
              <VidyutButton size="lg" variant="teal" onClick={() => openFeatureOrAuth("charging-map")}>
                <MapPin className="w-4 h-4" />
                <span>{t.landing.mapPreviewBtn}</span>
              </VidyutButton>
            </div>
            <div className="lg:col-span-6">
              <img
                src="/src/assets/images/real_ev_connector_closeup_1797361853991.jpg"
                alt="CCS2 EV charging connector close-up"
                referrerPolicy="no-referrer"
                className="w-full rounded-2xl border border-[#26211D]/15 dark:border-[#3A3632] shadow-md object-cover aspect-4/3"
              />
            </div>
          </div>
        </VidyutCard>
      </motion.section>

      {/* Partner Ecosystem */}
      <motion.section
        id="partners"
        {...fadeUp}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#26211D]/12 dark:border-[#3A3632]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <img
              src="/src/assets/images/ev_urban_night_plaza_1797407621740.jpg"
              alt="Interconnected open roaming EV charging plaza"
              referrerPolicy="no-referrer"
              className="w-full rounded-3xl border border-[#26211D]/15 dark:border-[#3A3632] shadow-md object-cover aspect-16/10"
            />
          </div>
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-2xl sm:text-4xl font-bold">
              {t.landing.roamingTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#5C5248] dark:text-[#ADA496]">
              {t.landing.roamingDesc}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {partners.map((p) => (
                <div
                  key={p.id}
                  onClick={() => openFeatureOrAuth("partners")}
                  className="cursor-pointer transition-transform hover:-translate-y-0.5"
                >
                  <VidyutCard tone="ivory" className="p-4 space-y-1.5 h-full">
                    <p className="text-[11px] font-mono font-bold text-[#B9831D] dark:text-[#D9A438]">
                      {p.id}
                    </p>
                    <p className="font-display font-bold text-sm">{p.name}</p>
                    <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">
                      {t.landing.cadenceLabel}: {p.releaseCadence}
                    </p>
                    <p className="text-xs font-mono text-[#2E6D5D] dark:text-[#589E89] font-semibold">
                      {t.landing.versionLabel}: {p.apiVersion}
                    </p>
                  </VidyutCard>
                </div>
              ))}
            </div>
            <VidyutButton
              variant="secondary"
              onClick={() => openFeatureOrAuth("partners")}
            >
              <span>{t.landing.roamingCta}</span>
              <ArrowRight className="w-4 h-4" />
            </VidyutButton>
          </div>
        </div>
      </motion.section>

      {/* prabha AI Spotlight */}
      <motion.section
        id="prabha-ai"
        {...fadeUp}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#26211D]/12 dark:border-[#3A3632]"
      >
        <VidyutCard tone="cream" className="p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 flex justify-center">
              <div className="relative w-48 h-48 rounded-full p-2 bg-[#F7F4EC] dark:bg-[#191817] border border-[#D49B2A]/50 shadow-lg">
                <img
                  src="/src/assets/images/prabha_ai_orb_1797359174004.jpg"
                  alt="prabha AI energy orb"
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover animate-orb-glow"
                />
              </div>
            </div>
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center gap-2">
                <BrandWordmark variant="prabha" withAi className="text-2xl text-[#26211D] dark:text-[#ECE6DA]" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                {t.landing.prabhaSectionTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#5C5248] dark:text-[#ADA496]">
                {t.landing.prabhaSectionDesc}
              </p>
              <ul className="space-y-2 text-sm">
                {t.landing.prabhaBullets.map((item) => (
                  <li key={item} className="flex items-start gap-2 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3 pt-2">
                <VidyutButton onClick={() => openFeatureOrAuth("prabha-ai")}>
                  <Cpu className="w-4 h-4" />
                  <span>{t.landing.prabhaTryBtn}</span>
                </VidyutButton>
                <VidyutButton
                  variant="secondary"
                  onClick={() => openFeatureOrAuth("live-sessions")}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t.landing.sustainabilityCta}</span>
                </VidyutButton>
              </div>
            </div>
          </div>
        </VidyutCard>
      </motion.section>

      {/* Sustainability & Verification Impact */}
      <motion.section
        {...fadeUp}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#26211D]/12 dark:border-[#3A3632]"
      >
        <div className="rounded-3xl bg-[#2B4C43] dark:bg-[#1F2725] text-[#F7F4EC] p-8 sm:p-10 space-y-6 border border-[#26211D]/15 dark:border-[#3A3632]">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                {t.landing.sustainabilityTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#ECE6DA]/90">
                {t.landing.sustainabilityDesc}
              </p>
            </div>
            <VidyutButton size="lg" onClick={() => openFeatureOrAuth("overview")}>
              <span>{t.hero.ctaPrimary}</span>
              <ArrowRight className="w-4 h-4" />
            </VidyutButton>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {t.landing.sustainabilityStats.map((st) => (
              <div
                key={st.label}
                className="rounded-2xl bg-[#233E37]/85 dark:bg-[#242220] border border-[#F7F4EC]/14 p-4 space-y-1"
              >
                <p className="text-xs text-[#ECE6DA]/80 font-semibold">{st.label}</p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#F7F4EC]">
                  {st.value}
                </p>
                <p className="text-[11px] text-[#ECE6DA]/75">{st.note}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Interactive FAQs Section (11 clickable open/close items before footer) */}
      <motion.section
        id="faq"
        {...fadeUp}
        className="max-w-5xl mx-auto px-4 sm:px-6 py-12 border-t border-[#26211D]/12 dark:border-[#3A3632]"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-bold text-[#2E6D5D] dark:text-[#589E89]">
              {t.faq.kicker}
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold">
              {t.faq.title}
            </h2>
            <p className="text-sm sm:text-base text-[#5C5248] dark:text-[#ADA496]">
              {t.faq.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setOpenFaqIndices(t.faq.items.map((_, i) => i))}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/18 dark:border-[#3A3632] hover:bg-[#E6DFD0] dark:hover:bg-[#2F2C29] cursor-pointer"
            >
              {t.faq.expandAll}
            </button>
            <button
              type="button"
              onClick={() => setOpenFaqIndices([])}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/18 dark:border-[#3A3632] hover:bg-[#E6DFD0] dark:hover:bg-[#2F2C29] cursor-pointer"
            >
              {t.faq.collapseAll}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {t.faq.items.map((item, idx) => {
            const isOpen = openFaqIndices.includes(idx);
            const panelId = `faq-panel-${idx}`;
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? "bg-[#F7F4EC] dark:bg-[#242220] border-[#D49B2A]/60 shadow-sm"
                    : "bg-[#F7F4EC]/75 dark:bg-[#242220]/75 border-[#26211D]/12 dark:border-[#3A3632] hover:border-[#26211D]/28 dark:hover:border-[#5C5248]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleFaqIndex(idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-display font-bold text-sm sm:text-base text-[#26211D] dark:text-[#ECE6DA]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-[#2E6D5D] dark:text-[#D9A438] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 pt-1 border-t border-[#26211D]/10 dark:border-[#3A3632]/70 text-xs sm:text-sm leading-relaxed text-[#5C5248] dark:text-[#ADA496]">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* Centered Footer */}
      <footer className="border-t border-[#26211D]/12 dark:border-[#3A3632] bg-[#E6DFD0] dark:bg-[#242220]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 flex flex-col items-center text-center gap-4">
          <div className="flex items-center justify-center gap-2.5">
            <VidyutLogo size="sm" />
            <BrandWordmark
              variant="vidyut"
              className="text-2xl text-[#26211D] dark:text-[#ECE6DA]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-[#5C5248] dark:text-[#ADA496]">
            <button
              type="button"
              onClick={() => openFeatureOrAuth("overview")}
              className="hover:text-[#26211D] dark:hover:text-[#ECE6DA] cursor-pointer"
            >
              {t.nav.platform}
            </button>
            <button
              type="button"
              onClick={() => openFeatureOrAuth("live-sessions")}
              className="hover:text-[#26211D] dark:hover:text-[#ECE6DA] cursor-pointer"
            >
              {t.nav.features}
            </button>
            <a href="#faq" className="hover:text-[#26211D] dark:hover:text-[#ECE6DA]">
              FAQ
            </a>
            <button
              type="button"
              onClick={() => openFeatureOrAuth("charging-map")}
              className="hover:text-[#26211D] dark:hover:text-[#ECE6DA] cursor-pointer"
            >
              {t.nav.chargingMap}
            </button>
            <button
              type="button"
              onClick={() => openFeatureOrAuth("help")}
              className="hover:text-[#26211D] dark:hover:text-[#ECE6DA] cursor-pointer"
            >
              {t.sidebar.help}
            </button>
          </div>

          <div className="space-y-1 pt-2 border-t border-[#26211D]/10 dark:border-[#3A3632] w-full max-w-md">
            <p className="text-sm font-bold text-[#26211D] dark:text-[#D9A438]">
              {t.footer.crafted}
            </p>
            <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">
              {t.footer.copyright}
            </p>
          </div>
        </div>
      </footer>

      <AuthGateModal />
    </div>
  );
};
