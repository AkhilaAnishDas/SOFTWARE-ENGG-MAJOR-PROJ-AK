import React, { useState } from "react";
import { Check, Globe, Monitor, Moon, RotateCcw, Shield, Sun } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { formatRoleLabel, getCopy } from "../translations/i18n.ts";
import { getFirebaseEnvStatus } from "../auth/firebaseClient.ts";
import type { ThemePreference, UserRole } from "../types/vidyut.ts";
import { BrandWordmark } from "../components/ui/BrandWordmark.tsx";
import {
  PageSectionHeader,
  VidyutButton,
  VidyutCard,
} from "../components/ui/VidyutPrimitives.tsx";

export const SettingsPage: React.FC = () => {
  const {
    theme,
    setTheme,
    language,
    setLanguage,
    user,
    updateProfile,
    notificationPrefs,
    setNotificationPrefs,
    logout,
    resetAllDemoData,
    geminiConfigured,
  } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";
  const fbStatus = getFirebaseEnvStatus();

  const [nameInput, setNameInput] = useState(user?.name || "");
  const [roleInput, setRoleInput] = useState<UserRole>(user?.role || "Operations Manager");
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name: nameInput, role: roleInput });
    setSavedNotice(t.settings.savedToast);
    setTimeout(() => setSavedNotice(null), 2500);
  };

  return (
    <div className="space-y-6">
      <PageSectionHeader
        demoLabel={isHi ? "स्थानीय प्राथमिकताएँ सहेजी जाती हैं" : "Persisted Preferences"}
        title={t.settings.title}
        subtitle={t.settings.subtitle}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Appearance & Language */}
        <VidyutCard tone="ivory" className="p-5 space-y-5">
          <h2 className="font-display text-lg font-bold">{t.settings.appearanceTitle}</h2>

          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: "light", label: t.common.light, icon: <Sun className="w-4 h-4 shrink-0" /> },
                  { id: "dark", label: t.common.dark, icon: <Moon className="w-4 h-4 shrink-0" /> },
                  { id: "system", label: t.common.system, icon: <Monitor className="w-4 h-4 shrink-0" /> },
                ] as Array<{ id: ThemePreference; label: string; icon: React.ReactNode }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setTheme(opt.id)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                    theme === opt.id
                      ? "bg-[#D49B2A] text-[#191817] border-[#26211D]/40"
                      : "bg-[#E6DFD0]/50 dark:bg-[#191817] border-[#26211D]/20 dark:border-[#3A3632]"
                  }`}
                >
                  {opt.icon}
                  <span className="truncate">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#5C5248] dark:text-[#ADA496]">
              {t.settings.languageTitle}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setLanguage("en")}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                  language === "en"
                    ? "bg-[#2E6D5D] text-[#F7F4EC] border-[#191817]/30"
                    : "bg-[#E6DFD0]/50 dark:bg-[#191817] border-[#26211D]/20 dark:border-[#3A3632]"
                }`}
              >
                <Globe className="w-4 h-4" />
                <span>{t.common.english}</span>
              </button>
              <button
                onClick={() => setLanguage("hi")}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                  language === "hi"
                    ? "bg-[#2E6D5D] text-[#F7F4EC] border-[#191817]/30"
                    : "bg-[#E6DFD0]/50 dark:bg-[#191817] border-[#26211D]/20 dark:border-[#3A3632]"
                }`}
              >
                <Globe className="w-4 h-4" />
                <span>{t.common.hindi}</span>
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-[#26211D]/15 dark:border-[#3A3632] space-y-2">
            <p className="text-xs font-bold text-[#5C5248] dark:text-[#ADA496]">
              {t.settings.notificationsTitle}
            </p>
            {(
              [
                ["chargingAlerts", t.settings.notifLabels.chargingAlerts],
                ["meterAlerts", t.settings.notifLabels.meterAlerts],
                ["partnerApiAlerts", t.settings.notifLabels.partnerApiAlerts],
                ["billingAlerts", t.settings.notifLabels.billingAlerts],
                ["disputeUpdates", t.settings.notifLabels.disputeUpdates],
                ["incidentNotifications", t.settings.notifLabels.incidentNotifications],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between text-xs cursor-pointer py-1">
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={notificationPrefs[key]}
                  onChange={(e) =>
                    setNotificationPrefs({ ...notificationPrefs, [key]: e.target.checked })
                  }
                  className="accent-[#2E6D5D] w-4 h-4"
                />
              </label>
            ))}
          </div>
        </VidyutCard>

        {/* Profile & Security */}
        <VidyutCard tone="ivory" className="p-5 space-y-5">
          <h2 className="font-display text-lg font-bold">{t.settings.profileTitle}</h2>

          <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold mb-1">{t.auth.fullName}</label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full rounded-xl px-3 py-2 bg-[#E6DFD0]/50 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">{t.auth.email}</label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full rounded-xl px-3 py-2 bg-[#E6DFD0]/30 dark:bg-[#191817]/60 border border-[#26211D]/20 dark:border-[#3A3632] opacity-80"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">{t.auth.role}</label>
              <select
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value as UserRole)}
                className="w-full rounded-xl px-3 py-2 bg-[#E6DFD0]/50 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632]"
              >
                {[
                  "Administrator",
                  "Operations Manager",
                  "Partner Network User",
                  "Billing and Support",
                  "Viewer",
                ].map((r) => (
                  <option key={r} value={r}>
                    {formatRoleLabel(r, language)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <VidyutButton type="submit" size="sm">
                <Check className="w-3.5 h-3.5" />
                <span>{t.common.save}</span>
              </VidyutButton>
              {savedNotice && (
                <span className="text-xs font-bold text-[#24574A] dark:text-[#589E89]">
                  {savedNotice}
                </span>
              )}
            </div>
          </form>

          <div className="pt-4 border-t border-[#26211D]/15 dark:border-[#3A3632] space-y-2 text-xs">
            <p className="font-bold flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#2E6D5D] dark:text-[#589E89]" />
              <span>{isHi ? "पर्यावरण एवं एकीकरण स्थिति" : "Environment & Integration Status"}</span>
            </p>
            <p>
              Auth:{" "}
              {user?.authMode === "firebase"
                ? isHi
                  ? "Firebase Google साइन-इन (सक्रिय)"
                  : "Firebase Google Auth (Synced)"
                : isHi
                  ? "शैक्षणिक डेमो मोड"
                  : "Academic Demo Mode"}
            </p>
            <p>
              Firebase &amp; Firestore:{" "}
              {fbStatus.configured
                ? `${t.common.liveBadge} (${fbStatus.projectId})`
                : t.common.notConfiguredBadge}
            </p>
            <p>
              <BrandWordmark variant="prabha" withAi className="text-xs font-bold" />:{" "}
              {geminiConfigured ? t.prabhaPage.liveMode : t.prabhaPage.demoContextMode}
            </p>
            <p>{t.footer.academic}</p>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <VidyutButton size="sm" variant="secondary" onClick={resetAllDemoData}>
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.settings.resetDemoBtn}</span>
            </VidyutButton>
            <VidyutButton size="sm" variant="danger" onClick={logout}>
              <span>{t.sidebar.signOut}</span>
            </VidyutButton>
          </div>
        </VidyutCard>
      </div>
    </div>
  );
};
