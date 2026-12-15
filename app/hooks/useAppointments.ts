"use client";

import { useCallback, useEffect, useState } from "react";
import { apiGet } from "@/app/lib/apiGet";
import { apiPatch } from "@/app/lib/apiPatch";
import { POSTHOG_EVENTS, trackEvent } from "@/app/lib/analytics";
import type { Appointment, AppointmentStatus } from "@/types/appointment";

export function getAppointmentStatus(a: Appointment): AppointmentStatus {
  if (a.accepted) return "confirmed";
  if (a.active) return "pending";
  return "rejected";
}

export function formatArgPhone(phone: string): string {
  let clean = phone.replace(/\D/g, "");
  if (clean.startsWith("0")) clean = clean.slice(1);
  if (clean.startsWith("15")) clean = clean.slice(2);
  if (clean.startsWith("549")) return clean;
  if (clean.startsWith("9")) return "549" + clean.slice(1);
  return "549" + clean;
}

export function buildAppointmentWhatsappUrl(
  appointment: Appointment,
  accepted: boolean,
): string {
  const formattedPhone = formatArgPhone(appointment.phoneNumber);
  const dateObj = new Date(appointment.date);
  const dateText = dateObj.toLocaleDateString("es-AR");
  const timeText = dateObj.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const message = accepted
    ? `Hola ${appointment.name}, tu turno en ${appointment.establishment.name} fue CONFIRMADO.\n\nFecha: ${dateText} - Hora: ${timeText} hs\n\n¡Te esperamos!`
    : `Hola ${appointment.name}, lamentamos informarte que tu turno en ${appointment.establishment.name} del ${dateText} a las ${timeText} hs no pudo ser confirmado.\n\nPor favor, comunicate con nosotros para reprogramar.`;

  return `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(message)}`;
}

export function useAppointments(establishmentId?: string) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    if (!establishmentId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await apiGet<Appointment[]>(
        `/appointments/all?establishmentId=${establishmentId}`,
      );
      setAppointments(data);
      setError(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Error al cargar los turnos";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [establishmentId]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const decideAppointment = useCallback(
    async (appointmentId: string, accepted: boolean) => {
      await apiPatch<Appointment>(`/appointments/${appointmentId}/accept`, {
        accepted,
      });
      trackEvent(POSTHOG_EVENTS.APPOINTMENT_DECIDED, {
        appointment_id: appointmentId,
        establishment_id: establishmentId,
        accepted,
        decision: accepted ? "confirmed" : "rejected",
      });
      await fetchAppointments();
    },
    [establishmentId, fetchAppointments],
  );

  return {
    appointments,
    loading,
    error,
    refetch: fetchAppointments,
    decideAppointment,
  };
}
