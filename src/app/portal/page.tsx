"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Phone, RefreshCw, X } from "lucide-react";
import { BARBERS, formatTime12h } from "@/data/shop";
import type { Appointment, AppointmentStatus } from "@/lib/appointments";

export default function BarberPortalPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedBarber, setSelectedBarber] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  async function fetchAppointments() {
    setLoading(true);
    try {
      const res = await fetch("/api/appointments");
      const data = await res.json();
      setAppointments(data.appointments ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAppointments();
  }, []);

  async function updateStatus(id: string, status: AppointmentStatus) {
    const res = await fetch("/api/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
    }
  }

  const filtered = useMemo(() => {
    return appointments.filter((a) => {
      if (selectedBarber !== "all" && a.barberId !== selectedBarber) return false;
      if (selectedStatus !== "all" && a.status !== selectedStatus) return false;
      return true;
    });
  }, [appointments, selectedBarber, selectedStatus]);

  const stats = useMemo(() => {
    const active = appointments.filter((a) => a.status !== "cancelled");
    const confirmed = appointments.filter((a) => a.status === "confirmed").length;
    const completed = appointments.filter((a) => a.status === "completed").length;
    const projectedRevenue = active.reduce((sum, a) => sum + a.price, 0);
    return { total: appointments.length, confirmed, completed, projectedRevenue };
  }, [appointments]);

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#0A0A0A]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-[#ECECEF]">
        <div className="h-[3px] w-full barber-stripe" />
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 h-16">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0A0A0A] text-[#EF233C] font-display font-bold text-sm">
              IB
            </span>
            <div className="leading-none">
              <h1 className="font-display text-sm sm:text-base font-bold text-[#0A0A0A]">
                Portal · Dueño &amp; Barberos
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#2563EB] mt-0.5">
                322 St. James Ave · Live Appointments
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchAppointments}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3.5 py-2 text-xs font-semibold text-[#0A0A0A] hover:bg-[#EAEAEF] transition cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Actualizar
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A0A0A] transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Website
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        {/* Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
          <div className="rounded-2xl bg-white p-5 border border-[#ECECEF] border-t-2 border-t-[#2563EB]">
            <p className="text-xs font-semibold text-[#2563EB]">Citas Activas</p>
            <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">{stats.confirmed}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 border border-[#ECECEF]">
            <p className="text-xs font-semibold text-[#6E6E73]">Completadas</p>
            <p className="mt-1.5 font-display text-3xl font-bold tabular-nums text-emerald-600">
              {stats.completed}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 border border-[#ECECEF]">
            <p className="text-xs font-semibold text-[#6E6E73]">Total Reservas</p>
            <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-[#0A0A0A] text-white p-5 border-t-2 border-[#DC2626]">
            <p className="text-xs font-semibold text-[#3B82F6]">Ingreso Proyectado</p>
            <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">
              ${stats.projectedRevenue}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedBarber("all")}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                selectedBarber === "all"
                  ? "bg-[#2563EB] text-white"
                  : "bg-white text-[#6E6E73] border border-[#E5E5EA]"
              }`}
            >
              Todos
            </button>
            {BARBERS.filter((b) => b.id !== "any").map((barber) => (
              <button
                type="button"
                key={barber.id}
                onClick={() => setSelectedBarber(barber.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  selectedBarber === barber.id
                    ? "bg-[#2563EB] text-white"
                    : "bg-white text-[#6E6E73] border border-[#E5E5EA] hover:text-[#0A0A0A]"
                }`}
              >
                {barber.name}
              </button>
            ))}
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-full bg-white border border-[#E5E5EA] px-4 py-2 text-xs font-semibold text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
          >
            <option value="all">Todos los estados</option>
            <option value="confirmed">Confirmadas</option>
            <option value="completed">Completadas</option>
            <option value="cancelled">Canceladas</option>
          </select>
        </div>

        {/* Appointments List */}
        <div className="space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#ECECEF] p-12 text-center text-sm text-[#6E6E73]">
              No hay citas para este filtro.
            </div>
          ) : (
            filtered.map((apt) => (
              <div
                key={apt.id}
                className="rounded-2xl bg-white border border-[#ECECEF] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-xs font-bold text-[#2563EB]">
                      {apt.code}
                    </span>
                    <span className="font-display text-lg font-bold text-[#0A0A0A]">
                      {apt.clientName}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        apt.status === "confirmed"
                          ? "bg-amber-50 text-amber-700"
                          : apt.status === "completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#6E6E73]">
                    <span className="font-semibold text-[#0A0A0A]">
                      {apt.serviceName} (${apt.price})
                    </span>
                    <span>
                      Barbero: <strong className="text-[#0A0A0A]">{apt.barberName}</strong>
                    </span>
                    <span className="tabular-nums">
                      {apt.date} · {formatTime12h(apt.time)}
                    </span>
                    <a
                      href={`tel:${apt.clientPhone}`}
                      className="inline-flex items-center gap-1 hover:text-[#0A0A0A]"
                    >
                      <Phone className="h-3 w-3" />
                      {apt.clientPhone}
                    </a>
                  </div>

                  {apt.notes && (
                    <p className="text-xs text-[#8E8E93]">Nota: {apt.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {apt.status !== "completed" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(apt.id, "completed")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0A0A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 transition cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Completar
                    </button>
                  )}
                  {apt.status !== "cancelled" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(apt.id, "cancelled")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-4 py-2 text-xs font-semibold text-[#6E6E73] hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
