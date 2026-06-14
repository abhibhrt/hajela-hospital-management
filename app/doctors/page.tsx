// app/doctors/page.tsx

"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Stethoscope,
  Award,
  ChevronRight,
  Loader2,
  UserX,
} from "lucide-react";

interface Doctor {
  _id: string;
  slug: string;
  name: string;
  role: string;
  degree: string;
  experience: string;
  image_url: string;
  about: string;
  expertise: string[];
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  // PAGINATION CONTROLLERS
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  // Observer anchor reference pointer
  const observerTarget = useRef<HTMLDivElement | null>(null);

  // Centralized Fetch Engine
  const fetchDoctors = useCallback(async (pageNumber: number) => {
    try {
      if (pageNumber === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError("");

      // Modifying core endpoint stream to fetch structural layout sequences (8 items per block)
      const res = await fetch(`/api/doctors?page=${pageNumber}&limit=8`);
      if (!res.ok) {
        throw new Error("Failed to fetch doctor roster from cluster");
      }
      
      const data = await res.json();
      const extractedData = data.data || data;
      
      if (Array.isArray(extractedData)) {
        if (extractedData.length === 0) {
          setHasMore(false);
        } else {
          setDoctors((prev) => 
            pageNumber === 1 ? extractedData : [...prev, ...extractedData]
          );
          // Agar entry response sequence threshold limit se kam hai, toh runtime processing stops
          if (extractedData.length < 8) {
            setHasMore(false);
          }
        }
      } else {
        throw new Error("Invalid response structural data array format");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Initial trigger deployment
  useEffect(() => {
    fetchDoctors(1);
  }, [fetchDoctors]);

  // ON-SCROLL INFINITE OBSERVER HOOK
  useEffect(() => {
    const target = observerTarget.current;
    if (!target || !hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchDoctors(nextPage);
        }
      },
      { threshold: 0.1, rootMargin: "250px" } // Targets execution exactly 250px prior to hitting viewport boundary
    );

    observer.observe(target);

    return () => {
      if (target) observer.unobserve(target);
    };
  }, [page, hasMore, loading, loadingMore, fetchDoctors]);

  const handleImageLoad = (id: string) => {
    setLoadedImages(prev => ({ ...prev, [id]: true }));
  };

  const getOptimizedImageUrl = (url: string) => {
    if (url?.includes('cloudinary')) {
      return url.replace('/upload/', '/upload/q_auto,f_auto,w_600,c_limit/');
    }
    return url;
  };

  return (
    <main className="relative min-h-screen bg-gradient-to-b from-white via-slate-50 to-white pt-32 pb-24 overflow-hidden">
      {/* GLOW BACKGROUND DECORATION */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-cyan-500/5 blur-[160px] rounded-full pointer-events-none z-0" />

      <div className="container-custom relative z-10 mx-auto px-4 max-w-7xl">
        {/* HERO HEADER */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 bg-cyan-50 border border-cyan-100 px-5 py-2.5 rounded-full text-cyan-700 font-semibold text-sm">
            <Stethoscope className="w-4 h-4" />
            Hajela Hospital Specialists
          </div>
          <h1 className="mt-7 text-4xl md:text-6xl lg:text-7xl font-black text-slate-900 tracking-tight leading-tight">
            Meet Our Expert
            <span className="bg-gradient-to-r from-cyan-500 to-blue-700 bg-clip-text text-transparent">
              {" "}Doctors
            </span>
          </h1>
          <p className="mt-7 max-w-3xl mx-auto text-slate-500 text-base md:text-lg leading-relaxed">
            Our highly experienced doctors provide advanced, compassionate and world-class medical care.
          </p>
        </div>

        {/* INITIAL PAGE LOADER */}
        {loading && doctors.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
            <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
            <p className="text-slate-500 font-medium">Loading specialists...</p>
          </div>
        )}

        {/* ERROR STATE */}
        {error && (
          <div className="text-center py-12 bg-red-50 rounded-[32px] border border-red-100 max-w-2xl mx-auto p-8 mb-6 shadow-sm">
            <p className="text-red-600 font-semibold text-lg">Error loading medical data</p>
            <p className="text-red-500 text-sm mt-1">{error}</p>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && doctors.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[300px] text-center bg-white rounded-[40px] p-10 border border-slate-100 max-w-md mx-auto shadow-sm">
            <div className="bg-slate-100 p-4 rounded-2xl mb-4">
              <UserX className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">No Specialists Listed</h3>
            <p className="text-slate-500 text-sm mt-2">
              The medical personnel directory is currently undergoing record synchronizations.
            </p>
          </div>
        )}

        {/* DOCTORS GRID */}
        {doctors.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {doctors.map((doctor, index) => (
              <div
                key={`${doctor._id}-${index}`}
                className="group bg-white rounded-[32px] overflow-hidden border border-slate-200/80 shadow-[0_10px_40px_rgba(15,23,42,0.06)] hover:shadow-[0_25px_70px_rgba(15,23,42,0.12)] hover:-translate-y-2 transition-all duration-500"
              >
                {/* IMAGE CONTAINER */}
                <div className="relative h-[340px] bg-slate-200 overflow-hidden">
                  {!loadedImages[doctor._id] && (
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 animate-pulse z-10" />
                  )}
                  
                  <Image
                    src={getOptimizedImageUrl(doctor.image_url)}
                    alt={doctor.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    className={`object-cover object-top transition-all duration-700 group-hover:scale-105 ${
                      loadedImages[doctor._id] ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                    }`}
                    onLoad={() => handleImageLoad(doctor._id)}
                    priority={index < 4}
                    quality={85}
                  />
                </div>

                {/* DETAILS CONTENT */}
                <div className="p-7">
                  <div className="inline-flex items-center gap-2 bg-cyan-50 border border-cyan-100 px-4 py-2 rounded-full text-cyan-700 text-sm font-bold">
                    <Award className="w-4 h-4" />
                    {doctor.experience}
                  </div>

                  <h2 className="mt-5 text-2xl font-black text-slate-900 leading-snug line-clamp-1">
                    {doctor.name}
                  </h2>

                  <p className="mt-2 text-cyan-700 font-semibold text-base line-clamp-1">
                    {doctor.role}
                  </p>

                  <p className="mt-4 text-slate-500 text-sm leading-relaxed min-h-[70px] line-clamp-3">
                    {doctor.degree}
                  </p>

                  <div className="mt-5 w-16 h-[3px] rounded-full bg-gradient-to-r from-cyan-500 to-blue-700" />

                  <Link
                    href={`/doctors/${doctor.slug}`}
                    className="mt-7 inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl border border-slate-200 text-slate-700 font-semibold hover:bg-cyan-600 hover:text-white hover:border-cyan-600 transition-all duration-300"
                  >
                    View Profile
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* INFINITE SCROLL TRIGGER BOUNDARY POINT */}
        <div 
          ref={observerTarget} 
          className="w-full flex justify-center items-center mt-12 min-h-[60px]"
        >
          {loadingMore && hasMore && (
            <div className="flex items-center gap-2 text-slate-500 bg-white/80 border border-slate-100 px-6 py-3 rounded-full shadow-sm backdrop-blur-md">
              <Loader2 className="animate-spin h-5 w-5 text-cyan-600" />
              <p className="text-sm font-medium">Loading more specialists...</p>
            </div>
          )}
          {!hasMore && doctors.length > 0 && (
            <p className="text-xs text-slate-400 font-medium tracking-wide bg-slate-100/60 px-5 py-2.5 rounded-full">
              You've reached the end of our specialist directory.
            </p>
          )}
        </div>

      </div>
    </main>
  );
}