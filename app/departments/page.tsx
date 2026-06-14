// app/departments/page.tsx

"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, useRef, useCallback, MouseEvent } from "react";

import {
  Ear,
  Baby,
  Activity,
  Microscope,
  ShieldPlus,
  Stethoscope,
  Hospital,
  ScanHeart,
  HeartHandshake,
  Bone,
  HeartPulse,
  Ambulance,
  CheckCircle2,
  Phone,
  ChevronRight,
  Loader2,
  type LucideIcon,
} from "lucide-react";

interface Department {
  _id: string;
  name: string;
  slug: string;
  description: string;
  facilities: string[];
  image_url: string;
  image_id: string;
  is_emergency_dept: boolean;
  doctor_name: string;
  contact_number: string;
}

const iconMap: Record<string, LucideIcon> = {
  "ent-voice-disorders": Ear,
  "cochlear-implant-centre": HeartHandshake,
  "orthopaedics-joint-replacement": Bone,
  "ivf-infertility-centre": HeartPulse,
  "pediatrics-nicu": Baby,
  "emergency-trauma-care": Activity,
  "radiology-imaging": ScanHeart,
  "advanced-diagnostics": Microscope,
  "general-medicine": Stethoscope,
  "maternity-women-care": HeartHandshake,
  "hospital-ambulance-services": Ambulance,
  "sonology-imaging-services": ScanHeart,
  "pathology": Microscope,
  "iccu-critical-care": ShieldPlus,
};

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});
  
  // PAGINATION STATES
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  // Intersection Observer target point element reference
  const observerTarget = useRef<HTMLDivElement | null>(null);

  // Core API Fetch logic with page queries
  const fetchDepartments = useCallback(async (pageNumber: number) => {
    try {
      if (pageNumber === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      // API pipeline queries using conventional page parameters
      const res = await fetch(`/api/departments?page=${pageNumber}&limit=8`);
      if (!res.ok) throw new Error("Failed to fetch data from API");
      
      const data = await res.json();
      const extractedData = data.data || data;

      if (Array.isArray(extractedData)) {
        if (extractedData.length === 0) {
          setHasMore(false);
        } else {
          setDepartments((prev) => 
            pageNumber === 1 ? extractedData : [...prev, ...extractedData]
          );
          // Agar backend array response limit se chhota hai toh iska matlab aage data nahi hai
          if (extractedData.length < 8) {
            setHasMore(false);
          }
        }
      } else {
        throw new Error("Invalid response format from API");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Initial trigger element hook
  useEffect(() => {
    fetchDepartments(1);
  }, [fetchDepartments]);

  // ON-SCROLL TRIGGER ELEMENT LOGIC (Intersection Observer)
  useEffect(() => {
    const target = observerTarget.current;
    if (!target || !hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchDepartments(nextPage);
        }
      },
      { threshold: 0.1, rootMargin: "200px" } // Trigger execution points 200px before user arrives at screen bottom
    );

    observer.observe(target);

    return () => {
      if (target) observer.unobserve(target);
    };
  }, [page, hasMore, loading, loadingMore, fetchDepartments]);

  const handleImageLoad = (id: string) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }));
  };

  const getOptimizedImageUrl = (url: string) => {
    if (url?.includes("cloudinary")) {
      return url.replace("/upload/", "/upload/q_auto,f_auto,w_600,c_limit/");
    }
    return url;
  };

  const handleCallClick = (e: MouseEvent<HTMLButtonElement>, phoneNumber: string) => {
    e.preventDefault();
    e.stopPropagation();
    window.location.href = `tel:+91${phoneNumber}`;
  };

  return (
    <main className="relative pt-32 pb-24 overflow-hidden bg-gradient-to-b from-slate-50 via-white to-cyan-50/30 min-h-screen">
      {/* GLOW DECORATION */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-cyan-400/10 blur-[160px] pointer-events-none" />

      <div className="container-custom relative z-10 mx-auto px-4 max-w-7xl">
        {/* HEADER */}
        <div className="text-center mb-20">
          <p className="text-cyan-600 uppercase tracking-[4px] font-bold text-sm mb-4">
            Hajela Hospital
          </p>
          <h1 className="text-4xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
            Specialized
            <span className="bg-gradient-to-r from-cyan-500 to-blue-700 bg-clip-text text-transparent">
              {" "}Medical Departments
            </span>
          </h1>
          <p className="mt-6 text-slate-600 max-w-3xl mx-auto leading-relaxed text-sm sm:text-base">
            Hajela Hospital provides advanced healthcare, emergency care, IVF services, diagnostics,
            trauma support and specialized treatments with experienced doctors and surgeons.
          </p>
        </div>

        {/* LOADING STATE (INITIAL) */}
        {loading && departments.length === 0 && (
          <div className="flex flex-col justify-center items-center py-20 gap-3">
            <Loader2 className="animate-spin h-10 w-10 text-cyan-600" />
            <span className="text-slate-600 font-medium">
              Fetching medical departments...
            </span>
          </div>
        )}

        {/* ERROR STATE */}
        {error && (
          <div className="text-center p-6 bg-red-50 text-red-600 rounded-2xl max-w-xl mx-auto font-medium shadow-sm my-4">
            Error: {error}
          </div>
        )}

        {/* DEPARTMENTS GRID */}
        {departments.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {departments.map((dept, index) => {
              const DepartmentIcon = iconMap[dept.slug] || Hospital;

              return (
                <Link
                  href={`/departments/${dept.slug}`}
                  key={`${dept._id}-${index}`}
                  className="group relative flex flex-col overflow-hidden rounded-[34px] border border-slate-200/80 bg-white shadow-[0_10px_40px_rgba(15,23,42,0.04)] hover:shadow-[0_25px_60px_rgba(15,23,42,0.12)] hover:-translate-y-1.5 transition-all duration-500"
                >
                  {/* IMAGE HEADER */}
                  <div className="relative h-52 w-full overflow-hidden bg-slate-200">
                    {!loadedImages[dept._id] && (
                      <div className="absolute inset-0 bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 animate-pulse z-10" />
                    )}
                    
                    <Image
                      src={getOptimizedImageUrl(dept.image_url)}
                      alt={dept.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      className={`object-cover transition-all duration-700 group-hover:scale-105 ${
                        loadedImages[dept._id] ? "opacity-100 scale-100" : "opacity-0 scale-105"
                      }`}
                      onLoad={() => handleImageLoad(dept._id)}
                      priority={index < 4}
                      quality={80}
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10 z-20" />

                    {/* EMERGENCY BADGE */}
                    {dept.is_emergency_dept && (
                      <span className="absolute top-4 right-4 z-30 bg-red-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-wider shadow-md animate-pulse">
                        24/7 Emergency
                      </span>
                    )}

                    {/* DECORATIVE ICON RING */}
                    <div className="absolute -bottom-6 left-6 z-30 w-14 h-14 rounded-[18px] bg-gradient-to-br from-cyan-500 to-blue-700 flex items-center justify-center shadow-lg group-hover:rotate-6 transition-all duration-300">
                      <DepartmentIcon size={24} className="text-white" />
                    </div>
                  </div>

                  {/* BODY CONTENT */}
                  <div className="flex flex-col flex-1 p-6 pt-9">
                    <h2 className="text-[22px] font-black text-slate-900 leading-snug group-hover:text-cyan-600 transition-colors duration-300 line-clamp-1">
                      {dept.name}
                    </h2> 

                    <p className="mt-3 text-slate-500 text-sm leading-relaxed line-clamp-4 min-h-[100px]">
                      {dept.description}
                    </p>

                    {/* DOCTOR SPECIALIST PANEL */}
                    <div className="mt-5 bg-cyan-50 border border-cyan-100 rounded-2xl p-4">
                      <p className="text-xs uppercase tracking-wider text-cyan-600 font-bold">
                        Specialist Doctor
                      </p>
                      <p className="mt-2 text-slate-900 font-black text-lg line-clamp-1">
                        {dept.doctor_name}
                      </p>
                      <div className="mt-3 flex items-center gap-2 text-slate-700 font-semibold text-sm">
                        <Phone size={16} className="text-cyan-600" />
                        +91 {dept.contact_number}
                      </div>
                    </div>

                    {/* LIST OF KEY FACILITIES */}
                    {dept.facilities && dept.facilities.length > 0 && (
                      <div className="mt-5 pt-4 border-t border-slate-100">
                        <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-3">
                          Key Facilities
                        </p>
                        <ul className="space-y-2">
                          {dept.facilities.slice(0, 3).map((facility, idx) => (
                            <li key={idx} className="flex items-start text-xs text-slate-600">
                              <CheckCircle2
                                size={14}
                                className="text-cyan-500 mr-2 mt-0.5 flex-shrink-0"
                              />
                              <span className="line-clamp-1">{facility}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* FOOTER INTERACTIVE BUTTONS */}
                    <div className="mt-auto pt-6 grid grid-cols-2 gap-3">
                      <button
                        onClick={(e) => handleCallClick(e, dept.contact_number)}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-700 px-4 py-3 text-white font-semibold hover:scale-[1.02] transition-all duration-300 text-sm"
                      >
                        <Phone size={16} />
                        Call
                      </button>

                      <div className="inline-flex items-center justify-center gap-1 rounded-2xl border border-slate-200 px-4 py-3 text-slate-700 font-semibold bg-white group-hover:bg-slate-50 transition-all duration-300 text-sm">
                        View
                        <ChevronRight size={16} />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* INFINITE SCROLL TARGET ANCHOR & LOADER EFFECT */}
        <div 
          ref={observerTarget} 
          className="w-full flex justify-center items-center mt-12 min-h-[50px]"
        >
          {loadingMore && hasMore && (
            <div className="flex items-center gap-2 text-slate-500 bg-white/80 border border-slate-100 px-6 py-3 rounded-full shadow-sm backdrop-blur-md">
              <Loader2 className="animate-spin h-5 w-5 text-cyan-600" />
              <p className="text-sm font-medium">Loading more departments...</p>
            </div>
          )}
          {!hasMore && departments.length > 0 && (
            <p className="text-xs text-slate-400 font-medium tracking-wide bg-slate-100/60 px-4 py-2 rounded-full">
              You've viewed all specialized departments.
            </p>
          )}
        </div>

      </div>
    </main>
  );
}