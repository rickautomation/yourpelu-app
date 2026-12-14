"use client";

import WorkspaceNavBar from "./components/WorkspaceNavBar";
import BottomNavWorkspace from "./components/BottomNavWorkspace";
import MenuPage from "./menu/page";
import { PwaInstallPrompt } from "../components/PwaInstallPrompt";
import { useState, useMemo } from "react";
import { AuthProvider } from "../context/AuthContext";
import { useSecureAuth } from "../hooks/useSecureAuth";
import { EstablishmentProvider } from "../context/EstablishmentContext";

function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useSecureAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const sessionId = useMemo(() => {
    return typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : String(Date.now());
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-brandBlue">
        <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <EstablishmentProvider>
      <div className="min-h-dvh flex flex-col bg-brandBlue text-white relative px-1">
        {!sidebarOpen && (
          <WorkspaceNavBar
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            userId={user?.id}
            sessionId={sessionId}
            sidebarOpen={sidebarOpen}
          />
        )}

        <div className="flex-1 relative">
          {sidebarOpen && (
            <div
              className="fixed top-14 left-64 h-[calc(100%-56px)] w-[calc(100%-16rem)] z-30"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          <MenuPage setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

          <main className="relative z-20 pb-[calc(4.5rem+env(safe-area-inset-bottom))]">
            {children}
          </main>
        </div>

        {!sidebarOpen && <PwaInstallPrompt aboveBottomNav />}

        <BottomNavWorkspace
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          setSidebarOpen={setSidebarOpen}
        />
      </div>
    </EstablishmentProvider>
  );
}

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <WorkspaceShell>{children}</WorkspaceShell>
    </AuthProvider>
  );
}
