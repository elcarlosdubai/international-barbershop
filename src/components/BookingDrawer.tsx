"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  MapPin,
  Phone,
  Sun,
  Sunrise,
  Sunset,
  X,
} from "lucide-react";
import {
  BARBERS,
  formatTime12h,
  Language,
  SERVICES,
  SHOP_INFO,
  TIME_SLOTS,
} from "@/data/shop";
import type { Appointment } from "@/lib/appointments";

type Step = 1 | 2 | 3 | 4;
type TimePeriod = "morning" | "afternoon" | "evening";

function formatPhoneUS(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

interface BookingDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  initialServiceId?: string;
  initialBarberId?: string;
  standalone?: boolean;
}

function getNext14Days(lang: Language) {
  const days: { iso: string; weekday: string; dayNum: string; month: string }[] = [];
  const locale = lang === "es" ? "es-US" : "en-US";
  const now = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const weekday =
      i === 0
        ? lang === "es"
          ? "Hoy"
          : "Today"
        : i === 1
        ? lang === "es"
          ? "Mañ"
          : "Tmrw"
        : d.toLocaleDateString(locale, { weekday: "short" });
    days.push({
      iso: `${y}-${m}-${day}`,
      weekday,
      dayNum: day,
      month: d.toLocaleDateString(locale, { month: "short" }),
    });
  }
  return days;
}

export default function BookingDrawer({
  open,
  onClose,
  lang,
  initialServiceId,
  initialBarberId,
  standalone = false,
}: BookingDrawerProps) {
  const days = useMemo(() => getNext14Days(lang), [lang]);

  const [step, setStep] = useState<Step>(1);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("morning");
  const [serviceId, setServiceId] = useState<string>(SERVICES[0].id);
  const [barberId, setBarberId] = useState<string>("any");
  const [selectedDate, setSelectedDate] = useState<string>(days[0]?.iso ?? "");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [clientName, setClientName] = useState<string>("");
  const [clientPhone, setClientPhone] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

  const [dayAppointments, setDayAppointments] = useState<Appointment[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [confirmedBooking, setConfirmedBooking] = useState<Appointment | null>(null);

  // Sync initial selection whenever drawer opens
  useEffect(() => {
    if (!open) return;
    setConfirmedBooking(null);
    setErrorMsg("");
    setSelectedTime("");

    const validService = initialServiceId && SERVICES.some((s) => s.id === initialServiceId);
    const validBarber = initialBarberId && BARBERS.some((b) => b.id === initialBarberId);

    if (validService) setServiceId(initialServiceId);
    if (validBarber) setBarberId(initialBarberId);
    else if (!standalone) setBarberId("any");

    if (validService && validBarber) setStep(3);
    else if (validService) setStep(2);
    else setStep(1);
  }, [open, initialServiceId, initialBarberId, standalone]);

  // Lock body scroll when modal drawer is open
  useEffect(() => {
    if (standalone || !open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, standalone]);

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0],
    [serviceId]
  );

  const selectedBarber = useMemo(
    () => BARBERS.find((b) => b.id === barberId) ?? BARBERS[0],
    [barberId]
  );

  useEffect(() => {
    if (!open || !selectedDate) return;
    let cancelled = false;
    setLoadingSlots(true);
    fetch(`/api/appointments?date=${encodeURIComponent(selectedDate)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setDayAppointments(data.appointments ?? []);
      })
      .catch(() => {
        if (!cancelled) setDayAppointments([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, selectedDate]);

  const unavailableSlots = useMemo(() => {
    const active = dayAppointments.filter((a) => a.status !== "cancelled");
    const realBarberCount = BARBERS.filter((b) => b.id !== "any").length;

    const blocked = new Set<string>();
    for (const slot of TIME_SLOTS) {
      if (barberId === "any") {
        const bookedCount = active.filter((a) => a.time === slot).length;
        if (bookedCount >= realBarberCount) blocked.add(slot);
      } else {
        if (active.some((a) => a.time === slot && a.barberId === barberId)) {
          blocked.add(slot);
        }
      }
    }
    return blocked;
  }, [dayAppointments, barberId]);

  useEffect(() => {
    if (selectedTime && unavailableSlots.has(selectedTime)) {
      setSelectedTime("");
    }
  }, [unavailableSlots, selectedTime]);

  const groupedSlots = useMemo(() => {
    return {
      morning: TIME_SLOTS.filter((t) => Number(t.split(":")[0]) < 12),
      afternoon: TIME_SLOTS.filter((t) => {
        const h = Number(t.split(":")[0]);
        return h >= 12 && h < 17;
      }),
      evening: TIME_SLOTS.filter((t) => Number(t.split(":")[0]) >= 17),
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!selectedTime) {
      setStep(3);
      return;
    }
    const digits = clientPhone.replace(/\D/g, "");
    if (!clientName.trim() || digits.length < 10) {
      setErrorMsg(
        lang === "es"
          ? "Ingresa tu nombre y un teléfono válido (xxx-xxx-xxxx)."
          : "Enter your name and a valid 10-digit phone (xxx-xxx-xxxx)."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          barberId,
          date: selectedDate,
          time: selectedTime,
          clientName,
          clientPhone,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Error creating appointment.");
      } else {
        setConfirmedBooking(data.appointment);
        setDayAppointments((prev) => [data.appointment, ...prev]);
      }
    } catch {
      setErrorMsg(
        lang === "es" ? "Error de conexión. Intenta de nuevo." : "Connection error. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  const panelContent = (
    <div className="flex h-full flex-col bg-white text-[#070707]">
      {/* Top Black Urban Bar */}
      <div className="h-[3px] w-full barber-stripe shrink-0" />
      <div className="bg-[#070707] text-white px-5 sm:px-6 py-4 flex items-center justify-between border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3">
          {step > 1 && !confirmedBooking && (
            <button
              type="button"
              onClick={() => setStep((step - 1) as Step)}
              className="flex h-8 w-8 items-center justify-center border border-white/20 text-white hover:border-[#DC2626] hover:text-[#EF233C] transition cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <div>
            <p className="font-display text-lg font-bold tracking-wider uppercase leading-none">
              {lang === "es" ? "RESERVAR CITA" : "BOOK APPOINTMENT"}
            </p>
            <p className="text-[11px] text-[#3B82F6] uppercase tracking-[0.2em] mt-1 font-bold">
              International Barber Shop
            </p>
          </div>
        </div>

        {!standalone && (
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center border border-white/20 text-white hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition cursor-pointer"
            aria-label="Close booking panel"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Sharp Step Progress Bar */}
      {!confirmedBooking && (
        <div className="grid grid-cols-4 border-b border-zinc-200 bg-zinc-50 shrink-0">
          {[
            { num: 1 as Step, label: lang === "es" ? "Servicio" : "Service" },
            { num: 2 as Step, label: lang === "es" ? "Barbero" : "Barber" },
            { num: 3 as Step, label: lang === "es" ? "Hora" : "Time" },
            { num: 4 as Step, label: lang === "es" ? "Listo" : "Confirm" },
          ].map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                type="button"
                key={s.num}
                disabled={s.num > step && !(s.num === 4 && selectedTime)}
                onClick={() => {
                  if (s.num <= step || (s.num === 4 && selectedTime)) setStep(s.num);
                }}
                className={`py-3 text-center text-[11px] font-bold uppercase tracking-wider border-b-2 transition cursor-pointer disabled:cursor-default ${
                  active
                    ? "border-[#DC2626] text-[#070707] bg-white"
                    : done
                    ? "border-[#2563EB] text-[#070707]"
                    : "border-transparent text-zinc-400"
                }`}
              >
                {s.num}. {s.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-6">
        {confirmedBooking ? (
          /* Sharp Black & Gold Booking Pass */
          <div className="space-y-6">
            <div className="bg-[#070707] text-white overflow-hidden">
              <div className="h-1 w-full barber-stripe" />
              <div className="p-6">
              <div className="flex items-center justify-between text-xs uppercase tracking-widest text-[#EF233C] font-bold">
                <span>{lang === "es" ? "CITA CONFIRMADA" : "BOOKING CONFIRMED"}</span>
                <Check className="h-4 w-4 text-[#3B82F6]" />
              </div>

              <p className="mt-3 font-display text-4xl font-bold tracking-wider">
                {confirmedBooking.code}
              </p>
              <p className="text-sm text-zinc-400 mt-1">{confirmedBooking.clientName}</p>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-5 text-sm">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-400">
                    {lang === "es" ? "Fecha" : "Date"}
                  </p>
                  <p className="font-bold mt-0.5">{confirmedBooking.date}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-400">
                    {lang === "es" ? "Hora" : "Time"}
                  </p>
                  <p className="font-bold text-[#3B82F6] mt-0.5">
                    {formatTime12h(confirmedBooking.time)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-400">
                    {lang === "es" ? "Barbero" : "Barber"}
                  </p>
                  <p className="font-bold mt-0.5">{confirmedBooking.barberName}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-400">Total</p>
                  <p className="font-display text-xl font-bold text-[#EF233C] mt-0.5">
                    ${confirmedBooking.price}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-zinc-400">
                <span>{confirmedBooking.serviceName}</span>
                <span>{confirmedBooking.durationMin} min</span>
              </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-600 px-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#DC2626]" />
                {SHOP_INFO.location}
              </span>
              <a href={SHOP_INFO.phoneHref} className="inline-flex items-center gap-1 font-bold text-[#070707]">
                <Phone className="h-3.5 w-3.5" />
                {SHOP_INFO.phoneDisplay}
              </a>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  setSelectedTime("");
                  setStep(1);
                }}
                className="bg-[#DC2626] py-3.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-[#070707] transition cursor-pointer"
              >
                {lang === "es" ? "Otra cita" : "Book again"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="border border-[#070707] py-3.5 text-xs font-bold uppercase tracking-widest text-[#070707] hover:bg-zinc-100 transition cursor-pointer"
              >
                {lang === "es" ? "Cerrar" : "Done"}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* STEP 1: SERVICE */}
            {step === 1 && (
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-bold uppercase tracking-wide mb-4">
                  {lang === "es" ? "Elige tu servicio" : "Select a service"}
                </h2>
                {SERVICES.map((svc) => {
                  const active = svc.id === serviceId;
                  return (
                    <button
                      type="button"
                      key={svc.id}
                      onClick={() => {
                        setServiceId(svc.id);
                        setStep(2);
                      }}
                      className={`w-full text-left p-4 border flex items-center justify-between gap-4 transition cursor-pointer ${
                        active
                          ? "border-[#070707] bg-zinc-50 border-l-4 border-l-[#DC2626]"
                          : "border-zinc-200 hover:border-[#070707]"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#070707]">{svc.name[lang]}</p>
                        <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                          {svc.description[lang]}
                        </p>
                        <p className="text-[11px] font-semibold text-zinc-500 mt-1 flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#2563EB]" /> {svc.durationMin} min
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-display text-xl font-bold text-[#DC2626]">
                          ${svc.price}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* STEP 2: BARBER WITH REAL PORTRAIT PHOTOS */}
            {step === 2 && (
              <div className="space-y-3">
                <h2 className="font-display text-2xl font-bold uppercase tracking-wide mb-4">
                  {lang === "es" ? "Elige tu barbero" : "Choose your barber"}
                </h2>
                {BARBERS.map((barber) => {
                  const active = barber.id === barberId;
                  return (
                    <button
                      type="button"
                      key={barber.id}
                      onClick={() => {
                        setBarberId(barber.id);
                        setStep(3);
                      }}
                      className={`w-full text-left p-3 border flex items-center justify-between gap-4 transition cursor-pointer ${
                        active
                          ? "border-[#070707] bg-[#070707] text-white"
                          : "border-zinc-200 hover:border-[#070707]"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        {barber.photo ? (
                          <img
                            src={barber.photo}
                            alt={barber.name}
                            className="h-14 w-14 object-cover object-top shrink-0 bg-zinc-900"
                          />
                        ) : (
                          <div
                            className={`h-14 w-14 flex items-center justify-center font-display text-lg font-bold shrink-0 ${
                              active
                                ? "bg-[#DC2626] text-white"
                                : "bg-[#070707] text-white"
                            }`}
                          >
                            ANY
                          </div>
                        )}
                        <div>
                          <p className="font-display text-lg font-bold uppercase tracking-wide leading-tight">
                            {barber.id === "any"
                              ? lang === "es"
                                ? "Primer Disponible"
                                : "First Available"
                              : barber.name}
                          </p>
                          <p
                            className={`text-xs font-semibold ${
                              active ? "text-[#3B82F6]" : "text-[#2563EB]"
                            }`}
                          >
                            {barber.role[lang]}
                          </p>
                          <p
                            className={`text-xs mt-0.5 ${
                              active ? "text-zinc-300" : "text-zinc-500"
                            }`}
                          >
                            {barber.specialty[lang]}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-[#D4AF37]" : "text-zinc-400"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* STEP 3: DATE & TIME */}
            {step === 3 && (
              <div>
                <h2 className="font-display text-2xl font-bold uppercase tracking-wide mb-4">
                  {lang === "es" ? "Día y hora" : "Date & time"}
                </h2>

                {/* Horizontal Day Strip */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-5">
                  {days.map((d) => {
                    const active = d.iso === selectedDate;
                    return (
                      <button
                        type="button"
                        key={d.iso}
                        onClick={() => setSelectedDate(d.iso)}
                        className={`min-w-[66px] py-2.5 px-2 text-center border transition shrink-0 cursor-pointer ${
                          active
                            ? "bg-[#070707] text-white border-[#070707] border-b-2 border-b-[#2563EB]"
                            : "bg-white text-[#070707] border-zinc-200 hover:border-[#2563EB]"
                        }`}
                      >
                        <span
                          className={`block text-[10px] font-bold uppercase ${
                            active ? "text-[#EF233C]" : "text-zinc-500"
                          }`}
                        >
                          {d.weekday}
                        </span>
                        <span className="block font-display text-xl font-bold leading-tight mt-0.5">
                          {d.dayNum}
                        </span>
                        <span
                          className={`block text-[10px] uppercase ${
                            active ? "text-zinc-400" : "text-zinc-400"
                          }`}
                        >
                          {d.month}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {loadingSlots && (
                  <p className="text-xs font-semibold text-[#2563EB] mb-3">
                    {lang === "es" ? "Cargando horarios..." : "Loading times..."}
                  </p>
                )}

                {/* Period Selector Tabs: Mañana / Tarde / Noche */}
                {(() => {
                  const periods = [
                    {
                      key: "morning" as TimePeriod,
                      label: lang === "es" ? "Mañana" : "Morning",
                      icon: Sunrise,
                      slots: groupedSlots.morning,
                    },
                    {
                      key: "afternoon" as TimePeriod,
                      label: lang === "es" ? "Tarde" : "Afternoon",
                      icon: Sun,
                      slots: groupedSlots.afternoon,
                    },
                    {
                      key: "evening" as TimePeriod,
                      label: lang === "es" ? "Noche" : "Evening",
                      icon: Sunset,
                      slots: groupedSlots.evening,
                    },
                  ];
                  const activePeriod =
                    periods.find((p) => p.key === timePeriod) ?? periods[0];

                  return (
                    <div>
                      <div className="grid grid-cols-3 border border-zinc-200 mb-4">
                        {periods.map((p) => {
                          const Icon = p.icon;
                          const isActive = p.key === timePeriod;
                          const freeCount = p.slots.filter(
                            (s) => !unavailableSlots.has(s)
                          ).length;
                          return (
                            <button
                              type="button"
                              key={p.key}
                              onClick={() => setTimePeriod(p.key)}
                              className={`py-3 px-2 flex flex-col items-center justify-center gap-1 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                                isActive
                                  ? "bg-[#070707] text-white border-b-2 border-[#DC2626]"
                                  : "bg-white text-zinc-500 hover:text-[#070707]"
                              }`}
                            >
                              <div className="flex items-center gap-1.5">
                                <Icon className={`h-3.5 w-3.5 ${isActive ? "text-[#EF233C]" : "text-[#2563EB]"}`} />
                                <span>{p.label}</span>
                              </div>
                              <span
                                className={`text-[10px] font-semibold ${
                                  isActive ? "text-[#3B82F6]" : "text-zinc-400"
                                }`}
                              >
                                {freeCount} {lang === "es" ? "disp." : "open"}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {activePeriod.slots.map((slot) => {
                          const taken = unavailableSlots.has(slot);
                          const active = selectedTime === slot;
                          return (
                            <button
                              type="button"
                              key={slot}
                              disabled={taken}
                              onClick={() => setSelectedTime(slot)}
                              className={`py-3 px-2 text-xs font-bold border transition tabular-nums ${
                                taken
                                  ? "bg-zinc-100 border-zinc-100 text-zinc-300 line-through cursor-not-allowed"
                                  : active
                                  ? "bg-[#DC2626] border-[#DC2626] text-white cursor-pointer"
                                  : "bg-white border-zinc-200 text-[#070707] hover:border-[#070707] cursor-pointer"
                              }`}
                            >
                              {formatTime12h(slot)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* STEP 4: CONFIRM */}
            {step === 4 && (
              <form id="drawer-booking-form" onSubmit={handleSubmit} className="space-y-5">
                <h2 className="font-display text-2xl font-bold uppercase tracking-wide">
                  {lang === "es" ? "Tus datos" : "Your details"}
                </h2>

                <div className="bg-[#070707] text-white p-4 border-l-4 border-[#DC2626] flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold text-[#3B82F6]">
                      {selectedDate} · {selectedTime ? formatTime12h(selectedTime) : ""}
                    </p>
                    <p className="font-bold text-sm mt-0.5">{selectedService.name[lang]}</p>
                    <p className="text-xs text-zinc-400">
                      {selectedBarber.id === "any"
                        ? lang === "es"
                          ? "Primer disponible"
                          : "First available"
                        : selectedBarber.name}{" "}
                      · {selectedService.durationMin} min
                    </p>
                  </div>
                  <span className="font-display text-2xl font-bold text-[#EF233C]">
                    ${selectedService.price}
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                      {lang === "es" ? "Nombre completo *" : "Full Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder={lang === "es" ? "Ej. Carlos Rodríguez" : "e.g. Alex Rivera"}
                      className="w-full border border-zinc-300 px-3.5 py-3 text-sm text-[#070707] focus:border-[#070707] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                      {lang === "es" ? "Teléfono *" : "Phone *"}
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={12}
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(formatPhoneUS(e.target.value))}
                      placeholder="413-000-0000"
                      className="w-full border border-zinc-300 px-3.5 py-3 text-sm text-[#070707] tabular-nums focus:border-[#070707] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                      {lang === "es" ? "Nota (opcional)" : "Notes (optional)"}
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        lang === "es"
                          ? "Mid skin fade, dejar volumen arriba..."
                          : "Mid skin fade, keep length on top..."
                      }
                      className="w-full border border-zinc-300 px-3.5 py-3 text-sm text-[#070707] focus:border-[#070707] focus:outline-none"
                    />
                  </div>

                  {errorMsg && (
                    <p className="border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                      {errorMsg}
                    </p>
                  )}
                </div>
              </form>
            )}
          </>
        )}
      </div>

      {/* Bottom Sticky Action Footer */}
      {!confirmedBooking && (
        <div className="border-t border-zinc-200 bg-zinc-50 px-5 sm:px-6 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="font-bold text-sm text-[#070707] truncate">
              {selectedService.name[lang]} ·{" "}
              <span className="text-[#DC2626]">${selectedService.price}</span>
            </p>
            <p className="text-xs text-zinc-500 truncate">
              {selectedBarber.id === "any"
                ? lang === "es"
                  ? "Primer disponible"
                  : "First available"
                : selectedBarber.name}
              {selectedTime ? (
                <span className="text-[#2563EB] font-semibold">
                  {" "}
                  · {formatTime12h(selectedTime)}
                </span>
              ) : (
                ""
              )}
            </p>
          </div>

          {step < 4 ? (
            <button
              type="button"
              disabled={step === 3 && !selectedTime}
              onClick={() => setStep((step + 1) as Step)}
              className="inline-flex items-center gap-2 bg-[#2563EB] px-6 py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-[#DC2626] transition disabled:opacity-30 cursor-pointer shrink-0"
            >
              {lang === "es" ? "Seguir" : "Next"}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              form="drawer-booking-form"
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-[#DC2626] px-6 py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-[#070707] transition disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Check className="h-4 w-4" />
              {submitting
                ? lang === "es"
                  ? "Enviando..."
                  : "Booking..."
                : lang === "es"
                ? "Confirmar"
                : "Confirm"}
            </button>
          )}
        </div>
      )}
    </div>
  );

  if (standalone) {
    return (
      <div className="min-h-screen bg-[#070707] flex items-center justify-center p-0 sm:p-6">
        <div className="w-full max-w-xl h-screen sm:h-[85vh] overflow-hidden shadow-2xl border border-white/10">
          {panelContent}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
      />
      {/* Slide-over Panel */}
      <div className="relative z-10 w-full max-w-lg h-full shadow-2xl border-l border-white/10">
        {panelContent}
      </div>
    </div>
  );
}
