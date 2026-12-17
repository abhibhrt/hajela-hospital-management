"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Menu,
  X,
  ChevronDown,
  CalendarDays,
  Stethoscope,
  Sparkles,
} from "lucide-react";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [mobileGalleryOpen, setMobileGalleryOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMobileMenu = () => {
    setMobileOpen(false);
    setMobileGalleryOpen(false);
  };

  return (
    <>
      <header
        className={`
        fixed top-0 left-0 w-full z-50 transition-all duration-500
        ${
          scrolled
            ? "bg-white shadow-2xl border-b border-slate-200"
            : "bg-white/95 backdrop-blur-2xl shadow-xl"
        }
        `}
      >
        <div className="max-w-[1520px] mx-auto px-3 sm:px-5 lg:px-6">
          <div className="h-[74px] sm:h-[80px] lg:h-[84px] flex items-center justify-between gap-2 xl:gap-3">
            {/* LOGO SECTION */}
            <Link
              href="/"
              className="group flex items-center gap-2 sm:gap-2.5 shrink-0 min-w-0"
            >
              <div className="relative shrink-0">
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 blur-md opacity-60 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative w-[44px] h-[44px] sm:w-[50px] sm:h-[50px] xl:w-[56px] xl:h-[56px] rounded-full overflow-hidden border-2 border-white bg-white shadow-xl group-hover:scale-105 transition-transform duration-500 shrink-0">
                  <img
                    src="/images/Logo.avif"
                    alt="Hajela Hospital"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="leading-tight min-w-0">
                <h1 className="text-slate-900 font-black text-[14px] sm:text-[17px] lg:text-[18px] xl:text-[20px] 2xl:text-[23px] tracking-tight whitespace-nowrap truncate">
                  HAJELA HOSPITAL
                </h1>
                <div className="flex items-center gap-1 mt-0.5 whitespace-nowrap">
                  <Sparkles size={11} className="text-cyan-600 shrink-0" />
                  <p className="text-cyan-700 text-[9px] sm:text-[10px] xl:text-[11px] font-semibold">
                    Advanced Medical Care
                  </p>
                  <span className="text-slate-300 hidden 2xl:inline">•</span>
                  <p className="text-slate-500 text-[10px] xl:text-[11px] font-medium hidden 2xl:block">
                    Since 1995
                  </p>
                </div>
              </div>
            </Link>

            {/* CERTIFICATES - Visible on lg+ (Laptops & Desktops) */}
            <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 shrink-0">
              <div className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-slate-50 to-white border border-slate-200 px-2.5 py-1 shadow-md hover:shadow-lg transition-all whitespace-nowrap">
                <img
                  src="/images/nabh.png"
                  alt="NABH"
                  className="w-6 h-6 xl:w-7 xl:h-7 object-contain shrink-0"
                />
                <div className="leading-tight">
                  <p className="text-[10px] font-bold text-slate-800 whitespace-nowrap">
                    NABH Accredited
                  </p>
                  <p className="text-[8px] xl:text-[9px] text-slate-500 whitespace-nowrap">
                    Quality Healthcare
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-50 to-white border border-emerald-200 px-2.5 py-1 shadow-md hover:shadow-lg transition-all whitespace-nowrap">
                <img
                  src="/images/Green.avif"
                  alt="Green"
                  className="w-6 h-6 xl:w-7 xl:h-7 object-contain shrink-0"
                />
                <div className="leading-tight">
                  <p className="text-[10px] font-bold text-emerald-700 whitespace-nowrap">
                    Green Certified
                  </p>
                  <p className="text-[8px] xl:text-[9px] text-emerald-600 whitespace-nowrap">
                    First Green Hospital
                  </p>
                </div>
              </div>
            </div>

            {/* DESKTOP MENU */}
            <nav className="hidden xl:flex items-center gap-3.5 2xl:gap-5 text-[13px] 2xl:text-[14px] font-semibold text-slate-700 shrink-0">
              <Link
                href="/"
                className="relative group py-2 hover:text-cyan-700 transition-colors whitespace-nowrap"
              >
                Home
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 group-hover:w-full transition-all duration-300 rounded-full"></span>
              </Link>
              <Link
                href="/about"
                className="relative group py-2 hover:text-cyan-700 transition-colors whitespace-nowrap"
              >
                About
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 group-hover:w-full transition-all duration-300 rounded-full"></span>
              </Link>
              <Link
                href="/departments"
                className="relative group py-2 hover:text-cyan-700 transition-colors whitespace-nowrap"
              >
                Departments
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 group-hover:w-full transition-all duration-300 rounded-full"></span>
              </Link>
              <Link
                href="/doctors"
                className="relative group py-2 hover:text-cyan-700 transition-colors whitespace-nowrap"
              >
                Doctors
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 group-hover:w-full transition-all duration-300 rounded-full"></span>
              </Link>
              <Link
                href="/services"
                className="relative group py-2 hover:text-cyan-700 transition-colors whitespace-nowrap"
              >
                Services
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 group-hover:w-full transition-all duration-300 rounded-full"></span>
              </Link>
              <Link
                href="/awards"
                className="relative group py-2 hover:text-cyan-700 transition-colors whitespace-nowrap"
              >
                Awards
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 group-hover:w-full transition-all duration-300 rounded-full"></span>
              </Link>

              {/* Gallery Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setGalleryOpen(true)}
                onMouseLeave={() => setGalleryOpen(false)}
              >
                <button
                  onClick={() => setGalleryOpen(!galleryOpen)}
                  className="flex items-center gap-1 py-2 hover:text-cyan-700 transition-colors whitespace-nowrap"
                >
                  Gallery
                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-300 shrink-0 ${
                      galleryOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  className={`
                    absolute top-full left-0 pt-2 w-52
                    transition-all duration-300 origin-top
                    ${
                      galleryOpen
                        ? "opacity-100 visible translate-y-0"
                        : "opacity-0 invisible -translate-y-2 pointer-events-none"
                    }
                  `}
                >
                  <div className="rounded-xl overflow-hidden bg-white border border-slate-200 shadow-xl">
                    <Link
                      href="/gallery/event"
                      className="block px-4 py-2.5 hover:bg-cyan-50 hover:text-cyan-700 transition-colors border-b border-slate-100"
                    >
                      Event Images
                    </Link>
                    <Link
                      href="/gallery/videos"
                      className="block px-4 py-2.5 hover:bg-cyan-50 hover:text-cyan-700 transition-colors border-b border-slate-100"
                    >
                      Video Gallery
                    </Link>
                    <Link
                      href="/gallery/news-events"
                      className="block px-4 py-2.5 hover:bg-cyan-50 hover:text-cyan-700 transition-colors"
                    >
                      News
                    </Link>
                  </div>
                </div>
              </div>

              <Link
                href="/contact"
                className="relative group py-2 hover:text-cyan-700 transition-colors whitespace-nowrap"
              >
                Contact
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 group-hover:w-full transition-all duration-300 rounded-full"></span>
              </Link>
            </nav>

            {/* APPOINTMENT BUTTON + MOBILE TRIGGER */}
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                href="/appointment"
                className="
                  hidden xl:flex items-center gap-1.5 whitespace-nowrap
                  bg-gradient-to-r from-cyan-600 to-blue-700
                  text-white font-semibold text-[13px]
                  px-4 py-2.5 rounded-xl
                  shadow-lg shadow-cyan-500/25
                  hover:scale-105 hover:shadow-xl hover:shadow-cyan-500/40
                  transition-all duration-300 shrink-0
                "
              >
                <CalendarDays size={16} className="shrink-0" />
                Appointment
              </Link>

              {/* Mobile / Tablet Menu Button */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle menu"
                className="xl:hidden w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-all duration-300 shadow-md shrink-0"
              >
                {mobileOpen ? (
                  <X size={24} className="text-slate-700" />
                ) : (
                  <Menu size={24} className="text-slate-700" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ============================================== */}
      {/* MOBILE / TABLET MENU - SOLID WHITE BACKGROUND  */}
      {/* ============================================== */}
      <div
        className={`
          fixed top-0 right-0 h-full w-[88%] max-w-[380px] z-50
          transition-transform duration-500 ease-out shadow-2xl
          ${mobileOpen ? "translate-x-0" : "translate-x-full"}
        `}
        style={{
          backgroundColor: "#ffffff",
          overflowY: "auto",
        }}
      >
        {/* Mobile Header - Logo, Name, and Close X horizontally aligned */}
        <div
          style={{ background: "linear-gradient(135deg, #0f766e, #1e40af)" }}
          className="px-5 py-6 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-white/50 bg-white shadow-lg shrink-0">
              <img
                src="/images/Logo.avif"
                alt="Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white truncate">
                Hajela Hospital
              </h2>
              <p className="text-cyan-200 text-xs mt-0.5 truncate">
                Advanced Medical Care
              </p>
            </div>
          </div>

          <button
            onClick={closeMobileMenu}
            aria-label="Close menu"
            className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-all shrink-0"
          >
            <X size={20} className="text-white" />
          </button>
        </div>

        {/* Mobile Links */}
        <div
          style={{ backgroundColor: "#ffffff" }}
          className="flex flex-col px-5 py-4 text-slate-700 text-base font-medium"
        >
          <Link
            href="/"
            onClick={closeMobileMenu}
            className="py-3 border-b border-slate-100 flex items-center gap-3 hover:text-cyan-700 transition-colors"
          >
            <Stethoscope size={18} className="text-cyan-600 shrink-0" /> Home
          </Link>
          <Link
            href="/about"
            onClick={closeMobileMenu}
            className="py-3 border-b border-slate-100 flex items-center gap-3 hover:text-cyan-700 transition-colors"
          >
            <Stethoscope size={18} className="text-cyan-600 shrink-0" /> About
          </Link>
          <Link
            href="/departments"
            onClick={closeMobileMenu}
            className="py-3 border-b border-slate-100 flex items-center gap-3 hover:text-cyan-700 transition-colors"
          >
            <Stethoscope size={18} className="text-cyan-600 shrink-0" />{" "}
            Departments
          </Link>
          <Link
            href="/doctors"
            onClick={closeMobileMenu}
            className="py-3 border-b border-slate-100 flex items-center gap-3 hover:text-cyan-700 transition-colors"
          >
            <Stethoscope size={18} className="text-cyan-600 shrink-0" /> Doctors
          </Link>
          <Link
            href="/services"
            onClick={closeMobileMenu}
            className="py-3 border-b border-slate-100 flex items-center gap-3 hover:text-cyan-700 transition-colors"
          >
            <Stethoscope size={18} className="text-cyan-600 shrink-0" />{" "}
            Services
          </Link>
          <Link
            href="/awards"
            onClick={closeMobileMenu}
            className="py-3 border-b border-slate-100 flex items-center gap-3 hover:text-cyan-700 transition-colors"
          >
            <Stethoscope size={18} className="text-cyan-600 shrink-0" /> Awards
          </Link>

          {/* Mobile Gallery */}
          <div className="border-b border-slate-100">
            <button
              onClick={() => setMobileGalleryOpen(!mobileGalleryOpen)}
              className="w-full flex items-center justify-between py-3 hover:text-cyan-700 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">📷</span> Gallery
              </div>
              <ChevronDown
                size={18}
                className={`transition-transform duration-300 shrink-0 ${
                  mobileGalleryOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <div
              className={`overflow-hidden transition-all duration-300 ${
                mobileGalleryOpen ? "max-h-48 pb-3" : "max-h-0"
              }`}
            >
              <div className="flex flex-col gap-2 pl-8 text-sm text-slate-500">
                <Link
                  href="/gallery/event"
                  onClick={closeMobileMenu}
                  className="py-2 hover:text-cyan-700"
                >
                  • Event Images
                </Link>
                <Link
                  href="/gallery/videos"
                  onClick={closeMobileMenu}
                  className="py-2 hover:text-cyan-700"
                >
                  • Video Gallery
                </Link>
                <Link
                  href="/gallery/news-events"
                  onClick={closeMobileMenu}
                  className="py-2 hover:text-cyan-700"
                >
                  • News
                </Link>
              </div>
            </div>
          </div>

          <Link
            href="/contact"
            onClick={closeMobileMenu}
            className="py-3 border-b border-slate-100 flex items-center gap-3 hover:text-cyan-700 transition-colors"
          >
            <span className="text-xl">📞</span> Contact
          </Link>

          {/* Mobile Appointment */}
          <Link
            href="/appointment"
            onClick={closeMobileMenu}
            className="mt-6 flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-700 text-white font-semibold py-4 rounded-xl shadow-lg whitespace-nowrap"
          >
            <CalendarDays size={18} className="shrink-0" />
            Appointment
          </Link>

          {/* Mobile Certificates - Side-by-side horizontally */}
          <div className="mt-6 pt-4 border-t border-slate-200 grid grid-cols-2 gap-2">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-2 rounded-full min-w-0">
              <img
                src="/images/nabh.png"
                alt="NABH"
                className="w-6 h-6 object-contain shrink-0"
              />
              <div className="leading-tight min-w-0">
                <p className="text-[10px] font-bold text-slate-800 truncate">
                  NABH Accredited
                </p>
                <p className="text-[8px] text-slate-500 truncate">
                  Quality Healthcare
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-2.5 py-2 rounded-full min-w-0">
              <img
                src="/images/Green.avif"
                alt="Green"
                className="w-6 h-6 object-contain shrink-0"
              />
              <div className="leading-tight min-w-0">
                <p className="text-[10px] font-bold text-emerald-700 truncate">
                  Green Certified
                </p>
                <p className="text-[8px] text-emerald-600 truncate">
                  First Green Hospital
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overlay */}
      <div
        onClick={closeMobileMenu}
        className={`
          fixed inset-0 bg-black/50 backdrop-blur-sm z-40
          transition-all duration-400
          xl:hidden
          ${mobileOpen ? "opacity-100 visible" : "opacity-0 invisible"}
        `}
      />
    </>
  );
}