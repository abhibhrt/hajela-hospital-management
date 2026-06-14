// app/awards/page.tsx

"use client";

import Image from "next/image";
import { useEffect, useState, useRef, useCallback } from "react";
import { FiAward } from "react-icons/fi";
import { Loader2 } from "lucide-react";

interface IAward {
  _id: string;
  title: string;
  description: string;
  image_url: string;
  image_id: string;
  year: string;
  category: "trophy award" | "certifications";
  order: number;
}

export default function AwardsPage() {
  const [awards, setAwards] = useState<IAward[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  // STREAM PAGINATION TRACKERS
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  // Dynamic viewport edge intersection target anchor
  const observerTarget = useRef<HTMLDivElement | null>(null);

  // Unified Data Pipeline Fetch Layer
  const getAwards = useCallback(async (pageNumber: number) => {
    try {
      if (pageNumber === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      // Requesting chunked items stream setup (loads 6 entries per operational pagination step)
      const res = await fetch(`/api/awards?page=${pageNumber}&limit=6`);
      
      if (!res.ok) {
        throw new Error("Failed to fetch data from API cluster");
      }

      const data = await res.json();
      const extractedData = data.data || data;

      if (Array.isArray(extractedData)) {
        if (extractedData.length === 0) {
          setHasMore(false);
        } else {
          setAwards((prev) => {
            const combined = pageNumber === 1 ? extractedData : [...prev, ...extractedData];
            // Filter duplicates out based on database entity identification tokens
            const uniqueMap = new Map();
            combined.forEach(item => uniqueMap.set(item._id, item));
            return Array.from(uniqueMap.values());
          });

          // Block further system requests if endpoint block size array drops below sequence target
          if (extractedData.length < 6) {
            setHasMore(false);
          }
        }
      } else {
        throw new Error("Invalid response format from API");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Initial stream mount trigger hook
  useEffect(() => {
    getAwards(1);
  }, [getAwards]);

  // SYSTEM ON-SCROLL THRESHOLD MONITOR (Intersection Observer)
  useEffect(() => {
    const target = observerTarget.current;
    if (!target || !hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const nextPage = page + 1;
          setPage(nextPage);
          getAwards(nextPage);
        }
      },
      { threshold: 0.1, rootMargin: "250px" } // Requests database streams 250px before end container meets view edges
    );

    observer.observe(target);

    return () => {
      if (target) observer.unobserve(target);
    };
  }, [page, hasMore, loading, loadingMore, getAwards]);

  const handleImageLoad = (id: string) => {
    setLoadedImages(prev => ({ ...prev, [id]: true }));
  };

  const getOptimizedImageUrl = (url: string) => {
    if (url?.includes("cloudinary")) {
      return url.replace("/upload/", "/upload/q_auto,f_auto,w_800,c_limit/");
    }
    return url || "/placeholder.jpg";
  };

  // Automated Realtime Pipeline Sorters for Split Rendering Categories
  const trophies = awards
    .filter((item) => item.category === "trophy award")
    .sort((a, b) => (a.order || 999) - (b.order || 999));
    
  const certifications = awards
    .filter((item) => item.category === "certifications")
    .sort((a, b) => (a.order || 999) - (b.order || 999));

  // INITIAL LOADER SETUP FRAME
  if (loading && awards.length === 0) {
    return (
      <main className="min-h-screen bg-[#020617] flex items-center justify-center text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-500" />
          <p className="text-sm font-medium tracking-wide text-slate-400">Syncing Recognition Registry...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#020617] via-black to-[#020617] pt-32 pb-24 overflow-hidden">
      
      {/* PREMIUM GLOW BACKGROUND DECORATION */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-cyan-500/10 blur-[180px] rounded-full pointer-events-none z-0" />

      <div className="container-custom relative z-10 mx-auto px-4 max-w-7xl">
        
        {/* HERO HEADER */}
        <div className="text-center mb-24">
          <p className="text-cyan-400 uppercase tracking-[5px] text-sm font-semibold mb-5">
            Recognition & Excellence
          </p>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-tight">
            Awards & Certifications
          </h1>
          <p className="mt-7 max-w-3xl mx-auto text-slate-300 text-base sm:text-lg leading-relaxed">
            Hajela Hospital has been nationally recognized for excellence in healthcare, patient safety, leadership,
            hospital operations, nursing services, and medical innovation.
          </p>
        </div>

        {/* ERROR STATE */}
        {error && (
          <div className="text-center py-12 bg-red-950/20 rounded-[32px] border border-red-900/30 max-w-2xl mx-auto p-8 mb-12 shadow-sm">
            <p className="text-red-400 font-semibold text-lg">Error Loading Records</p>
            <p className="text-red-500/80 text-sm mt-1">{error}</p>
          </div>
        )}

        {/* TROPHIES SECTION */}
        {!error && trophies.length > 0 && (
          <div className="mb-28">
            <div className="mb-14">
              <h2 className="text-3xl md:text-5xl font-black text-white">
                Trophy Awards
              </h2>
              <p className="mt-4 text-slate-400 max-w-2xl leading-relaxed">
                Prestigious awards and honors recognizing excellence in hospital operations, patient care, and healthcare leadership.
              </p>
            </div>

            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
              {trophies.map((item, index) => (
                <div
                  key={`${item._id}-${index}`}
                  className="group overflow-hidden rounded-[34px] border border-white/10 bg-white/[0.05] backdrop-blur-2xl hover:-translate-y-3 hover:border-cyan-400/30 transition-all duration-500 shadow-2xl"
                >
                  <div className="relative overflow-hidden h-[320px] w-full bg-slate-800/50">
                    {!loadedImages[item._id] && (
                      <div className="absolute inset-0 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 animate-pulse z-10" />
                    )}
                    <Image
                      src={getOptimizedImageUrl(item.image_url)}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className={`object-cover transition-all duration-700 group-hover:scale-110 ${
                        loadedImages[item._id] ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                      }`}
                      onLoad={() => handleImageLoad(item._id)}
                      priority={index < 3}
                      quality={85}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-20" />
                    <div className="absolute top-4 left-4 px-4 py-1.5 rounded-full bg-yellow-400/15 border border-yellow-300/20 backdrop-blur-xl text-yellow-200 text-xs font-semibold z-30">
                      TROPHY AWARD • {item.year}
                    </div>
                    <div className="absolute top-4 right-4 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-sm text-white/60 text-[10px] font-mono z-30">
                      #{item.order || 999}
                    </div>
                  </div>

                  <div className="p-7">
                    <h3 className="text-white text-2xl font-bold leading-snug line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-slate-400 text-sm leading-relaxed line-clamp-3 min-h-[60px]">
                      {item.description}
                    </p>
                    <div className="mt-5 w-20 h-[3px] rounded-full bg-gradient-to-r from-yellow-400 to-orange-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CERTIFICATIONS SECTION */}
        {!error && certifications.length > 0 && (
          <div className="mb-12">
            <div className="mb-14">
              <h2 className="text-3xl md:text-5xl font-black text-white">
                Certifications & Recognition
              </h2>
              <p className="mt-4 text-slate-400 max-w-2xl leading-relaxed">
                Nationally recognized certifications and healthcare quality acknowledgements awarded for medical excellence.
              </p>
            </div>

            <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-8">
              {certifications.map((item, index) => (
                <div
                  key={`${item._id}-${index}`}
                  className="group overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.05] backdrop-blur-2xl hover:-translate-y-2 hover:border-cyan-400/30 transition-all duration-500 shadow-lg"
                >
                  <div className="relative overflow-hidden h-[250px] w-full bg-slate-800/50">
                    {!loadedImages[item._id] && (
                      <div className="absolute inset-0 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 animate-pulse z-10" />
                    )}
                    <Image
                      src={getOptimizedImageUrl(item.image_url)}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      className={`object-cover transition-all duration-700 group-hover:scale-105 ${
                        loadedImages[item._id] ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                      }`}
                      onLoad={() => handleImageLoad(item._id)}
                      priority={index < 4}
                      quality={80}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent z-20" />
                    <div className="absolute top-4 left-4 px-4 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-300/20 backdrop-blur-xl text-cyan-200 text-xs font-semibold z-30">
                      CERTIFICATION • {item.year}
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-white text-xl font-bold leading-snug line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-slate-400 text-sm leading-relaxed line-clamp-3 min-h-[60px]">
                      {item.description}
                    </p>
                    <div className="mt-5 w-16 h-[3px] rounded-full bg-gradient-to-r from-cyan-400 to-blue-600" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EMPTY STATE */}
        {!error && awards.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-white/10 rounded-3xl bg-white/[0.02]">
            <FiAward className="text-slate-600 h-16 w-16 mb-4 animate-pulse" />
            <p className="text-slate-400 text-lg">No records uploaded in current segment yet.</p>
          </div>
        )}

        {/* BOTTOM PAGINATION ANCHOR DEPLOYMENT */}
        <div 
          ref={observerTarget} 
          className="w-full flex justify-center items-center mt-16 min-h-[60px]"
        >
          {loadingMore && hasMore && (
            <div className="flex items-center gap-2 text-slate-400 bg-white/[0.03] border border-white/10 px-6 py-3 rounded-full shadow-2xl backdrop-blur-md">
              <Loader2 className="animate-spin h-5 w-5 text-cyan-400" />
              <p className="text-sm font-medium">Fetching historical records...</p>
            </div>
          )}
          {!hasMore && awards.length > 0 && (
            <p className="text-xs text-slate-500 font-medium tracking-wider bg-white/[0.02] border border-white/5 px-5 py-2.5 rounded-full backdrop-blur-md">
              End of verified registry data stream.
            </p>
          )}
        </div>

      </div>
    </main>
  );
}