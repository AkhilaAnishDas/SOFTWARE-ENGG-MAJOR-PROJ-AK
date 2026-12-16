import React, { useEffect, useState } from "react";
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { useApp } from "../../context/AppContext.tsx";
import { formatRoleLabel, getCopy } from "../../translations/i18n.ts";
import { getFirebaseEnvStatus, signInWithGooglePopup } from "../../auth/firebaseClient.ts";
import type { UserRole } from "../../types/vidyut.ts";
import { VidyutButton, VidyutModal } from "../ui/VidyutPrimitives.tsx";

const ROLES: UserRole[] = [
  "Administrator",
  "Operations Manager",
  "Partner Network User",
  "Billing and Support",
  "Viewer",
];

export const AuthGateModal: React.FC = () => {
  const { authGate, closeAuthGate, openAuthGate, language, loginDemoUser, loginFirebaseUser } =
    useApp();
  const t = getCopy(language);
  const isHi = language === "hi";
  const fbStatus = getFirebaseEnvStatus();

  const [tab, setTab] = useState<"signin" | "signup">(authGate.mode);
  const [fullName, setFullName] = useState("Akhila Anish Das");
  const [email, setEmail] = useState("akhila.das@vidyut-demo.example");
  const [password, setPassword] = useState("VidyutDemo#2026");
  const [confirmPassword, setConfirmPassword] = useState("VidyutDemo#2026");
  const [role, setRole] = useState<UserRole>("Operations Manager");
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  useEffect(() => {
    if (authGate.open) {
      setTab(authGate.mode);
      setErrorMsg(null);
    }
  }, [authGate.open, authGate.mode]);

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
    if (tab === "signup") {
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
      setErrorMsg(
        isHi
          ? "Firebase सेटअप उपलब्ध नहीं है। कृपया ईमेल या शैक्षणिक डेमो मोड से साइन इन करें।"
          : "Firebase config unavailable. Use email/password or Academic Demo Mode."
      );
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
    <VidyutModal
      open={authGate.open}
      onClose={closeAuthGate}
      title={tab === "signin" ? t.auth.signInTitle : t.auth.createTitle}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl bg-[#589E89]/18 dark:bg-[#2F2C29] border border-[#2E6D5D]/25 px-3.5 py-2.5 text-xs text-[#26211D] dark:text-[#ECE6DA]">
          <LockKeyhole className="w-4 h-4 text-[#2E6D5D] dark:text-[#D9A438] shrink-0 mt-0.5" />
          <span>
            {isHi
              ? "ऐप के अंदर लाइव मानचित्र, सिम्युलेटर, पार्टनर API और प्रभा AI का उपयोग करने के लिए कृपया साइन इन करें या नया खाता बनाएँ।"
              : "Sign in or create an account to unlock the live EV map, simulator, partner APIs, and prabha AI inside the app."}
          </span>
        </div>

        {/* Sign In / Create Account Tab Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#E6DFD0]/70 dark:bg-[#191817] border border-[#26211D]/12 dark:border-[#3A3632]">
          <button
            type="button"
            onClick={() => openAuthGate("signin", authGate.targetRoute)}
            className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              tab === "signin"
                ? "bg-[#2B4C43] text-[#F7F4EC] shadow-xs"
                : "text-[#5C5248] dark:text-[#ADA496] hover:text-[#26211D] dark:hover:text-[#ECE6DA]"
            }`}
          >
            {t.auth.signInBtn}
          </button>
          <button
            type="button"
            onClick={() => openAuthGate("signup", authGate.targetRoute)}
            className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              tab === "signup"
                ? "bg-[#2B4C43] text-[#F7F4EC] shadow-xs"
                : "text-[#5C5248] dark:text-[#ADA496] hover:text-[#26211D] dark:hover:text-[#ECE6DA]"
            }`}
          >
            {t.auth.createBtn}
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-[#C75D42]/20 border border-[#C75D42]/50 px-3.5 py-2.5 text-xs font-semibold text-[#9E3E26] dark:text-[#ECE6DA]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {tab === "signup" && (
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.fullName}</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl px-3.5 py-2 text-sm bg-[#E6DFD0]/45 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632] focus:outline-2 focus:outline-[#D49B2A]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold mb-1">{t.auth.email}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2 text-sm bg-[#E6DFD0]/45 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632] focus:outline-2 focus:outline-[#D49B2A]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">{t.auth.password}</label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl px-3.5 py-2 pr-10 text-sm bg-[#E6DFD0]/45 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632] focus:outline-2 focus:outline-[#D49B2A]"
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

          {tab === "signup" && (
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.confirmPassword}</label>
              <input
                type={showPw ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl px-3.5 py-2 text-sm bg-[#E6DFD0]/45 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632] focus:outline-2 focus:outline-[#D49B2A]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold mb-1">{t.auth.role}</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full rounded-xl px-3.5 py-2 text-sm bg-[#E6DFD0]/45 dark:bg-[#191817] border border-[#26211D]/25 dark:border-[#3A3632] focus:outline-2 focus:outline-[#D49B2A]"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {formatRoleLabel(r, language)}
                </option>
              ))}
            </select>
          </div>

          {tab === "signup" && (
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

          <VidyutButton type="submit" className="w-full" size="md">
            {tab === "signin" ? t.auth.signInBtn : t.auth.createBtn}
          </VidyutButton>
        </form>

        <div className="space-y-2 pt-2 border-t border-[#26211D]/15 dark:border-[#3A3632]">
          <VidyutButton
            type="button"
            variant="secondary"
            size="md"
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
            <span>{loadingGoogle ? t.common.loading : t.auth.googleBtn}</span>
          </VidyutButton>

          <VidyutButton
            type="button"
            variant="teal"
            size="md"
            className="w-full"
            onClick={() => loginDemoUser("Akhila Anish Das", "akhila.das@vidyut-demo.example", "Administrator")}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{t.auth.demoBtn}</span>
          </VidyutButton>
        </div>
      </div>
    </VidyutModal>
  );
};
