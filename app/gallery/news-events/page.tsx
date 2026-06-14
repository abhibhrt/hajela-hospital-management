// app/news/page.tsx

"use client";

import { useEffect, useState } from "react";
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
  const [error, setError] = useState<string | null>(null);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch("/api/gallery?category=news"); 
        
        if (!response.ok) {
          throw new Error("Failed to fetch news updates");
        }
        
        const data = await response.json();
        
        // Safety layout extractor layer to normalize array collection responses
        const extractedData = data.data || data;
        if (Array.isArray(extractedData)) {
          setNewsData(extractedData);
        } else {
          throw new Error("Invalid response format received from server.");
        }
      } catch (err: any) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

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

        {/* LOADING STATE */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
            <p className="text-slate-500 text-sm font-medium">Loading latest news...</p>
          </div>
        )}

        {/* ERROR STATE */}
        {error && (
          <div className="text-center py-12 bg-red-50 rounded-[32px] border border-red-100 max-w-2xl mx-auto p-8 mb-12">
            <p className="text-red-600 font-semibold text-lg">Error Loading Updates</p>
            <p className="text-red-500 text-sm mt-1">{error}</p>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && newsData.length === 0 && (
          <div className="text-center py-20 text-slate-500 font-medium">
            No news updates available at the moment.
          </div>
        )}

        {/* NEWS GRID */}
        {!loading && !error && newsData.length > 0 && (
          <div className="grid md:grid-cols-2 gap-10">
            {newsData.map((item, index) => {
              const Icon = getIcon(item.iconType);

              return (
                <div
                  key={item._id}
                  className="group relative overflow-hidden rounded-[38px] border border-white/20 bg-white/70 backdrop-blur-2xl shadow-[0_15px_60px_rgba(15,23,42,0.08)] hover:-translate-y-4 hover:shadow-[0_25px_80px_rgba(6,182,212,0.18)] transition-all duration-700"
                >
                  {/* IMAGE HANDLER WITH WRAPPER MIGRATION */}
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
                    <h2 className="mt-6 text-2xl lg:text-3xl font-black text-slate-900 leading-snug group-hover:text-cyan-600 transition-colors duration-300 line-clamp-2">
                      {item.title}
                    </h2>

                    {/* DESCRIPTION */}
                    <p className="mt-5 text-slate-600 leading-relaxed text-sm sm:text-base line-clamp-4">
                      {item.description}
                    </p>

                    {/* ACTION TRIGGER */}
                    <button className="group/btn mt-8 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-blue-900 via-blue-700 to-cyan-500 px-7 py-3 text-white font-semibold shadow-[0_10px_40px_rgba(6,182,212,0.25)] hover:scale-105 transition-all duration-300">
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
      </div>
    </main>
  );
}