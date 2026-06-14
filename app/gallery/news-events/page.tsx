// app/news/page.tsx

"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import {
  CalendarDays,
  ArrowRight,
  Award,
  Trophy,
  Newspaper,
  Loader2
} from "lucide-react";

interface NewsItem {
  _id: string;
  title: string;
  image_url: string;
  date: string;
  description: string;
  iconType?: "Trophy" | "Award" | "Newspaper";
}

const getIcon = (type?: string) => {
  switch (type) {
    case "Award":
      return Award;
    case "Newspaper":
      return Newspaper;
    case "Trophy":
    default:
      return Trophy;
  }
};

export default function NewsPage() {
  const [newsData, setNewsData] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  // STREAM PAGINATION MANAGEMENT STATES
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  // Intersection observer boundary anchor reference
  const observerTarget = useRef<HTMLDivElement | null>(null);

  // Unified Data Pipe Fetch Engine
  const fetchNews = useCallback(async (pageNumber: number) => {
    try {
      if (pageNumber === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);
      
      // Requesting chunked payload segments (limit=4 fits flawlessly into 2-column card maps)
      const response = await fetch(`/api/gallery?category=news&page=${pageNumber}&limit=4`); 
      
      if (!response.ok) {
        throw new Error("Failed to fetch news updates");
      }
      
      const data = await response.json();
      const extractedData = data.data || data;

      if (Array.isArray(extractedData)) {
        if (extractedData.length === 0) {
          setHasMore(false);
        } else {
          setNewsData((prev) => {
            const combined = pageNumber === 1 ? extractedData : [...prev, ...extractedData];
            // Filter duplicates away using a key mapping tracker loop
            const uniqueMap = new Map();
            combined.forEach((item) => uniqueMap.set(item._id, item));
            return Array.from(uniqueMap.values());
          });

          // Terminate active observers if block bounds dropped under minimum threshold
          if (extractedData.length < 4) {
            setHasMore(false);
          }
        }
      } else {
        throw new Error("Invalid response format received from server.");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // System hook initialization loop
  useEffect(() => {
    fetchNews(1);
  }, [fetchNews]);

  // VP BOUNDS SCROLL DETECTION HOOK
  useEffect(() => {
    const target = observerTarget.current;
    if (!target || !hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchNews(nextPage);
        }
      },
      { threshold: 0.1, rootMargin: "250px" } // Pulls blocks down exactly 250px prior to screen edge visibility hits
    );

    observer.observe(target);

    return () => {
      if (target) observer.unobserve(target);
    };
  }, [page, hasMore, loading, loadingMore, fetchNews]);

  const handleImageLoad = (id: string) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }));
  };

  const getOptimizedImageUrl = (url: string) => {
    if (url?.includes("cloudinary")) {
      return url.replace("/upload/", "/upload/q_auto,f_auto,w_900,c_limit/");
    }
    return url || "/placeholder.jpg";
  };

  return (
    <main className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-cyan-50/40 min-h-screen pt-32 pb-24">
      {/* PREMIUM BACKGROUND GLOW DECORATION */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-cyan-400/10 blur-[160px] z-0 pointer-events-none" />

      <div className="container-custom relative z-10 px-4 max-w-7xl mx-auto">
        {/* HEADING SECTION */}
        <div className="text-center mb-20">
          <p className="text-cyan-600 uppercase tracking-[4px] font-bold text-sm mb-4">
            Hajela Hospital Updates
          </p>
          <h1 className="text-4xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
            News
          </h1>
          <p className="mt-6 text-slate-600 text-sm sm:text-lg leading-relaxed max-w-3xl mx-auto">
            Explore Hajela Hospital’s latest recognitions, healthcare achievements, awards, medical
            excellence stories, and national healthcare rankings.
          </p>
        </div>

        {/* COMPONENT LOADING SHELL FRAME */}
        {loading && newsData.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
            <p className="text-slate-500 text-sm font-medium">Loading latest news...</p>
          </div>
        )}

        {/* ERROR SCREEN */}
        {error && newsData.length === 0 && (
          <div className="text-center py-12 bg-red-50 rounded-[32px] border border-red-100 max-w-2xl mx-auto p-8 mb-12 shadow-sm">
            <p className="text-red-600 font-semibold text-lg">Error Loading Updates</p>
            <p className="text-red-500 text-sm mt-1">{error}</p>
          </div>
        )}

        {/* EMPTY REGISTRY NOTIFICATION BLOCK */}
        {!loading && !error && newsData.length === 0 && (
          <div className="text-center py-20 text-slate-500 font-medium">
            No news updates available at the moment.
          </div>
        )}

        {/* NEWS GRID MATRIX */}
        {newsData.length > 0 && (
          <div className="grid md:grid-cols-2 gap-10">
            {newsData.map((item, index) => {
              const Icon = getIcon(item.iconType);

              return (
                <div
                  key={`${item._id}-${index}`}
                  className="group relative overflow-hidden rounded-[38px] border border-white/20 bg-white/70 backdrop-blur-2xl shadow-[0_15px_60px_rgba(15,23,42,0.08)] hover:-translate-y-4 hover:shadow-[0_25px_80px_rgba(6,182,212,0.18)] transition-all duration-700"
                >
                  {/* IMAGE HANDLER CONTAINER */}
                  <div className="relative overflow-hidden h-[260px] sm:h-[320px] lg:h-[360px] bg-slate-200">
                    {!loadedImages[item._id] && (
                      <div className="absolute inset-0 bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 animate-pulse z-10" />
                    )}

                    <Image
                      src={getOptimizedImageUrl(item.image_url)}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      priority={index < 2}
                      quality={80}
                      className={`object-cover transition-all duration-700 group-hover:scale-105 ${
                        loadedImages[item._id] ? "opacity-100 scale-100" : "opacity-0 scale-105"
                      }`}
                      onLoad={() => handleImageLoad(item._id)}
                    />

                    {/* OVERLAY TONE */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent z-20" />

                    {/* DATE CHIP */}
                    <div className="absolute top-6 left-6 flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-xl border border-white/10 px-4 py-2 text-white z-30">
                      <CalendarDays size={16} />
                      <span className="text-sm font-medium">
                        {item.date}
                      </span>
                    </div>
                  </div>

                  {/* CONTENT INTERACTION GROUP */}
                  <div className="p-8 relative">
                    {/* ACCENT INTERACTIVE FLOATING ICON */}
                    <div className="w-16 h-16 rounded-[20px] bg-gradient-to-br from-cyan-500 to-blue-700 flex items-center justify-center shadow-[0_10px_30px_rgba(6,182,212,0.35)] -mt-16 relative z-30 border-4 border-white">
                      <Icon size={28} className="text-white" />
                    </div>

                    {/* TITLE */}
                    <h2 className="mt-6 text-2xl lg:text-3xl font-black text-slate-900 leading-snug group-hover:text-cyan-600 transition-colors duration-300 line-clamp-2 min-h-[72px]">
                      {item.title}
                    </h2>

                    {/* DESCRIPTION */}
                    <p className="mt-5 text-slate-600 leading-relaxed text-sm sm:text-base line-clamp-4 min-h-[96px]">
                      {item.description}
                    </p>

                    {/* ACTION TRIGGER */}
                    <button className="group/btn mt-8 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-blue-900 via-blue-700 to-cyan-500 px-7 py-3 text-white font-semibold shadow-[0_10px_40px_rgba(6,182,212,0.25)] hover:scale-105 transition-all duration-300 text-sm">
                      Read More
                      <ArrowRight
                        size={18}
                        className="transition-all duration-300 group-hover/btn:translate-x-1"
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* BOTTOM PAGINATION ANCHOR DEPLOYMENT */}
        <div 
          ref={observerTarget} 
          className="w-full flex justify-center items-center mt-14 min-h-[60px]"
        >
          {loadingMore && hasMore && (
            <div className="flex items-center gap-2 text-slate-500 bg-white/80 border border-slate-100 px-6 py-3 rounded-full shadow-sm backdrop-blur-md">
              <Loader2 className="animate-spin h-5 w-5 text-cyan-600" />
              <p className="text-sm font-medium">Fetching newer bulletins...</p>
            </div>
          )}
          {!hasMore && newsData.length > 0 && (
            <p className="text-xs text-slate-400 font-medium tracking-wide bg-slate-200/60 px-5 py-2.5 rounded-full">
              All official news archives synced successfully.
            </p>
          )}
        </div>

      </div>
    </main>
  );
}