// app/services/page.tsx

"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, useRef, useCallback } from "react";
import { Loader2, ShieldAlert } from "lucide-react";

interface Service {
  _id: string;
  name: string;
  slug: string;
  image_url: string;
  description: string;
  facilities: string[];
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  // INFINITE SCROLL STREAM STATES
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  // Scroll boundary intersection trigger point
  const observerTarget = useRef<HTMLDivElement | null>(null);

  // Centralized Data Pipe Engine
  const fetchServices = useCallback(async (pageNumber: number) => {
    try {
      if (pageNumber === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      // Requesting chunked payload blocks (6 elements looks best for 2-col/3-col grids)
      const res = await fetch(`/api/services?page=${pageNumber}&limit=6`);
      if (!res.ok) throw new Error("Failed to fetch service data layers from API");
      
      const data = await res.json();
      const extractedData = data.data || data;
      
      if (Array.isArray(extractedData)) {
        if (extractedData.length === 0) {
          setHasMore(false);
        } else {
          setServices((prev) => 
            pageNumber === 1 ? extractedData : [...prev, ...extractedData]
          );
          // If returned dataset is smaller than limit threshold, block further API calls
          if (extractedData.length < 6) {
            setHasMore(false);
          }
        }
      } else {
        throw new Error("Invalid structure layout received from API response");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Initialize Page Component
  useEffect(() => {
    fetchServices(1);
  }, [fetchServices]);

  // LAZY TRIGGER OBSERVER LOGIC
  useEffect(() => {
    const target = observerTarget.current;
    if (!target || !hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchServices(nextPage);
        }
      },
      { threshold: 0.1, rootMargin: "250px" } // Pre-fetches entries 250px before screen bottom limit hits
    );

    observer.observe(target);

    return () => {
      if (target) observer.unobserve(target);
    };
  }, [page, hasMore, loading, loadingMore, fetchServices]);

  const handleImageLoad = (id: string) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }));
  };

  const getOptimizedImageUrl = (url: string) => {
    if (url?.includes("cloudinary")) {
      return url.replace("/upload/", "/upload/q_auto,f_auto,w_800,c_limit/");
    }
    return url || "/placeholder.jpg";
  };

  return (
    <main className="relative min-h-screen bg-gradient-to-b from-slate-50 via-white to-cyan-50/30 pt-32 pb-24 overflow-hidden">
      {/* GLOW BACKGROUND DECORATION */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-cyan-400/10 blur-[160px] rounded-full z-0 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        {/* HERO HEADER */}
        <div className="text-center mb-16">
          <p className="text-cyan-600 uppercase tracking-[4px] font-bold text-sm mb-4">
            Hospital Services
          </p>
          <h1 className="text-4xl lg:text-6xl font-black text-slate-900 tracking-tight">
            Patient Care
            <span className="bg-gradient-to-r from-cyan-500 to-blue-700 bg-clip-text text-transparent">
              {" "}Facilities
            </span>
          </h1>
        </div>

        {/* INITIAL PAGE LOADING FRAME */}
        {loading && services.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
            <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
            <p className="text-slate-500 font-medium">Loading hospital services...</p>
          </div>
        )}

        {/* ERROR SCREEN */}
        {error && (
          <div className="text-center py-12 bg-red-50 rounded-[32px] border border-red-100 max-w-2xl mx-auto p-8 shadow-sm">
            <p className="text-red-600 font-semibold text-lg">Error loading data</p>
            <p className="text-red-500 text-sm mt-1">{error}</p>
          </div>
        )}

        {/* EMPTY ARRAYS BANNER */}
        {!loading && !error && services.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[300px] text-center bg-white rounded-[40px] p-10 border border-slate-100 max-w-md mx-auto shadow-sm">
            <div className="bg-slate-100 p-4 rounded-2xl mb-4">
              <ShieldAlert className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">No Services Available</h3>
            <p className="text-slate-500 text-sm mt-2">
              The service dashboard registries are currently empty. Please touch base soon.
            </p>
          </div>
        )}

        {/* SERVICES GRID */}
        {services.length > 0 && (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Link
                key={`${service._id}-${index}`}
                href={`/services/${service.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-[34px] bg-white border border-slate-200 shadow-lg hover:-translate-y-2 hover:shadow-2xl transition-all duration-500"
              >
                {/* IMAGE CONTAINER */}
                <div className="relative h-64 overflow-hidden bg-slate-200">
                  {!loadedImages[service._id] && (
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 animate-pulse z-10" />
                  )}

                  <Image
                    src={getOptimizedImageUrl(service.image_url)}
                    alt={service.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className={`object-cover transition-all duration-700 group-hover:scale-105 ${
                      loadedImages[service._id] ? "opacity-100 scale-100" : "opacity-0 scale-105"
                    }`}
                    onLoad={() => handleImageLoad(service._id)}
                    priority={index < 3}
                    quality={80}
                  />
                </div>

                {/* CONTENT BODY */}
                <div className="flex flex-col flex-1 p-7">
                  <h2 className="text-2xl font-black text-slate-900 group-hover:text-cyan-600 transition-colors duration-300 line-clamp-1">
                    {service.name}
                  </h2>
                  
                  <p className="mt-4 text-slate-600 leading-relaxed line-clamp-4 flex-1 min-h-[96px]">
                    {service.description}
                  </p>
                  
                  <div className="mt-6 inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-700 px-5 py-3 text-white font-semibold self-start hover:scale-[1.02] transition-transform duration-300 text-sm">
                    View Details
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* BOTTOM TRIGGER BOUNDARY FRAME */}
        <div 
          ref={observerTarget} 
          className="w-full flex justify-center items-center mt-12 min-h-[60px]"
        >
          {loadingMore && hasMore && (
            <div className="flex items-center gap-2 text-slate-500 bg-white/80 border border-slate-100 px-6 py-3 rounded-full shadow-sm backdrop-blur-md">
              <Loader2 className="animate-spin h-5 w-5 text-cyan-600" />
              <p className="text-sm font-medium">Loading more facilities...</p>
            </div>
          )}
          {!hasMore && services.length > 0 && (
            <p className="text-xs text-slate-400 font-medium tracking-wide bg-slate-100/60 px-5 py-2.5 rounded-full">
              All clinical services loaded successfully.
            </p>
          )}
        </div>

      </div>
    </main>
  );
}