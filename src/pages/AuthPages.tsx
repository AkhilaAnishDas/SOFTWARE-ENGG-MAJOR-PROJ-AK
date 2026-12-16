import React, { useState } from "react";
import { ArrowLeft, Eye, EyeOff, Globe, Info, ShieldCheck } from "lucide-react";
import { useApp } from "../context/AppContext.tsx";
import { formatRoleLabel, getCopy } from "../translations/i18n.ts";
import { getFirebaseEnvStatus, signInWithGooglePopup } from "../auth/firebaseClient.ts";
import type { UserRole } from "../types/vidyut.ts";
import { BrandWordmark } from "../components/ui/BrandWordmark.tsx";
import { VidyutLogo } from "../components/ui/VidyutLogo.tsx";
import { VidyutButton, VidyutCard, VidyutModal } from "../components/ui/VidyutPrimitives.tsx";

const ROLES: UserRole[] = [
  "Administrator",
  "Operations Manager",
  "Partner Network User",
  "Billing and Support",
  "Viewer",
];

export const AuthPages: React.FC<{ mode: "signin" | "signup" }> = ({ mode }) => {
  const { navigate, language, setLanguage, loginDemoUser, loginFirebaseUser } = useApp();
  const t = getCopy(language);
  const isHi = language === "hi";
  const fbStatus = getFirebaseEnvStatus();

  const [fullName, setFullName] = useState("Akhila Anish Das");
  const [email, setEmail] = useState("akhila.das@vidyut-demo.example");
  const [password, setPassword] = useState("VidyutDemo#2026");
  const [confirmPassword, setConfirmPassword] = useState("VidyutDemo#2026");
  const [role, setRole] = useState<UserRole>("Operations Manager");
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [showFbGuide, setShowFbGuide] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.includes("@") || email.trim().length < 5) {
      setErrorMsg(t.auth.errEmailRequired);
      return;
    }
    if (password.length < 6) {
      setErrorMsg(t.auth.errPasswordShort);
      return;
    }
    if (mode === "signup") {
      if (!fullName.trim()) {
        setErrorMsg(t.auth.fullName);
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg(t.auth.errPasswordMatch);
        return;
      }
      if (!acceptTerms) {
        setErrorMsg(t.auth.errAcceptTerms);
        return;
      }
    }

    loginDemoUser(fullName, email, role);
  };

  const handleGoogleAuth = async () => {
    setErrorMsg(null);
    if (!fbStatus.configured) {
      setShowFbGuide(true);
      return;
    }
    setLoadingGoogle(true);
    const res = await signInWithGooglePopup();
    setLoadingGoogle(false);
    if (res.ok && res.user) {
      loginFirebaseUser({
        id: res.user.uid,
        name: res.user.displayName,
        email: res.user.email,
        avatarUrl: res.user.photoURL,
        role,
        authMode: "firebase",
      });
    } else {
      setErrorMsg(res.error || (isHi ? "Google साइन-इन विफल रहा।" : "Google Sign-In failed."));
    }
  };

  return (
    <div className="min-h-screen bg-[#EFEAE0] dark:bg-[#191817] text-[#26211D] dark:text-[#ECE6DA] flex flex-col justify-center py-10 px-4">
      <div className="max-w-md w-full mx-auto space-y-5">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => navigate("landing")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#5C5248] dark:text-[#ADA496] hover:text-[#26211D] dark:hover:text-[#ECE6DA] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.auth.backToHome}</span>
          </button>

          <button
            onClick={() => setLanguage(language === "en" ? "hi" : "en")}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/20 dark:border-[#3A3632] hover:bg-[#E6DFD0] cursor-pointer flex items-center gap-1"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{language === "en" ? "EN / हिंदी" : "हिंदी / EN"}</span>
          </button>
        </div>

        <VidyutCard tone="ivory" className="p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <VidyutLogo size="md" />
            <div>
              <BrandWordmark variant="vidyut" className="text-xl" />
              <h1 className="font-display text-xl font-bold mt-0.5">
                {mode === "signin" ? t.auth.signInTitle : t.auth.createTitle}
              </h1>
              <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">
                {mode === "signin" ? t.auth.signInSub : t.auth.createSub}
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-[#C75D42]/20 border border-[#C75D42]/50 px-4 py-3 text-xs font-semibold text-[#9E3E26] dark:text-[#ECE6DA]">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-bold mb-1.5">{t.auth.fullName}</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[#E6DFD0]/45 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632] focus:outline-2 focus:outline-[#D49B2A]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold mb-1.5">{t.auth.email}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[#E6DFD0]/45 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632] focus:outline-2 focus:outline-[#D49B2A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">{t.auth.password}</label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2.5 pr-10 text-sm bg-[#E6DFD0]/45 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632] focus:outline-2 focus:outline-[#D49B2A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C5248] dark:text-[#ADA496] cursor-pointer"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <div>
                <label className="block text-xs font-bold mb-1.5">{t.auth.confirmPassword}</label>
                <input
                  type={showPw ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[#E6DFD0]/45 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632] focus:outline-2 focus:outline-[#D49B2A]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold mb-1.5">{t.auth.role}</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[#E6DFD0]/45 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632] focus:outline-2 focus:outline-[#D49B2A]"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {formatRoleLabel(r, language)}
                  </option>
                ))}
              </select>
            </div>

            {mode === "signin" ? (
              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded accent-[#2E6D5D]"
                  />
                  <span>{t.auth.rememberMe}</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="font-semibold text-[#2E6D5D] dark:text-[#589E89] hover:underline cursor-pointer"
                >
                  {t.auth.forgotPassword}
                </button>
              </div>
            ) : (
              <label className="flex items-start gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 rounded accent-[#2E6D5D]"
                />
                <span>{t.auth.terms}</span>
              </label>
            )}

            <VidyutButton type="submit" className="w-full" size="lg">
              {mode === "signin" ? t.auth.signInBtn : t.auth.createBtn}
            </VidyutButton>
          </form>

          <div className="space-y-2.5 pt-2 border-t border-[#26211D]/15 dark:border-[#3A3632]">
            <VidyutButton
              type="button"
              variant="secondary"
              size="lg"
              className="w-full"
              onClick={handleGoogleAuth}
              disabled={loadingGoogle}
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>
                {loadingGoogle
                  ? t.common.loading
                  : t.auth.googleBtn}
              </span>
            </VidyutButton>

            <VidyutButton
              type="button"
              variant="teal"
              className="w-full"
              onClick={() => loginDemoUser("Akhila Anish Das", "akhila.das@vidyut-demo.example", "Administrator")}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{t.auth.demoBtn}</span>
            </VidyutButton>

            <p className="text-[11px] text-center text-[#5C5248] dark:text-[#ADA496] flex items-center justify-center gap-1 pt-1">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>
                {fbStatus.configured
                  ? isHi
                    ? "Firebase Google साइन-इन और Firestore क्लाउड सिंक सक्रिय हैं।"
                    : "Firebase Google Sign-In & Firestore cloud sync enabled."
                  : isHi
                    ? "डेमो मोड और लाइव Google OAuth अलग-अलग रखे गए हैं।"
                    : "Demo Mode clearly separated from live Google OAuth."}
              </span>
            </p>
          </div>

          <div className="text-center text-xs pt-2">
            <button
              type="button"
              onClick={() => navigate(mode === "signin" ? "signup" : "signin")}
              className="font-bold text-[#2E6D5D] dark:text-[#589E89] hover:underline cursor-pointer"
            >
              {mode === "signin" ? t.auth.switchCreate : t.auth.switchSignIn}
            </button>
          </div>
        </VidyutCard>
      </div>

      {/* Firebase Setup Guide Modal */}
      <VidyutModal
        open={showFbGuide}
        onClose={() => setShowFbGuide(false)}
        title={isHi ? "Firebase Google प्रमाणीकरण सेटअप" : "Firebase Google Authentication Setup"}
      >
        <div className="space-y-3 text-sm">
          <p>
            {isHi
              ? "Google साइन-इन क्लाइंट एनवायरनमेंट वेरिएबल कॉन्फ़िगर होने पर Firebase Authentication का उपयोग करता है। कृपया नीचे दिए गए वेरिएबल जोड़ें या डेमो मोड में प्रवेश करें।"
              : "Google Sign-In uses Firebase Authentication when client environment variables are configured. Add those keys or continue in Academic Demo Mode."}
          </p>
          <div className="rounded-xl p-3 bg-[#E6DFD0]/45 dark:bg-[#191817] font-mono text-xs space-y-1">
            {fbStatus.missingKeys.map((k) => (
              <div key={k}>Missing: {k}</div>
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <VidyutButton variant="secondary" onClick={() => setShowFbGuide(false)}>
              {t.common.close}
            </VidyutButton>
            <VidyutButton
              onClick={() => {
                setShowFbGuide(false);
                loginDemoUser(fullName, email, role);
              }}
            >
              {t.auth.demoBtn}
            </VidyutButton>
          </div>
        </div>
      </VidyutModal>

      {/* Forgot Password Modal */}
      <VidyutModal
        open={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        title={t.auth.forgotPassword}
      >
        <p className="text-sm text-[#5C5248] dark:text-[#ADA496]">{t.auth.resetEmailNote}</p>
      </VidyutModal>
    </div>
  );
};
