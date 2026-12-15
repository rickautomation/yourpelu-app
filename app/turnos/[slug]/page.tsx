"use client";

import Image from "next/image";
import React, { useEffect, useMemo, useState, use } from "react";
import { usePublicBarbershopFeed } from "@/app/hooks/usePublicBarbershopFeed";
import { apiGet } from "@/app/lib/apiGet";
import { apiPost } from "@/app/lib/apiPost";
import { POSTHOG_EVENTS, trackEvent } from "@/app/lib/analytics";
import {
  FaCalendarAlt,
  FaClock,
  FaUserCheck,
  FaChevronRight,
  FaTimes,
  FaCheckCircle,
  FaUser,
  FaPhoneAlt,
  FaExclamationTriangle,
} from "react-icons/fa";

type CreateAppointmentPayload = {
  name: string;
  lastname: string;
  phoneNumber: string;
  date: string;
  staffId: string;
  establishmentId: string;
};

type ConfirmedBooking = {
  date: Date;
  slot: string;
  staffName: string;
  clientName: string;
};

const DAYS_MAP: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
  0: "Domingo",
};

const SLOT_DURATION_MS = 30 * 60 * 1000;

function formatDateYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getNextDaysOfWeek(dayOfWeek: number, count: number): Date[] {
  const dates: Date[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const current = new Date(today);
  while (current.getDay() !== dayOfWeek) {
    current.setDate(current.getDate() + 1);
  }

  for (let i = 0; i < count; i++) {
    const d = new Date(current);
    d.setDate(current.getDate() + i * 7);
    dates.push(d);
  }

  return dates;
}

function generateSlots(start: string, end: string): string[] {
  if (!start || !end) return [];
  const [startH, startM] = start.split(":").map(Number);
  const [endH, endM] = end.split(":").map(Number);
  if (
    Number.isNaN(startH) ||
    Number.isNaN(startM) ||
    Number.isNaN(endH) ||
    Number.isNaN(endM)
  ) {
    return [];
  }

  const slots: string[] = [];
  const cursor = new Date(2000, 0, 1, startH, startM, 0, 0);
  const limit = new Date(2000, 0, 1, endH, endM, 0, 0);

  while (cursor < limit) {
    const hh = String(cursor.getHours()).padStart(2, "0");
    const mm = String(cursor.getMinutes()).padStart(2, "0");
    slots.push(`${hh}:${mm}`);
    cursor.setMinutes(cursor.getMinutes() + 30);
  }
  return slots;
}

export default function PublicBookingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { establishment, staff, loading, error } =
    usePublicBarbershopFeed(slug);

  const [name, setName] = useState("");
  const [lastname, setLastname] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [staffId, setStaffId] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const [occupiedDates, setOccupiedDates] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<ConfirmedBooking | null>(null);

  const [openDays, setOpenDays] = useState(false);
  const [openHours, setOpenHours] = useState(false);
  const [selectedDayOfWeek, setSelectedDayOfWeek] = useState<number | null>(
    null,
  );

  // Soporta la relación nueva (establishment.schedules) y fallback legacy (profile.schedules)
  const schedules = useMemo(() => {
    const raw =
      establishment?.schedules && establishment.schedules.length > 0
        ? establishment.schedules
        : (establishment?.profile?.schedules ?? []);
    return [...raw].sort((a, b) => {
      const orderA = a.dayOfWeek === 0 ? 7 : a.dayOfWeek;
      const orderB = b.dayOfWeek === 0 ? 7 : b.dayOfWeek;
      return orderA - orderB;
    });
  }, [establishment]);

  // Cargar horarios ocupados cuando se selecciona especialista + fecha
  useEffect(() => {
    if (!slug || !staffId || !selectedDate) {
      setOccupiedDates([]);
      return;
    }

    let cancelled = false;
    const loadOccupied = async () => {
      setLoadingSlots(true);
      try {
        const ymd = formatDateYMD(selectedDate);
        const res = await apiGet<{ occupiedDates: string[] }>(
          `/public-data/establishment/${slug}/occupied-slots?staffId=${staffId}&date=${ymd}`,
        );
        if (!cancelled) {
          setOccupiedDates(res.occupiedDates || []);
        }
      } catch {
        if (!cancelled) {
          setOccupiedDates([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingSlots(false);
        }
      }
    };

    loadOccupied();
    return () => {
      cancelled = true;
    };
  }, [slug, staffId, selectedDate]);

  const availableDaySlots = useMemo(() => {
    if (!selectedDate) return [];
    const daySchedule = schedules.find(
      (s) => s.dayOfWeek === selectedDate.getDay(),
    );
    if (!daySchedule) return [];

    const uniqueSlots = Array.from(
      new Set(
        daySchedule.timeRanges.flatMap((tr) => generateSlots(tr.start, tr.end)),
      ),
    ).sort((a, b) => {
      const [ah, am] = a.split(":").map(Number);
      const [bh, bm] = b.split(":").map(Number);
      return ah * 60 + am - (bh * 60 + bm);
    });

    const nowMs = Date.now();
    const occupiedTimestamps = occupiedDates.map((iso) =>
      new Date(iso).getTime(),
    );

    return uniqueSlots.map((slot) => {
      const [h, m] = slot.split(":").map(Number);
      const slotDate = new Date(selectedDate);
      slotDate.setHours(h, m, 0, 0);
      const slotMs = slotDate.getTime();

      const isPast = slotMs <= nowMs;
      const isOccupied = occupiedTimestamps.some(
        (occMs) => Math.abs(occMs - slotMs) < SLOT_DURATION_MS,
      );

      return { slot, disabled: isPast || isOccupied, isOccupied, isPast };
    });
  }, [selectedDate, schedules, occupiedDates]);

  // Si el slot seleccionado deja de estar disponible al cambiar especialista/fecha, limpiarlo
  useEffect(() => {
    if (!selectedSlot) return;
    const current = availableDaySlots.find((s) => s.slot === selectedSlot);
    if (!current || current.disabled) {
      setSelectedSlot(null);
    }
  }, [availableDaySlots, selectedSlot]);

  const getImageSrc = (url?: string) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return `${process.env.NEXT_PUBLIC_API_URL}${url}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!establishment?.id) {
      setFormError("No se encontró el establecimiento.");
      return;
    }
    if (!staffId) {
      setFormError("Por favor selecciona un especialista.");
      return;
    }
    if (!selectedDate) {
      setFormError("Por favor selecciona una fecha.");
      return;
    }
    if (!selectedSlot) {
      setFormError("Por favor selecciona un horario disponible.");
      return;
    }

    const [h, m] = selectedSlot.split(":").map(Number);
    const finalDate = new Date(selectedDate);
    finalDate.setHours(h, m, 0, 0);

    try {
      setIsSubmitting(true);
      const body: CreateAppointmentPayload = {
        name: name.trim(),
        lastname: lastname.trim(),
        phoneNumber: phoneNumber.trim(),
        date: finalDate.toISOString(),
        staffId,
        establishmentId: establishment.id,
      };

      await apiPost("/public-data/appointments", body);

      trackEvent(POSTHOG_EVENTS.PUBLIC_BOOKING_CREATED, {
        establishment_id: establishment.id,
        establishment_slug: slug,
        staff_id: staffId,
        slot: selectedSlot,
      });

      const selectedStaff = staff.find((s) => s.id === staffId);
      setConfirmedBooking({
        date: finalDate,
        slot: selectedSlot,
        staffName: selectedStaff
          ? `${selectedStaff.name} ${selectedStaff.lastname}`
          : "Especialista",
        clientName: name.trim(),
      });
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "No se pudo completar la reserva. Intentá nuevamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setConfirmedBooking(null);
    setName("");
    setLastname("");
    setPhoneNumber("");
    setSelectedDate(null);
    setSelectedSlot(null);
    setStaffId("");
    setFormError(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-white flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !establishment) {
    return (
      <div className="min-h-screen w-full bg-white flex items-center justify-center p-6">
        <div className="max-w-sm w-full text-center space-y-3 p-6 rounded-3xl border border-slate-200 bg-slate-50">
          <FaExclamationTriangle className="w-10 h-10 text-pink-500 mx-auto" />
          <h1 className="text-lg font-bold text-slate-800">
            Local no encontrado
          </h1>
          <p className="text-sm text-slate-500">
            {error || "No pudimos encontrar la página de reservas solicitada."}
          </p>
        </div>
      </div>
    );
  }

  if (establishment.bookingEnabled === false) {
    return (
      <div className="min-h-screen w-full bg-white flex items-center justify-center p-6">
        <div className="max-w-sm w-full text-center space-y-3 p-6 rounded-3xl border border-slate-200 bg-slate-50">
          <FaCalendarAlt className="w-10 h-10 text-pink-500 mx-auto" />
          <h1 className="text-lg font-bold text-slate-800">
            {establishment.name}
          </h1>
          <p className="text-sm text-slate-600">
            Las reservas online se encuentran temporalmente deshabilitadas.
            Comunicate directamente con el local.
          </p>
        </div>
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <div className="min-h-screen w-full bg-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl border border-pink-200 bg-pink-50/40 p-6 text-center space-y-4 shadow-lg animate-fadeIn">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <FaCheckCircle className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            ¡Solicitud enviada!
          </h1>
          <p className="text-sm text-slate-600">
            Gracias <strong className="text-slate-800">{confirmedBooking.clientName}</strong>,
            tu solicitud de turno en{" "}
            <strong className="text-pink-600">{establishment.name}</strong> fue
            registrada. El local te confirmará a la brevedad.
          </p>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 text-left space-y-2 text-sm text-slate-700">
            <p className="capitalize">
              <strong className="text-slate-900">Fecha:</strong>{" "}
              {confirmedBooking.date.toLocaleDateString("es-ES", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>
            <p>
              <strong className="text-slate-900">Horario:</strong>{" "}
              {confirmedBooking.slot} hs
            </p>
            <p>
              <strong className="text-slate-900">Especialista:</strong>{" "}
              {confirmedBooking.staffName}
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="w-full py-3.5 px-4 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-2xl transition-colors text-sm"
          >
            Reservar otro turno
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-white flex flex-col items-center justify-start p-6 sm:p-8">
      <div className="w-full max-w-md my-auto">
        {/* Header con Logo y Nombre */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative w-24 h-24 mb-3">
            {establishment.profile?.logoUrl ? (
              <Image
                src={getImageSrc(establishment.profile.logoUrl)}
                alt={`${establishment.name} logo`}
                fill
                className="rounded-full object-cover shadow-md border-4 border-white"
                unoptimized
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-semibold border-4 border-slate-50 shadow-sm">
                Sin logo
              </div>
            )}
          </div>

          <h1 className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
            Reserva tu lugar en
          </h1>
          <span className="text-3xl font-bold text-pink-600 text-center tracking-tight mt-1">
            {establishment.name}
          </span>
        </div>

        {/* Error inline */}
        {formError && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-medium">
            {formError}
          </div>
        )}

        {/* Formulario principal */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. Datos personales */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-pink-500" />
              1. Tus datos
            </h2>
            <div className="space-y-3">
              <div className="relative">
                <input
                  type="text"
                  name="name"
                  placeholder="Nombre"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-100/80 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 text-sm font-medium focus:outline-none focus:bg-white focus:border-pink-500 focus:ring-4 focus:ring-pink-500/15 transition-all shadow-xs"
                  required
                />
                <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
              </div>

              <div className="relative">
                <input
                  type="text"
                  name="lastname"
                  placeholder="Apellido"
                  value={lastname}
                  onChange={(e) => setLastname(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-100/80 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 text-sm font-medium focus:outline-none focus:bg-white focus:border-pink-500 focus:ring-4 focus:ring-pink-500/15 transition-all shadow-xs"
                  required
                />
                <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
              </div>

              <div className="relative">
                <input
                  type="tel"
                  name="phoneNumber"
                  placeholder="Teléfono"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-100/80 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 text-sm font-medium focus:outline-none focus:bg-white focus:border-pink-500 focus:ring-4 focus:ring-pink-500/15 transition-all shadow-xs"
                  required
                />
                <FaPhoneAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
              </div>
            </div>
          </div>

          {/* 2. Selección de Especialista */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-pink-500" />
              2. Especialista
            </h2>
            <div className="space-y-2.5">
              {staff.map((member) => {
                const isSelected = staffId === member.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => {
                      setStaffId(member.id);
                      setSelectedSlot(null);
                    }}
                    className={`w-full flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all cursor-pointer shadow-xs text-left ${
                      isSelected
                        ? "bg-pink-50/70 border-pink-500 ring-2 ring-pink-500/20"
                        : "bg-slate-50 border-slate-200/80 hover:border-slate-300 hover:bg-slate-100/60"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      {member.userProfile?.avatarUrl ? (
                        <img
                          src={getImageSrc(member.userProfile.avatarUrl)}
                          alt={`${member.name} ${member.lastname}`}
                          className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"
                        />
                      ) : (
                        <div className="w-12 h-12 flex items-center justify-center rounded-full bg-linear-to-br from-pink-500 to-rose-600 text-white font-bold text-sm shadow-md">
                          {member.name.charAt(0)}
                          {member.lastname.charAt(0)}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {member.name} {member.lastname}
                        </p>
                        <p className="text-xs font-medium text-slate-500">
                          Especialista
                        </p>
                      </div>
                    </div>

                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                        isSelected
                          ? "bg-pink-500 text-white shadow-xs"
                          : "border-2 border-slate-300 bg-white"
                      }`}
                    >
                      {isSelected && <FaCheckCircle className="text-sm" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Fecha y Horario */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-pink-500" />
              3. Fecha y Horario
            </h2>

            {schedules.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center">
                Este establecimiento todavía no tiene horarios de atención
                configurados.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5">
                {/* Selector Día */}
                <button
                  type="button"
                  onClick={() => setOpenDays(true)}
                  className="w-full flex items-center justify-between p-2.5 bg-slate-50 hover:bg-pink-50/60 border border-slate-300 hover:border-pink-400 rounded-2xl transition-all group shadow-xs active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3 text-slate-800 group-hover:text-pink-600">
                    <div className="w-9 h-9 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center font-semibold">
                      <FaCalendarAlt className="text-sm" />
                    </div>
                    <span className="text-sm font-semibold capitalize">
                      {selectedDate
                        ? selectedDate.toLocaleDateString("es-ES", {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                          })
                        : "Seleccionar fecha"}
                    </span>
                  </div>
                  <FaChevronRight className="text-xs text-slate-400 group-hover:text-pink-500 transition-transform group-hover:translate-x-0.5" />
                </button>

                {/* Selector Hora */}
                <button
                  type="button"
                  disabled={!selectedDate || !staffId}
                  onClick={() => setOpenHours(true)}
                  className="w-full flex items-center justify-between p-2.5 bg-slate-50 hover:bg-pink-50/60 border border-slate-300 hover:border-pink-400 rounded-2xl transition-all group shadow-xs active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-3 text-slate-800 group-hover:text-pink-600">
                    <div className="w-9 h-9 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center font-semibold">
                      <FaClock className="text-sm" />
                    </div>
                    <span className="text-sm font-semibold">
                      {selectedSlot
                        ? `${selectedSlot} hs`
                        : !staffId
                          ? "Elegí un especialista primero"
                          : !selectedDate
                            ? "Elegí una fecha primero"
                            : "Seleccionar horario"}
                    </span>
                  </div>
                  <FaChevronRight className="text-xs text-slate-400 group-hover:text-pink-500 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            )}
          </div>

          {/* Botón Submit */}
          <button
            type="submit"
            disabled={isSubmitting || schedules.length === 0}
            className="w-full py-4 px-4 bg-linear-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 active:scale-[0.98] text-white font-bold rounded-2xl shadow-lg shadow-pink-500/30 transition-all text-base flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-2 cursor-pointer"
          >
            <FaUserCheck className="text-lg" />
            {isSubmitting ? "Procesando..." : "Confirmar Reserva"}
          </button>
        </form>
      </div>

      {/* Modal Selección de Días */}
      {openDays && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs z-50 p-4"
          onClick={() => {
            setOpenDays(false);
            setSelectedDayOfWeek(null);
          }}
        >
          <div
            className="bg-white rounded-3xl p-6 w-full max-w-xs shadow-2xl border border-slate-100 transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm">
                {selectedDayOfWeek === null
                  ? "Días de atención"
                  : "Selecciona la fecha"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setOpenDays(false);
                  setSelectedDayOfWeek(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors"
              >
                <FaTimes />
              </button>
            </div>

            {selectedDayOfWeek === null ? (
              <div className="grid grid-cols-2 gap-2">
                {schedules.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedDayOfWeek(s.dayOfWeek)}
                    className="py-3 px-3 bg-slate-100 hover:bg-pink-500 hover:text-white border border-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-all text-center shadow-2xs"
                  >
                    {DAYS_MAP[s.dayOfWeek] ?? "Día"}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {getNextDaysOfWeek(selectedDayOfWeek, 4).map((date, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedDate(date);
                      setSelectedSlot(null);
                      setOpenDays(false);
                      setSelectedDayOfWeek(null);
                    }}
                    className="w-full py-3 px-3.5 bg-slate-100 hover:bg-pink-500 hover:text-white border border-slate-200 font-semibold text-slate-700 rounded-xl text-xs transition-all text-left capitalize shadow-2xs"
                  >
                    {date.toLocaleDateString("es-ES", {
                      weekday: "long",
                      day: "numeric",
                      month: "short",
                    })}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSelectedDayOfWeek(null)}
                  className="w-full py-2 text-xs text-slate-500 hover:text-pink-600 mt-2 font-bold"
                >
                  ← Volver a días
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Selección de Horarios */}
      {openHours && selectedDate && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs z-50 p-4"
          onClick={() => setOpenHours(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-slate-100 transition-all max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm">
                Horarios disponibles
              </h3>
              <button
                type="button"
                onClick={() => setOpenHours(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors"
              >
                <FaTimes />
              </button>
            </div>

            <div className="overflow-y-auto pr-1">
              {loadingSlots ? (
                <div className="flex justify-center py-8">
                  <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : availableDaySlots.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  No hay horarios configurados para este día.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {availableDaySlots.map(
                    ({ slot, disabled, isOccupied }) => (
                      <button
                        key={slot}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          setSelectedSlot(slot);
                          setOpenHours(false);
                        }}
                        className={`py-2.5 px-2 border rounded-xl text-xs font-bold transition-all text-center ${
                          disabled
                            ? "bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed opacity-60"
                            : selectedSlot === slot
                              ? "bg-pink-500 border-pink-600 text-white shadow-sm"
                              : "bg-slate-100 hover:bg-pink-500 hover:text-white border-slate-200 text-slate-700 shadow-2xs"
                        }`}
                        title={isOccupied ? "Horario ocupado" : undefined}
                      >
                        {slot} hs
                      </button>
                    ),
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
