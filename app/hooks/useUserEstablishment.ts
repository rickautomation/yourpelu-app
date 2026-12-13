"use client";
import { useEffect, useState } from "react";
import { apiGet } from "../lib/apiGet";

type WorkModelType = {
  id: string;
  name: string;
  description?: string;
};

type WorkModel = {
  id: string;
  type: WorkModelType;
  value: number;
  active: boolean;
};

export type Establishment = {
  id: string;
  name: string;
  address?: string;
  phoneNumber?: string;
  bookingEnabled: boolean;
  subdomain?: string;
  profile?: ProfileData;
  type?: EstablishmentType;
  slug: string;
  bookingLink?: string;
  workModel?: WorkModel | null;
  schedules?: Schedule[];
};

type EstablishmentImage = { id: string; imageUrl: string };

interface TimeRange {
  id: string;
  start: string;
  end: string;
}

interface Schedule {
  id: string;
  dayOfWeek: number;
  timeRanges: TimeRange[]; // 👈 agregar esta propiedad
}

type ProfileData = {
  id: string;
  lema?: string;
  description?: string;
  openingHours?: string;
  adressCoordinates?: string;
  logoUrl?: string;
  websiteUrl?: string | null;
  images?: EstablishmentImage[];
  schedules?: Schedule[];
};

type EstablishmentType = {
  id: string;
  name: string;
  description: string;
};

interface User {
  id: string;
  rol: string;
}

export function useUserEstablishment(user: User | null) {
  const [activeEstablishment, setActiveEstablishment] = useState<
    Establishment | null | undefined
  >(undefined);
  const [establishments, setEstablishments] = useState<Establishment[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [types, setTypes] = useState<EstablishmentType[]>([]);
  const [loading, setLoading] = useState(false);
  const [reloadEffect, setReloadEffect] = useState(false);

  const reload = () => setReloadEffect((prev) => !prev);

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      setLoading(true);
      try {
        if (user.rol === "admin") {
          const current = await apiGet<{ establishment: Establishment }>(
            `/current-establishments/user/${user.id}/last`,
          );
          if (current?.establishment)
            setActiveEstablishment(current.establishment);

          const all = await apiGet<Establishment[]>(
            `/establishment/user/${user.id}/all`,
          );
          setEstablishments(all);
        }

        if (user.rol === "staff" || user.rol === "client") {
          const all = await apiGet<Establishment[]>(
            `/user/establishments/${user.id}/all`,
          );
          setEstablishments(all);
          setActiveEstablishment(all.length > 0 ? all[0] : null);
        }

        const fetchedTypes =
          await apiGet<EstablishmentType[]>(`/establishment-types`);
        setTypes(fetchedTypes);
      } catch (err) {
        console.error("Error cargando barberías", err);
      } finally {
        setLoading(false);
      }
    };

    load();

    const handler = () => load();
    window.addEventListener("establishment-changed", handler);

    return () => window.removeEventListener("establishment-changed", handler);
  }, [user, reloadEffect]);

  useEffect(() => {
    if (!activeEstablishment) return;
    const loadSettings = async () => {
      try {
        const s = await apiGet<any>(
          `/establishments/${activeEstablishment.id}/settings`,
        );
        setSettings(s);
      } catch (err) {
        console.error("Error cargando settings", err);
      }
    };
    loadSettings();
  }, [activeEstablishment, reloadEffect]);

  const fetchEstablishmentById = async (id: string) => {
    try {
      const est = await apiGet<Establishment>(`/establishment/${id}`);
      setActiveEstablishment(est);
    } catch (err) {
      console.error("Error cargando establecimiento por id", err);
    }
  };

  return {
    activeEstablishment,
    establishments,
    settings,
    types,
    setActiveEstablishment,
    loading,
    reload,
    fetchEstablishmentById,
  };
}
