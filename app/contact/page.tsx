"use client";

import Link from "next/link";
import Image from "next/image";

import {
  Phone,
  Mail,
  MapPin,
  Clock3,
  Stethoscope,
  Shield,
  Heart,
  Star,
  ChevronRight,
  ExternalLink,
  Navigation,
} from "lucide-react";

export default function ContactPage() {
  const googleMapsUrl =
    "https://www.google.com/maps/place/Hajela+Hospital+-+Advanced+Medical+Care+Bhopal/@23.2249745,77.3935076,138m/data=!3m1!1e3!4m6!3m5!1s0x397c42c6fa9482f9:0x17ed9239e0b82c6d!8m2!3d23.2249942!4d77.3935751!16s%2Fg%2F11h1fv83p?entry=ttu&g_ep=EgoyMDI2MTIxNS4wIKXMDSoASAFQAw%3D%3D";

  // Uses exact coordinates from your link (no API key required)
  const mapEmbedUrl =
    "https://maps.google.com/maps?q=23.2249942,77.3935751&z=17&output=embed";

  const departments = [
    {
      department: "ENT & Voice Disorders",
      slug: "ent-voice-disorders",
      doctor: "Dr. Anupriya Hajela Shah",
      number: "7777802365",
      icon: "/icons/ents.png",
      emergency: false,
      description:
        "Advanced diagnosis and treatment for sinus problems, ear infections, hearing disorders, allergies, throat diseases and professional voice complications.",
    },
    {
      department: "IVF & Infertility Centre",
      slug: "ivf-infertility-centre",
      doctor: "Dr. Supriya Hajela",
      number: "7777802361",
      icon: "🧬",
      emergency: false,
      description:
        "Modern fertility treatments including IVF, ICSI, infertility diagnosis and reproductive healthcare consultation.",
    },
    {
      department: "Maternity & Women Care",
      slug: "maternity-women-care",
      doctor: "Dr. Rajni Hajela",
      number: "7777802361",
      icon: "🌸",
      emergency: false,
      description:
        "Complete women healthcare solutions including pregnancy care, gynecology consultation and maternity support.",
    },
    {
      department: "General Medicine",
      slug: "general-medicine",
      doctor: "Dr. Sanjeev Johri",
      number: "9575052525",
      icon: "💊",
      emergency: false,
      description:
        "Preventive healthcare, chronic disease management, infections, fever treatment and routine medical consultations.",
    },
    {
      department: "Orthopaedics & Joint Replacement",
      slug: "orthopaedics-joint-replacement",
      doctor: "Dr. Tanmay Shah",
      number: "7777802366",
      icon: "🦴",
      emergency: true,
      description:
        "Advanced bone, joint and spine treatments including fracture management and robotic joint replacement surgeries.",
    },
    {
      department: "Pediatrics & NICU",
      slug: "pediatrics-nicu",
      doctor: "Dr. Saurabh Kumar",
      number: "9575052525",
      icon: "👶",
      emergency: false,
      description:
        "Healthcare services for newborns, infants and children with advanced NICU support and pediatric specialists.",
    },
    {
      department: "Radiology & Imaging",
      slug: "radiology-imaging",
      doctor: "Radiology Specialist Team",
      number: "7777802362",
      icon: "🩻",
      emergency: false,
      description:
        "Advanced diagnostic imaging facilities including digital X-rays, ultrasound scanning and precision radiology evaluations.",
    },
    {
      department: "Sonology & Imaging Services",
      slug: "sonology-imaging-services",
      doctor: "Imaging & Sonography Team",
      number: "7777802362",
      icon: "/icons/sonologys.png",
      emergency: false,
      description:
        "Advanced ultrasound scanning, pregnancy sonography, abdominal imaging and diagnostic radiology support.",
    },
    {
      department: "Pathology",
      slug: "pathology",
      doctor: "Laboratory Diagnostic Team",
      number: "7777802363",
      icon: "🧪",
      emergency: false,
      description:
        "Fast and accurate pathology testing, laboratory services and modern diagnostic evaluations with advanced technology.",
    },
    {
      department: "ICCU & Critical Care",
      slug: "iccu-critical-care",
      doctor: "Critical Care Unit",
      number: "9575052525",
      icon: "/icons/iccu.png",
      emergency: true,
      description:
        "Round-the-clock ICU monitoring, ventilator support and emergency intensive care management for critical patients.",
    },
    {
      department: "Cochlear Implant Centre",
      slug: "cochlear-implant-centre",
      doctor: "ENT Surgical Team",
      number: "7777802365",
      icon: "🦻",
      emergency: false,
      description:
        "Advanced cochlear implant procedures, speech rehabilitation and hearing recovery programs with expert ENT surgeons.",
    },
    {
      department: "Emergency & Trauma Care",
      slug: "emergency-trauma-care",
      doctor: "Emergency Response Team",
      number: "9575052525",
      icon: "🚨",
      emergency: true,
      description:
        "Rapid response emergency care unit with trauma management, ICU backup and critical healthcare specialists.",
    },
  ];

  const features = [
    {
      icon: Shield,
      text: "Advanced Multispeciality Healthcare",
      color: "text-cyan-300",
    },
    {
      icon: Heart,
      text: "Experienced Doctors & Specialists",
      color: "text-pink-300",
    },
    {
      icon: Star,
      text: "Trusted Patient Support System",
      color: "text-yellow-300",
    },
  ];

  return (
    <main className="pt-32 pb-24 bg-gradient-to-br from-slate-50 via-white to-cyan-50/30 min-h-screen overflow-hidden relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-cyan-200/20 rounded-full blur-[140px]" />

      <div className="relative z-10 container-custom px-4 max-w-7xl mx-auto">
        {/* HEADING */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-white border border-slate-200 px-5 py-2 rounded-full shadow-sm mb-5">
            <Stethoscope className="w-4 h-4 text-cyan-600" />
            <span className="text-cyan-700 font-semibold text-sm uppercase tracking-wide">
              Hajela Hospital Bhopal
            </span>
          </div>

          <h1 className="text-5xl lg:text-7xl font-black text-slate-900 leading-tight">
            Department{" "}
            <span className="bg-gradient-to-r from-cyan-500 to-blue-700 bg-clip-text text-transparent">
              Contact Directory
            </span>
          </h1>

          <p className="mt-6 max-w-3xl mx-auto text-slate-500 text-lg leading-relaxed">
            Connect directly with our hospital departments, specialist doctors
            and healthcare support teams.
          </p>
        </div>

        {/* LOCATION & EMBEDDED MAP */}
        <div className="mb-20 bg-white border border-slate-100 rounded-[35px] shadow-xl overflow-hidden grid lg:grid-cols-12">
          {/* Info Panel */}
          <div className="lg:col-span-5 p-8 lg:p-10 flex flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-950 text-white">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-4 py-1.5 rounded-full text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-6">
                <MapPin className="w-3.5 h-3.5" />
                Visit Our Hospital
              </div>

              <h2 className="text-3xl font-black leading-tight">
                Hajela Hospital - Advanced Medical Care
              </h2>

              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-cyan-300" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                      Address
                    </p>
                    <p className="text-sm text-slate-100 leading-relaxed mt-1">
                      Geetanjali Complex, near Mata Mandir Square, Kotra
                      Sultanabad, Bhopal, Madhya Pradesh 462003
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 flex items-center justify-center shrink-0">
                    <Clock3 className="w-5 h-5 text-cyan-300" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                      Hours
                    </p>
                    <p className="text-sm text-slate-100 mt-1">
                      Open 24 hours (Monday – Sunday)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-cyan-300" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                      Main Reception & Emergency
                    </p>
                    <a
                      href="tel:+919575052525"
                      className="text-sm text-cyan-300 hover:text-cyan-200 font-bold mt-1 inline-block"
                    >
                      +91 95750 52525
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white py-4 px-6 rounded-2xl font-semibold shadow-lg transition-all duration-300"
              >
                <Navigation className="w-4 h-4" />
                Open in Google Maps
                <ExternalLink className="w-4 h-4 opacity-80" />
              </a>
            </div>
          </div>

          {/* Embedded Map */}
          <div className="lg:col-span-7 relative min-h-[380px] lg:min-h-full bg-slate-100">
            <iframe
              title="Hajela Hospital Bhopal Location"
              src={mapEmbedUrl}
              className="w-full h-full min-h-[380px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>

        {/* DEPARTMENTS */}
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-7">
          {departments.map((dept, index) => (
            <div
              key={index}
              className="group relative bg-white border border-slate-100 rounded-[35px] p-7 shadow-lg hover:shadow-[0_20px_50px_rgba(6,182,212,0.15)] hover:-translate-y-1 transition-all duration-300"
            >
              {dept.emergency && (
                <div className="absolute top-5 right-5 bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  Emergency
                </div>
              )}

              <div className="h-16 flex items-center">
                {typeof dept.icon === "string" &&
                dept.icon.startsWith("/icons") ? (
                  <Image
                    src={dept.icon}
                    alt={dept.department}
                    width={64}
                    height={64}
                    className="object-contain transition-all duration-300 group-hover:scale-110"
                  />
                ) : (
                  <div className="text-5xl">{dept.icon}</div>
                )}
              </div>

              <h3 className="mt-5 text-2xl font-black text-slate-900 leading-snug">
                {dept.department}
              </h3>

              <p className="mt-4 text-slate-500 text-sm leading-relaxed min-h-[90px]">
                {dept.description}
              </p>

              <div className="mt-5 bg-slate-50 border border-slate-100 rounded-2xl p-4">
                <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  Specialist Doctor
                </p>
                <p className="mt-2 text-cyan-700 font-bold text-lg">
                  {dept.doctor}
                </p>
              </div>

              <div className="mt-4 bg-slate-50 border border-slate-100 rounded-2xl p-4">
                <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  Department Contact
                </p>
                <p className="mt-2 text-xl font-black text-slate-900">
                  +91 {dept.number}
                </p>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-3">
                <a
                  href={`tel:+91${dept.number}`}
                  className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white py-4 rounded-2xl font-semibold shadow-lg transition-all duration-300"
                >
                  <Phone className="w-4 h-4" />
                  Call
                </a>

                <Link
                  href={`/departments/${dept.slug}`}
                  className="inline-flex items-center justify-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 py-4 rounded-2xl font-semibold transition-all duration-300"
                >
                  View
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}