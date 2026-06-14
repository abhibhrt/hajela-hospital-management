// app/gallery-videos/page.tsx

"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Loader2, VideoOff } from "lucide-react";

interface VideoItem {
  _id: string;
  title: string;
  image_url: string;
  category: string;
}

export default function GalleryVideosPage() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // PAGINATION CONTROLLERS
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const observerTarget = useRef<HTMLDivElement | null>(null);

  const fetchVideos = useCallback(async (pageNumber: number) => {
    try {
      if (pageNumber === 1) setLoading(true);
      else setLoadingMore(true);
      
      setError(null);
      
      // Streaming media in chunks of 4 to manage heavy browser overhead
      const response = await fetch(`/api/gallery?category=videos&page=${pageNumber}&limit=4`);

      if (!response.ok) {
        throw new Error("Failed to fetch media assets from cluster");
      }

      const data = await response.json();
      const extractedData = data.data || data;
      
      if (Array.isArray(extractedData)) {
        if (extractedData.length === 0) {
          setHasMore(false);
        } else {
          setVideos((prev) => {
            const combined = pageNumber === 1 ? extractedData : [...prev, ...extractedData];
            const uniqueMap = new Map();
            combined.forEach((item) => uniqueMap.set(item._id, item));
            return Array.from(uniqueMap.values());
          });
          
          if (extractedData.length < 4) setHasMore(false);
        }
      } else {
        throw new Error("Invalid format layout received from API");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos(1);
  }, [fetchVideos]);

  // ON-SCROLL OBSERVATION REGISTER
  useEffect(() => {
    const target = observerTarget.current;
    if (!target || !hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchVideos(nextPage);
        }
      },
      { threshold: 0.1, rootMargin: "300px" } // Early trigger to avoid visual stutter
    );

    observer.observe(target);
    return () => { if (target) observer.unobserve(target); };
  }, [page, hasMore, loading, loadingMore, fetchVideos]);

  return (
    <main className="relative pt-32 pb-24 bg-slate-50 min-h-screen overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-cyan-500/5 blur-[160px] rounded-full z-0 pointer-events-none" />

      <div className="container-custom relative z-10 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <p className="text-cyan-600 font-semibold text-lg tracking-wider uppercase">Hajela Hospital Media</p>
          <h1 className="mt-4 text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight">Video Gallery</h1>
          <p className="mt-6 text-slate-600 text-lg max-w-2xl mx-auto leading-relaxed">
            Explore our hospital facilities, healthcare services, advanced treatment technology, and patient care videos.
          </p>
        </div>

        {loading && videos.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
            <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
            <p className="text-slate-500 text-sm font-medium">Syncing video archive...</p>
          </div>
        )}

        {videos.length > 0 && (
          <div className="grid md:grid-cols-2 gap-10">
            {videos.map((item) => (
              <div key={item._id} className="group bg-slate-950 rounded-[35px] overflow-hidden shadow-xl border border-slate-900 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500">
                <div className="relative w-full h-[260px] sm:h-[320px] lg:h-[340px] bg-black">
                  <video
                    controls
                    preload="metadata" // Only metadata to save initial bandwidth
                    className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500"
                  >
                    <source src={item.image_url} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
                <div className="p-8 bg-slate-950">
                  <h2 className="text-xl lg:text-2xl font-bold text-white leading-snug group-hover:text-cyan-400 transition-colors duration-300 line-clamp-2">
                    {item.title}
                  </h2>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* BOTTOM PAGINATION ANCHOR */}
        <div ref={observerTarget} className="w-full flex justify-center items-center mt-12 min-h-[60px]">
          {loadingMore && hasMore && (
            <div className="flex items-center gap-2 text-slate-500 bg-white/80 border border-slate-100 px-6 py-3 rounded-full shadow-sm backdrop-blur-md">
              <Loader2 className="animate-spin h-5 w-5 text-cyan-600" />
              <p className="text-sm font-medium">Fetching more archives...</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}