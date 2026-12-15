"use client";
import { createContext, useContext, useEffect, ReactNode } from "react";
import { useUserEstablishment } from "@/app/hooks/useUserEstablishment";
import { useAuth } from "@/app/hooks/useAuth";
import { setEstablishmentContext } from "@/app/lib/analytics";

type EstablishmentContextType = ReturnType<typeof useUserEstablishment>;

const EstablishmentContext = createContext<EstablishmentContextType | undefined>(undefined);

export function EstablishmentProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const establishmentState = useUserEstablishment(user);
  const { activeEstablishment } = establishmentState;

  useEffect(() => {
    if (activeEstablishment) {
      setEstablishmentContext(activeEstablishment);
    }
  }, [activeEstablishment]);

  return (
    <EstablishmentContext.Provider value={establishmentState}>
      {children}
    </EstablishmentContext.Provider>
  );
}

export function useEstablishment() {
  const ctx = useContext(EstablishmentContext);
  if (!ctx) throw new Error("useEstablishment debe usarse dentro de EstablishmentProvider");
  return ctx;
}
