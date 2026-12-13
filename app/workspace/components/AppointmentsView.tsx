"use client";

import { useMemo, useState } from "react";
import { FaRegCalendarDays } from "react-icons/fa6";
import { IoMdClock } from "react-icons/io";
import {
  FaCheckCircle,
  FaHourglassHalf,
  FaTimesCircle,
  FaCalendarTimes,
  FaGlobe,
  FaExternalLinkAlt,
  FaInfoCircle,
  FaWhatsapp,
} from "react-icons/fa";
import { useAuth } from "@/app/hooks/useAuth";
import { useEstablishment } from "@/app/context/EstablishmentContext";
import {
  buildAppointmentWhatsappUrl,
  getAppointmentStatus,
  useAppointments,
} from "@/app/hooks/useAppointments";
import type {
  Appointment,
  AppointmentStatusFilter,
} from "@/types/appointment";

interface AppointmentsViewProps {
  mode: "admin" | "staff";
}

interface FeedbackState {
  text: string;
  isError?: boolean;
  whatsappUrl?: string;
}

const FILTER_TABS: { id: AppointmentStatusFilter; label: string }[] = [
  { id: "pending", label: "Pendientes" },
  { id: "confirmed", label: "Confirmados" },
  { id: "rejected", label: "Rechazados" },
  { id: "all", label: "Todos" },
];

export default function AppointmentsView({ mode }: AppointmentsViewProps) {
  const { user } = useAuth();
  const { activeEstablishment } = useEstablishment();
  const { appointments, loading, error, decideAppointment } = useAppointments(
    activeEstablishment?.id,
  );

  const [filter, setFilter] = useState<AppointmentStatusFilter>("pending");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const counts = useMemo(() => {
    const result = { all: appointments.length, pending: 0, confirmed: 0, rejected: 0 };
    for (const apt of appointments) {
      result[getAppointmentStatus(apt)] += 1;
    }
    return result;
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const list =
      filter === "all"
        ? appointments
        : appointments.filter((a) => getAppointmentStatus(a) === filter);

    // Pendientes y confirmados en orden cronológico ascendente; historial/rechazados descendente
    return [...list].sort((a, b) => {
      const diff = new Date(a.date).getTime() - new Date(b.date).getTime();
      return filter === "rejected" || filter === "all" ? -diff : diff;
    });
  }, [appointments, filter]);

  const canManageAppointment = (appointment: Appointment): boolean => {
    if (user?.rol === "admin" || user?.rol === "owner" || user?.rol === "manager") {
      return true;
    }
    return Boolean(user?.id && appointment.staff?.id === user.id);
  };

  const handleDecision = async (appointment: Appointment, accepted: boolean) => {
    setUpdatingId(appointment.id);
    setFeedback(null);
    try {
      await decideAppointment(appointment.id, accepted);
      const whatsappUrl = buildAppointmentWhatsappUrl(appointment, accepted);
      setFeedback({
        text: accepted
          ? "Turno confirmado correctamente"
          : "Turno rechazado correctamente",
        whatsappUrl,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Error al actualizar turno";
      setFeedback({ text: msg, isError: true });
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[65vh]">
        <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 py-2 max-w-4xl mx-auto">
        <div className="p-4 text-center text-rose-300 bg-rose-950/40 border border-rose-500/30 rounded-2xl">
          <p className="text-sm font-medium">Error al cargar turnos: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-2 max-w-4xl mx-auto space-y-4 animate-slideIn">
      {/* Encabezado */}
      <div className="text-center pb-1">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Gestión de <span className="text-pink-400">Turnos</span>
        </h1>
      </div>

      {/* Banner superior según rol */}
      {mode === "admin" && user?.rol === "admin" ? (
        <div className="p-4 rounded-2xl bg-luminiBrandBlue border border-pink-600/30 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3 text-left">
            <div className="p-3 bg-pink-600/15 text-pink-400 rounded-full shrink-0">
              <FaGlobe className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-white text-sm">Reservas Online</p>
              <p className="text-xs text-gray-300">
                {activeEstablishment?.bookingLink
                  ? "Tu página pública de reservas está activa para clientes."
                  : "Todavía no tenés un enlace de reservas públicas configurado."}
              </p>
            </div>
          </div>

          {activeEstablishment?.bookingLink && (
            <a
              href={activeEstablishment.bookingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-pink-600 hover:bg-pink-500 text-white text-xs sm:text-sm px-4 py-2.5 rounded-xl font-semibold transition-colors w-full sm:w-auto justify-center"
            >
              <span>Ver mi página</span>
              <FaExternalLinkAlt className="w-3 h-3" />
            </a>
          )}
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-luminiBrandBlue border border-pink-600/30 flex items-center gap-3 shadow-lg">
          <div className="p-3 bg-pink-600/15 text-pink-400 rounded-full shrink-0">
            <FaInfoCircle className="w-5 h-5" />
          </div>
          <div className="text-left text-xs sm:text-sm">
            <p className="font-semibold text-white">
              Agenda de {user?.name || "Especialista"}
            </p>
            <p className="text-gray-300">
              {activeEstablishment?.bookingLink
                ? `Las reservas online de ${activeEstablishment.name} están activas.`
                : `Mostrando tus turnos en ${activeEstablishment?.name || "el establecimiento"}.`}
            </p>
          </div>
        </div>
      )}

      {/* Feedback tras confirmar/rechazar con acceso directo a WhatsApp */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn ${
            feedback.isError
              ? "bg-rose-950/50 border-rose-500/40 text-rose-200"
              : "bg-emerald-950/40 border-emerald-500/40 text-emerald-200"
          }`}
        >
          <p className="text-sm font-semibold">{feedback.text}</p>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {feedback.whatsappUrl && (
              <a
                href={feedback.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
              >
                <FaWhatsapp className="w-4 h-4" />
                Avisar por WhatsApp
              </a>
            )}
            <button
              onClick={() => setFeedback(null)}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Filtros por estado */}
      <div className="grid grid-cols-4 gap-1.5 bg-darkBrandBlue p-1.5 rounded-2xl border border-pink-600/20">
        {FILTER_TABS.map((tab) => {
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`py-2 px-1.5 rounded-xl text-xs font-semibold transition-all flex flex-col sm:flex-row items-center justify-center gap-1 ${
                isActive
                  ? "bg-pink-600 text-white shadow-md"
                  : "text-gray-300 hover:bg-luminiBrandBlue/60"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  isActive ? "bg-white/20 text-white" : "bg-white/10 text-gray-300"
                }`}
              >
                {counts[tab.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Listado o estado vacío */}
      {filteredAppointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 px-4 text-center bg-luminiBrandBlue rounded-2xl border border-pink-600/20">
          <FaCalendarTimes className="w-12 h-12 text-gray-400 mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">
            No hay turnos en esta vista
          </h3>
          <p className="text-xs sm:text-sm text-gray-300 max-w-sm">
            {filter === "pending"
              ? "No tenés solicitudes pendientes por responder en este momento."
              : "Cuando se registren turnos en esta categoría aparecerán aquí ordenados por fecha."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredAppointments.map((a) => {
            const fecha = new Date(a.date);
            const dia = fecha.toLocaleDateString("es-AR", {
              weekday: "short",
              day: "numeric",
              month: "short",
            });
            const hora = fecha.toLocaleTimeString("es-AR", {
              hour: "2-digit",
              minute: "2-digit",
            });
            const status = getAppointmentStatus(a);
            const isUpdating = updatingId === a.id;

            return (
              <div
                key={a.id}
                className="border border-pink-600/30 rounded-2xl bg-luminiBrandBlue p-4 shadow-lg space-y-3"
              >
                {/* Fecha y hora */}
                <div className="flex items-center justify-between bg-darkBrandBlue/70 px-3 py-2.5 rounded-xl border border-white/5">
                  <div className="flex items-center gap-2 text-pink-400 font-semibold text-sm capitalize">
                    <FaRegCalendarDays className="w-4 h-4" />
                    <span>{dia}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-pink-400 font-semibold text-sm">
                    <IoMdClock className="w-5 h-5" />
                    <span>{hora} hs</span>
                  </div>
                </div>

                {/* Datos cliente y especialista */}
                <div className="text-left space-y-1 text-xs sm:text-sm">
                  <p className="text-gray-200">
                    <strong className="text-white">Cliente:</strong> {a.name}{" "}
                    {a.lastname}
                  </p>
                  <p className="text-gray-300">
                    <strong className="text-white">Teléfono:</strong>{" "}
                    {a.phoneNumber}
                  </p>
                  {mode === "admin" && a.staff && (
                    <p className="text-gray-300">
                      <strong className="text-white">Especialista:</strong>{" "}
                      {a.staff.name} {a.staff.lastname || ""}
                    </p>
                  )}
                </div>

                {/* Estado + botón WhatsApp si ya se decidió */}
                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs sm:text-sm">
                  <span className="text-gray-400 font-medium">Estado:</span>
                  <div className="flex items-center gap-2">
                    {status === "confirmed" && (
                      <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-950/40 px-3 py-1 rounded-full text-xs font-semibold border border-emerald-500/40">
                        <FaCheckCircle /> Confirmado
                      </span>
                    )}
                    {status === "pending" && (
                      <span className="flex items-center gap-1.5 text-amber-400 bg-amber-950/40 px-3 py-1 rounded-full text-xs font-semibold border border-amber-500/40">
                        <FaHourglassHalf /> Pendiente
                      </span>
                    )}
                    {status === "rejected" && (
                      <span className="flex items-center gap-1.5 text-rose-400 bg-rose-950/40 px-3 py-1 rounded-full text-xs font-semibold border border-rose-500/40">
                        <FaTimesCircle /> Rechazado
                      </span>
                    )}

                    {status !== "pending" && (
                      <a
                        href={buildAppointmentWhatsappUrl(
                          a,
                          status === "confirmed",
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Avisar por WhatsApp"
                        className="p-1.5 rounded-full bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-500/30 transition-colors"
                      >
                        <FaWhatsapp className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Acciones */}
                {canManageAppointment(a) && (
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => handleDecision(a, false)}
                      disabled={isUpdating || status === "rejected"}
                      className={`flex-1 py-2.5 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 ${
                        isUpdating || status === "rejected"
                          ? "bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700"
                          : "bg-rose-600/90 hover:bg-rose-600 text-white shadow-md"
                      }`}
                    >
                      <FaTimesCircle />
                      <span>Rechazar</span>
                    </button>
                    <button
                      onClick={() => handleDecision(a, true)}
                      disabled={isUpdating || status === "confirmed"}
                      className={`flex-1 py-2.5 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 ${
                        isUpdating || status === "confirmed"
                          ? "bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700"
                          : "bg-pink-600 hover:bg-pink-500 text-white shadow-md"
                      }`}
                    >
                      <FaCheckCircle />
                      <span>Confirmar</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
