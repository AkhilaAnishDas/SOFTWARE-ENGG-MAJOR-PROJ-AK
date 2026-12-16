import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  FileWarning,
  GitBranch,
  Globe,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  MapPin,
  Menu,
  Moon,
  Network,
  Receipt,
  Settings,
  Sun,
  X,
  Zap,
} from "lucide-react";
import { useApp, type AppRoute } from "../context/AppContext.tsx";
import { formatRoleLabel, getCopy } from "../translations/i18n.ts";
import { BrandWordmark } from "../components/ui/BrandWordmark.tsx";
import { VidyutLogo } from "../components/ui/VidyutLogo.tsx";

interface NavItem {
  id: AppRoute;
  labelKey: keyof ReturnType<typeof getCopy>["sidebar"];
  icon: React.ReactNode;
  badgeCount?: number;
}

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    route,
    navigate,
    language,
    setLanguage,
    resolvedTheme,
    setTheme,
    user,
    logout,
  } = useApp();
  const t = getCopy(language);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const navItems: NavItem[] = [
    { id: "overview", labelKey: "overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "stations", labelKey: "stations", icon: <MapPin className="w-4 h-4" /> },
    { id: "live-sessions", labelKey: "liveSessions", icon: <Zap className="w-4 h-4" /> },
    { id: "partners", labelKey: "partners", icon: <Network className="w-4 h-4" /> },
    { id: "authorisations", labelKey: "authorisations", icon: <KeyRound className="w-4 h-4" /> },
    { id: "billing", labelKey: "billing", icon: <Receipt className="w-4 h-4" /> },
    { id: "disputes", labelKey: "disputes", icon: <FileWarning className="w-4 h-4" /> },
    { id: "analytics", labelKey: "analytics", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "charging-map", labelKey: "chargingMap", icon: <MapIcon className="w-4 h-4" /> },
    { id: "api-management", labelKey: "apiManagement", icon: <Code2 className="w-4 h-4" /> },
    { id: "contract-testing", labelKey: "contractTesting", icon: <CheckSquare className="w-4 h-4" /> },
    { id: "devops", labelKey: "devops", icon: <GitBranch className="w-4 h-4" /> },
    { id: "availability", labelKey: "availability", icon: <Activity className="w-4 h-4" /> },
    { id: "alerts", labelKey: "alerts", icon: <AlertTriangle className="w-4 h-4" /> },
    { id: "prabha-ai", labelKey: "prabhaAi", icon: <Cpu className="w-4 h-4" /> },
    { id: "settings", labelKey: "settings", icon: <Settings className="w-4 h-4" /> },
    { id: "help", labelKey: "help", icon: <BookOpen className="w-4 h-4" /> },
  ];

  const activeNav = navItems.find((n) => n.id === route);
  const currentBreadcrumb = activeNav ? t.sidebar[activeNav.labelKey] : t.sidebar.overview;

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full text-[#F7F4EC]">
      {/* Brand header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#F7F4EC]/12 shrink-0">
        <button
          onClick={() => navigate("landing")}
          className="flex items-center gap-2.5 overflow-hidden cursor-pointer"
        >
          <VidyutLogo size="sm" />
          {(!collapsed || isMobile) && (
            <div className="text-left leading-none">
              <BrandWordmark variant="vidyut" className="text-xl text-[#F7F4EC]" />
            </div>
          )}
        </button>

        {!isMobile && (
          <button
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? t.sidebar.expand : t.sidebar.collapse}
            aria-label={collapsed ? t.sidebar.expand : t.sidebar.collapse}
            className="p-1.5 rounded-lg hover:bg-[#233E37] dark:hover:bg-[#2F2C29] text-[#F7F4EC] cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
        {isMobile && (
          <button
            onClick={() => setMobileDrawerOpen(false)}
            aria-label={t.common.close}
            className="p-1.5 rounded-lg hover:bg-[#233E37] dark:hover:bg-[#2F2C29] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1" aria-label="Dashboard navigation">
        {navItems.map((item) => {
          const active = route === item.id;
          const label = t.sidebar[item.labelKey];
          return (
            <button
              key={item.id}
              onClick={() => {
                navigate(item.id);
                setMobileDrawerOpen(false);
              }}
              title={collapsed && !isMobile ? label : undefined}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? "bg-[#D49B2A] text-[#1E1A16] shadow-xs"
                  : "text-[#ECE6DA]/90 hover:bg-[#233E37] dark:hover:bg-[#2F2C29] hover:text-[#FFFFFF]"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="shrink-0">{item.icon}</span>
                {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
              </span>
              {(!collapsed || isMobile) && item.badgeCount ? (
                <span className="text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded-md bg-[#C75D42] text-[#F7F4EC]">
                  {item.badgeCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile & Sign Out */}
      <div className="p-3 border-t border-[#F7F4EC]/12 space-y-2 shrink-0">
        {(!collapsed || isMobile) && user && (
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl bg-[#233E37]/85 dark:bg-[#242220]">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-[#D49B2A]/60 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#D49B2A] text-[#1E1A16] font-bold text-xs flex items-center justify-center shrink-0">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold truncate text-[#F7F4EC]">{user.name}</p>
              <p className="text-[11px] truncate text-[#D8CFC0]">
                {formatRoleLabel(user.role, language)}
              </p>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          title={collapsed && !isMobile ? t.sidebar.signOut : undefined}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#F7F4EC] bg-[#C75D42]/35 hover:bg-[#C75D42]/55 cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>{t.sidebar.signOut}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#EFEAE0] dark:bg-[#191817] text-[#26211D] dark:text-[#ECE6DA]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-[#26211D]/15 dark:border-[#3A3632] bg-[#2B4C43] dark:bg-[#1F2725] transition-all duration-200 sticky top-0 h-screen ${
          collapsed ? "w-[74px]" : "w-[258px]"
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#191817]/65"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-[#2B4C43] dark:bg-[#1F2725] border-r border-[#26211D]/20 shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Context Header */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-[#26211D]/12 dark:border-[#3A3632] bg-[#EFEAE0]/94 dark:bg-[#191817]/94 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden p-2 rounded-xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/15 dark:border-[#3A3632] cursor-pointer"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#5C5248] dark:text-[#ADA496] hidden sm:inline">
                <BrandWordmark variant="vidyut" className="text-base" />
              </span>
              <span className="text-[#5C5248]/50 hidden sm:inline">/</span>
              <span className="font-display font-bold text-[#26211D] dark:text-[#ECE6DA] truncate">
                {currentBreadcrumb}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#E6DFD0] dark:bg-[#242220] text-[#26211D] dark:text-[#D9A438] border border-[#26211D]/12 dark:border-[#3A3632]">
              {user?.authMode === "firebase" ? t.common.liveBadge : t.common.demoBadge}
            </span>

            <button
              onClick={() => setLanguage(language === "en" ? "hi" : "en")}
              aria-label="Switch language"
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/15 dark:border-[#3A3632] hover:bg-[#E6DFD0] dark:hover:bg-[#2F2C29] cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{language === "en" ? "EN / हिंदी" : "हिंदी / EN"}</span>
            </button>

            <button
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="p-2 rounded-xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/15 dark:border-[#3A3632] hover:bg-[#E6DFD0] dark:hover:bg-[#2F2C29] cursor-pointer"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="w-4 h-4 text-[#D9A438]" />
              ) : (
                <Moon className="w-4 h-4 text-[#26211D]" />
              )}
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>

        {/* Centered Dashboard Footer */}
        <footer className="px-6 py-5 border-t border-[#26211D]/12 dark:border-[#3A3632] bg-[#E6DFD0]/55 dark:bg-[#242220]/70 text-center space-y-1">
          <p className="text-xs font-bold text-[#26211D] dark:text-[#D9A438]">
            {t.footer.crafted}
          </p>
          <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{t.footer.copyright}</p>
        </footer>
      </div>
    </div>
  );
};
