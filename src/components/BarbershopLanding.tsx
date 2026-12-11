"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Instagram,
  MapPin,
  Menu,
  Phone,
  X,
} from "lucide-react";
import { BARBERS, Language, SERVICES, SHOP_INFO } from "@/data/shop";
import BookingDrawer from "./BookingDrawer";

type ServiceFilter = "all" | "cuts" | "beard" | "vip" | "extras";

export default function BarbershopLanding() {
  const [lang, setLang] = useState<Language>("es");
  const [activeCategory, setActiveCategory] = useState<ServiceFilter>("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Slide-over booking drawer state
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerServiceId, setDrawerServiceId] = useState<string | undefined>(undefined);
  const [drawerBarberId, setDrawerBarberId] = useState<string | undefined>(undefined);

  function openBooking(opts?: { serviceId?: string; barberId?: string }) {
    setDrawerServiceId(opts?.serviceId);
    setDrawerBarberId(opts?.barberId);
    setDrawerOpen(true);
    setMobileMenuOpen(false);
  }

  const filteredServices =
    activeCategory === "all"
      ? SERVICES
      : SERVICES.filter((s) => s.category === activeCategory);

  const categories: { id: ServiceFilter; label: { es: string; en: string } }[] = [
    { id: "all", label: { es: "Todos", en: "All" } },
    { id: "cuts", label: { es: "Cortes", en: "Cuts" } },
    { id: "beard", label: { es: "Barba", en: "Beard" } },
    { id: "vip", label: { es: "VIP", en: "VIP" } },
    { id: "extras", label: { es: "Extras", en: "Extras" } },
  ];

  return (
    <div className="min-h-screen bg-[#070707] text-white">
      {/* SHARP URBAN TOP NAV */}
      <header className="fixed inset-x-0 top-0 z-40 bg-[#070707]/90 backdrop-blur-md border-b border-white/10">
        <div className="h-[3px] w-full barber-stripe" />
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Authentic Storefront Sign Wordmark */}
          <a href="#" className="flex flex-col leading-none">
            <span className="font-script text-2xl sm:text-[26px] text-[#EF233C] leading-none">
              International
            </span>
            <span className="font-display text-[11px] font-bold italic uppercase tracking-[0.26em] text-[#3B82F6] mt-0.5">
              BARBER SHOP
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-[0.16em] text-zinc-300">
            <a href="#servicios" className="hover:text-[#EF233C] transition">
              {lang === "es" ? "Servicios" : "Services"}
            </a>
            <a href="#barberos" className="hover:text-[#3B82F6] transition">
              {lang === "es" ? "Barberos" : "Barbers"}
            </a>
            <a href="#ubicacion" className="hover:text-[#EF233C] transition">
              {lang === "es" ? "Horarios" : "Hours"}
            </a>
            <Link href="/portal" className="text-[#3B82F6] hover:text-white transition">
              Portal
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-zinc-400">
              <button
                type="button"
                onClick={() => setLang("es")}
                className={`cursor-pointer transition ${
                  lang === "es" ? "text-[#EF233C]" : "hover:text-white"
                }`}
              >
                ES
              </button>
              <span>/</span>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`cursor-pointer transition ${
                  lang === "en" ? "text-[#3B82F6]" : "hover:text-white"
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => openBooking()}
              className="bg-[#DC2626] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-white hover:text-[#070707] transition cursor-pointer"
            >
              {lang === "es" ? "Reservar Cita" : "Book Now"}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === "es" ? "en" : "es")}
              className="border border-white/20 px-2.5 py-1.5 text-[11px] font-bold text-white"
            >
              {lang === "es" ? "EN" : "ES"}
            </button>
            <button
              type="button"
              onClick={() => openBooking()}
              className="bg-[#DC2626] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white"
            >
              {lang === "es" ? "Cita" : "Book"}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 text-white"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#070707] px-5 py-6 space-y-4">
            <div className="flex flex-col space-y-3 text-sm font-bold uppercase tracking-widest">
              <a href="#servicios" onClick={() => setMobileMenuOpen(false)}>
                {lang === "es" ? "Servicios" : "Services"}
              </a>
              <a href="#barberos" onClick={() => setMobileMenuOpen(false)}>
                {lang === "es" ? "Barberos" : "Barbers"}
              </a>
              <a href="#ubicacion" onClick={() => setMobileMenuOpen(false)}>
                {lang === "es" ? "Horarios y Contacto" : "Hours & Contact"}
              </a>
              <Link
                href="/portal"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#3B82F6]"
              >
                Portal Dueño &amp; Barberos
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* FULL-BLEED IMPACT HERO WITH STOREFRONT IDENTITY */}
      <section className="relative min-h-[94vh] flex items-end pb-16 sm:pb-24 pt-28 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/hero-interior.jpg"
            alt="International Barber Shop interior"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/60 to-[#070707]/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070707]/90 via-[#070707]/35 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <a
              href={SHOP_INFO.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border-l-2 border-[#DC2626] pl-3 text-xs font-bold uppercase tracking-[0.22em] text-zinc-200 hover:text-white mb-5 transition"
            >
              <MapPin className="h-3.5 w-3.5 text-[#EF233C]" />
              <span>{SHOP_INFO.location}</span>
            </a>

            <h1 className="leading-[0.95]">
              <span className="block font-script text-6xl sm:text-8xl lg:text-[98px] text-[#EF233C] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
                International
              </span>
              <span className="block font-display text-5xl sm:text-7xl lg:text-[82px] font-bold italic uppercase tracking-[0.04em] text-[#3B82F6] mt-1">
                BARBER SHOP
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-xl font-medium text-zinc-200 max-w-xl">
              {SHOP_INFO.tagline[lang]}.{" "}
              <span className="text-zinc-400">
                {lang === "es"
                  ? "Cortes de precisión, barba a navaja y reserva online sin filas en Springfield."
                  : "Precision fades, straight-razor grooming, and zero-wait online booking in Springfield."}
              </span>
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => openBooking()}
                className="inline-flex items-center gap-3 bg-[#DC2626] px-8 py-4 text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-white hover:bg-white hover:text-[#070707] transition cursor-pointer"
              >
                {lang === "es" ? "Reservar Cita" : "Book Appointment"}
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href="#servicios"
                className="inline-flex items-center gap-2 border-2 border-[#3B82F6] bg-[#2563EB]/20 backdrop-blur-xs px-7 py-4 text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-white hover:bg-[#2563EB] transition"
              >
                {lang === "es" ? "Ver Servicios" : "Services"}
              </a>

              <a
                href={SHOP_INFO.phoneHref}
                className="inline-flex items-center gap-2 px-4 py-4 text-xs sm:text-sm font-bold tracking-wider text-zinc-200 hover:text-white transition"
              >
                <Phone className="h-4 w-4 text-[#EF233C]" />
                {SHOP_INFO.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* HIGH-CONTRAST PURE WHITE SERVICES SECTION */}
      <section id="servicios" className="bg-white text-[#070707] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b-2 border-[#070707]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#2563EB]">
                {lang === "es" ? "Menú de Servicios" : "Service List"}
              </p>
              <h2 className="mt-2 font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight text-[#070707]">
                {lang === "es" ? "SERVICIOS" : "SERVICES"}
              </h2>
            </div>

            {/* Sharp Underline Tabs */}
            <div className="flex flex-wrap gap-6">
              {categories.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`pb-2 text-xs font-bold uppercase tracking-[0.18em] border-b-2 transition cursor-pointer ${
                      active
                        ? "border-[#DC2626] text-[#070707]"
                        : "border-transparent text-zinc-400 hover:text-[#070707]"
                    }`}
                  >
                    {cat.label[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Razor-Sharp 2-Column Urban Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 border-l border-zinc-200">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="group border-r border-b border-zinc-200 p-6 sm:p-8 flex flex-col justify-between hover:bg-[#070707] hover:text-white transition duration-200"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-2xl font-bold uppercase tracking-wide">
                      {service.name[lang]}
                    </h3>
                    <span className="font-display text-2xl sm:text-3xl font-bold text-[#DC2626] group-hover:text-[#EF233C] tabular-nums shrink-0">
                      ${service.price}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-600 group-hover:text-zinc-300 leading-relaxed">
                    {service.description[lang]}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-200 group-hover:border-white/15 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 group-hover:text-zinc-400">
                    <Clock className="h-3.5 w-3.5 text-[#2563EB] group-hover:text-[#3B82F6]" />
                    {service.durationMin} min
                  </span>

                  <button
                    type="button"
                    onClick={() => openBooking({ serviceId: service.id })}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#2563EB] group-hover:text-[#EF233C] cursor-pointer"
                  >
                    {lang === "es" ? "Reservar" : "Book"}
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FULL-BLEED 2-PANEL URBAN LOOKBOOK */}
      <section className="grid grid-cols-1 md:grid-cols-2 bg-[#070707]">
        <div className="relative h-[420px] sm:h-[520px] overflow-hidden group border-b-4 border-[#DC2626]">
          <img
            src="/images/craft-fade.jpg"
            alt="Precision skin fade haircut"
            className="h-full w-full object-cover group-hover:scale-105 transition duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          <div className="absolute bottom-8 left-6 sm:left-10 right-6">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#EF233C]">
              01 · {lang === "es" ? "Precisión" : "Craft"}
            </p>
            <h3 className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase text-white">
              SKIN FADES &amp; TAPERS
            </h3>
          </div>
        </div>

        <div className="relative h-[420px] sm:h-[520px] overflow-hidden group border-t md:border-t-0 md:border-l border-white/10 border-b-4 border-b-[#2563EB]">
          <img
            src="/images/beard-ritual.jpg"
            alt="Hot towel and straight razor shave"
            className="h-full w-full object-cover group-hover:scale-105 transition duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          <div className="absolute bottom-8 left-6 sm:left-10 right-6">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#3B82F6]">
              02 · {lang === "es" ? "Experiencia VIP" : "VIP Ritual"}
            </p>
            <h3 className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase text-white">
              {lang === "es" ? "BARBA & TOALLA CALIENTE" : "BEARD & HOT TOWEL"}
            </h3>
          </div>
        </div>
      </section>

      {/* THE CREW — REAL PORTRAIT CARDS */}
      <section id="barberos" className="bg-white text-[#070707] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#DC2626]">
                {lang === "es" ? "Nuestro Equipo" : "The Crew"}
              </p>
              <h2 className="mt-2 font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight text-[#070707]">
                {lang === "es" ? "LOS BARBEROS" : "MEET THE BARBERS"}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => openBooking()}
              className="inline-flex items-center gap-2 bg-[#2563EB] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#DC2626] transition self-start sm:self-auto cursor-pointer"
            >
              {lang === "es" ? "Primer Disponible" : "First Available"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BARBERS.filter((b) => b.id !== "any").map((barber) => (
              <div
                key={barber.id}
                onClick={() => openBooking({ barberId: barber.id })}
                className="group relative aspect-[3/4] overflow-hidden bg-[#070707] cursor-pointer"
              >
                {barber.photo && (
                  <img
                    src={barber.photo}
                    alt={`${barber.name} — ${barber.role[lang]}`}
                    className="h-full w-full object-cover object-top group-hover:scale-105 transition duration-500"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

                <div className="absolute top-4 right-4 bg-[#070707]/85 backdrop-blur-xs px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white border-l-2 border-[#DC2626]">
                  {barber.experience}
                </div>

                <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#3B82F6]">
                    {barber.role[lang]}
                  </p>
                  <h3 className="font-display text-3xl font-bold uppercase tracking-wide mt-0.5">
                    {barber.name}
                  </h3>
                  <p className="text-xs text-zinc-300 mt-1">{barber.specialty[lang]}</p>

                  <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-white group-hover:text-[#EF233C] transition">
                    <span>
                      {lang === "es" ? `Reservar con ${barber.name}` : `Book ${barber.name}`}
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* WE'RE HIRING BARBERS — Authentic Barber Pole Accent */}
          <div className="mt-16 bg-[#070707] text-white overflow-hidden">
            <div className="h-1 w-full barber-stripe" />
            <div className="p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#EF233C]">
                  {lang === "es"
                    ? "SE BUSCAN BARBEROS · ÚNETE AL EQUIPO"
                    : "WE'RE HIRING BARBERS · JOIN OUR TEAM"}
                </p>
                <h3 className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide">
                  {lang === "es"
                    ? "TENEMOS SILLA DISPONIBLE PARA TI EN SPRINGFIELD"
                    : "WE HAVE A CHAIR FOR YOU IN SPRINGFIELD, MA"}
                </h3>
                <p className="mt-2 text-sm text-zinc-400 max-w-2xl">
                  {lang === "es"
                    ? "Oportunidad de trabajar en una barbería establecida en 322 St. James Ave. con excelente ambiente."
                    : "Opportunity for experienced barbers to work and grow professionally at 322 St. James Ave."}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <a
                  href={SHOP_INFO.phoneHref}
                  className="inline-flex items-center gap-2 bg-[#DC2626] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-white hover:text-[#070707] transition"
                >
                  <Phone className="h-4 w-4" />
                  {SHOP_INFO.phoneDisplay}
                </a>
                <a
                  href={SHOP_INFO.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-white/30 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white hover:border-[#3B82F6] hover:bg-[#2563EB] transition"
                >
                  <Instagram className="h-4 w-4" />
                  {SHOP_INFO.instagramHandle}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SLEEK BLACK FOOTER */}
      <footer id="ubicacion" className="bg-[#070707] text-white">
        <div className="h-[3px] w-full barber-stripe" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-white/10">
            <div>
              <p className="font-script text-3xl text-[#EF233C] leading-none">International</p>
              <p className="font-display text-xs font-bold italic uppercase tracking-[0.28em] text-[#3B82F6] mt-1">
                BARBER SHOP
              </p>
              <p className="mt-4 text-sm text-zinc-400">{SHOP_INFO.tagline[lang]}</p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.22em] text-[#3B82F6] mb-4">
                {lang === "es" ? "Horario" : "Hours"}
              </h4>
              <ul className="space-y-2 text-sm text-zinc-300">
                {SHOP_INFO.hours.map((h) => (
                  <li key={h.time} className="flex justify-between gap-4">
                    <span className="text-zinc-500">{h.day[lang]}</span>
                    <span className="font-semibold">{h.time}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.22em] text-[#EF233C] mb-4">
                {lang === "es" ? "Contacto & Dirección" : "Contact & Address"}
              </h4>
              <div className="space-y-2.5 text-sm text-zinc-300">
                <a
                  href={SHOP_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 hover:text-white transition"
                >
                  <MapPin className="h-4 w-4 text-[#EF233C] shrink-0" />
                  <span>{SHOP_INFO.location}</span>
                </a>
                <a
                  href={SHOP_INFO.phoneHref}
                  className="flex items-center gap-2 hover:text-white transition"
                >
                  <Phone className="h-4 w-4 text-[#3B82F6] shrink-0" />
                  {SHOP_INFO.phoneDisplay}
                </a>
                <a
                  href={SHOP_INFO.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 hover:text-white transition"
                >
                  <Instagram className="h-4 w-4 text-zinc-400 shrink-0" />
                  {SHOP_INFO.instagramHandle}
                </a>
              </div>

              <div className="mt-6 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => openBooking()}
                  className="bg-[#DC2626] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-white hover:text-[#070707] transition cursor-pointer"
                >
                  {lang === "es" ? "Reservar" : "Book Now"}
                </button>
                <Link
                  href="/portal"
                  className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-[#3B82F6] transition"
                >
                  Portal →
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
            <p>© {new Date().getFullYear()} International Barber Shop · 322 St. James Ave., Springfield, MA</p>
            <Link href="/portal" className="hover:text-white transition">
              {lang === "es" ? "Portal Dueño y Barberos" : "Owner & Barbers Portal"}
            </Link>
          </div>
        </div>
      </footer>

      {/* SLIDE-OVER BOOKING DRAWER */}
      <BookingDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        lang={lang}
        initialServiceId={drawerServiceId}
        initialBarberId={drawerBarberId}
      />
    </div>
  );
}
