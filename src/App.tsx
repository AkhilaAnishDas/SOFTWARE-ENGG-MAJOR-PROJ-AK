/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { AppProvider, useApp } from "./context/AppContext.tsx";
import { FirebaseErrorBoundary } from "./components/ui/FirebaseErrorBoundary.tsx";
import { DashboardLayout } from "./layouts/DashboardLayout.tsx";
import { LandingPage } from "./pages/LandingPage.tsx";
import { AuthPages } from "./pages/AuthPages.tsx";
import { ChargingMapPage } from "./pages/ChargingMapPage.tsx";
import { OverviewPage } from "./pages/OverviewPage.tsx";
import { StationsPage } from "./pages/StationsPage.tsx";
import { LiveSessionsPage } from "./pages/LiveSessionsPage.tsx";
import { PartnersPage } from "./pages/PartnersPage.tsx";
import { AuthorisationsPage } from "./pages/AuthorisationsPage.tsx";
import { BillingPage } from "./pages/BillingPage.tsx";
import { DisputesPage } from "./pages/DisputesPage.tsx";
import { AnalyticsPage } from "./pages/AnalyticsPage.tsx";
import { ApiManagementPage } from "./pages/ApiManagementPage.tsx";
import { ContractTestingPage } from "./pages/ContractTestingPage.tsx";
import { DevOpsPage } from "./pages/DevOpsPage.tsx";
import { AvailabilityPage } from "./pages/AvailabilityPage.tsx";
import { AlertsPage } from "./pages/AlertsPage.tsx";
import { PrabhaAiPage } from "./pages/PrabhaAiPage.tsx";
import { SettingsPage } from "./pages/SettingsPage.tsx";
import { HelpDocsPage } from "./pages/HelpDocsPage.tsx";
import { PrabhaFloatingWidget } from "./components/ai/PrabhaFloatingWidget.tsx";

const AppRouter: React.FC = () => {
  const { route, user } = useApp();

  if (route === "landing") {
    return <LandingPage />;
  }
  if (route === "signin") {
    return <AuthPages mode="signin" />;
  }
  if (route === "signup") {
    return <AuthPages mode="signup" />;
  }
  if (!user) {
    return <AuthPages mode="signin" />;
  }

  const renderPage = () => {
    switch (route) {
      case "overview":
        return <OverviewPage />;
      case "stations":
        return <StationsPage />;
      case "charging-map":
        return <ChargingMapPage />;
      case "live-sessions":
        return <LiveSessionsPage />;
      case "partners":
        return <PartnersPage />;
      case "authorisations":
        return <AuthorisationsPage />;
      case "billing":
        return <BillingPage />;
      case "disputes":
        return <DisputesPage />;
      case "analytics":
        return <AnalyticsPage />;
      case "api-management":
        return <ApiManagementPage />;
      case "contract-testing":
        return <ContractTestingPage />;
      case "devops":
        return <DevOpsPage />;
      case "availability":
        return <AvailabilityPage />;
      case "alerts":
        return <AlertsPage />;
      case "prabha-ai":
        return <PrabhaAiPage />;
      case "settings":
        return <SettingsPage />;
      case "help":
        return <HelpDocsPage />;
      default:
        return <OverviewPage />;
    }
  };

  return (
    <DashboardLayout>
      {renderPage()}
      <PrabhaFloatingWidget />
    </DashboardLayout>
  );
};

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", handler);
    return () => window.removeEventListener("gmp-quota-exceeded", handler);
  }, []);

  return (
    <FirebaseErrorBoundary>
      <AppProvider>
        {quotaExceeded && (
          <div className="bg-[#EFE9DC] dark:bg-[#2F2C29] border-b border-[#D49B2A] text-[#26211D] dark:text-[#ECE6DA] px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-center gap-3">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{" "}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-bold"
              >
                maps developer site
              </a>{" "}
              for instructions to update your account.
            </span>
            <button
              onClick={() => setQuotaExceeded(false)}
              aria-label="Dismiss notice"
              className="p-1 rounded hover:bg-[#26211D]/10 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        <AppRouter />
      </AppProvider>
    </FirebaseErrorBoundary>
  );
}
