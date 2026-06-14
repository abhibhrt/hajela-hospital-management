// app/gallery/page.tsx

"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import { Loader2, ImageOff, Calendar } from "lucide-react";

interface GalleryItem {
  _id: string;
  title: string;
  category: "event" | "news" | "videos";
  image_url: string;
  image_id: string;
  createdAt: string;
}

export default function GalleryPhotosPage() {
  const [images, setImages] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  // STREAM PAGINATION LAYERS
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  // Intersection checkpoint sentinel ref
  const observerTarget = useRef<HTMLDivElement | null>(null);

  // Central Core Stream Fetch Pipeline
  const fetchEventImages = useCallback(async (pageNumber: number) => {
    try {
      if (pageNumber === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError("");
      
      // Fetching records in optimized chunk blocks of 6 items matching structural grid matrix
      const response = await fetch(`/api/gallery?category=event&page=${pageNumber}&limit=6`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch event images from server.");
      }

      const data = await response.json();
      const extractedData = data.data || data;
      
      if (Array.isArray(extractedData)) {
        if (extractedData.length === 0) {
          setHasMore(false);
        } else {
          setImages((prev) => {
            const combined = pageNumber === 1 ? extractedData : [...prev, ...extractedData];
            // Pure unique reference filter layout mapping setup
            const uniqueMap = new Map();
            combined.forEach((item) => uniqueMap.set(item._id, item));
            return Array.from(uniqueMap.values());
          });

          // End sequence monitoring parameters validation checkpoint
          if (extractedData.length < 6) {
            setHasMore(false);
          }
        }
      } else {
        throw new Error("Invalid response payload structure received.");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong while loading the gallery.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // System hook baseline stream init deployment
  useEffect(() => {
    fetchEventImages(1);
  }, [fetchEventImages]);

  // ON-SCROLL OBSERVATION REGISTER CONTROLLER
  useEffect(() => {
    const target = observerTarget.current;
    if (!target || !hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchEventImages(nextPage);
        }
      },
      { threshold: 0.1, rootMargin: "250px" } // Precaches elements exactly 250px prior to interface hit limits
    );

    observer.observe(target);

    return () => {
      if (target) observer.unobserve(target);
    };
  }, [page, hasMore, loading, loadingMore, fetchEventImages]);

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
    <main className="relative pt-32 pb-24 bg-slate-50 min-h-screen overflow-hidden">
      {/* BACKGROUND GLOW */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-cyan-500/5 blur-[160px] rounded-full z-0 pointer-events-none" />

      <div className="container-custom relative z-10 px-4 max-w-7xl mx-auto">
        
        {/* HEADING SECTION */}
        <div className="text-center mb-20">
          <p className="text-cyan-600 font-semibold text-lg tracking-wider uppercase">
            Hajela Hospital Gallery
          </p>
          <h1 className="mt-4 text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight leading-none">
            Event Images
          </h1>
          <p className="mt-6 text-slate-600 text-lg max-w-2xl mx-auto leading-relaxed">
            Explore our hospital facilities, healthcare events, patient care activities, and medical excellence.
          </p>
        </div>

        {/* COMPONENT LOADING INITIAL SHELL STATE */}
        {loading && images.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-cyan-600" />
            <p className="text-slate-500 font-medium animate-pulse">Loading amazing event memories...</p>
          </div>
        )}

        {/* ERROR PANEL INDICATORS */}
        {error && images.length === 0 && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-3xl max-w-xl mx-auto text-center shadow-sm">
            <p className="font-semibold">Oops! Could not load images</p>
            <p className="text-sm mt-1 text-red-600/90">{error}</p>
          </div>
        )}

        {/* EMPTY REGISTRY STATES */}
        {images.length === 0 && !loading && !error && (
          <div className="flex flex-col items-center justify-center min-h-[300px] text-center bg-white rounded-[40px] p-10 shadow-sm border border-slate-100 max-w-lg mx-auto">
            <div className="bg-slate-100 p-4 rounded-2xl mb-4">
              <ImageOff className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">No Event Images Found</h3>
            <p className="text-slate-500 text-sm mt-2 max-w-xs">
              We haven't uploaded any photos under the "event" category yet. Please check back later!
            </p>
          </div>
        )}

        {/* GALLERY IMAGE COLLECTION MATRIX GRID */}
        {images.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {images.map((item, index) => (
              <div
                key={`${item._id}-${index}`}
                className="group relative overflow-hidden rounded-[35px] shadow-xl bg-white aspect-[4/3] border border-slate-100/60"
              >
                {/* Image Container */}
                <div className="w-full h-full overflow-hidden relative bg-slate-200">
                  {/* Shimmer Base Component Layer */}
                  {!loadedImages[item._id] && (
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 animate-pulse z-10" />
                  )}

                  <Image
                    src={getOptimizedImageUrl(item.image_url)}
                    alt={item.title || "Hospital Event Image"}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    priority={index < 3}
                    quality={80}
                    className={`object-cover transition-all duration-700 ease-out group-hover:scale-110 ${
                      loadedImages[item._id] ? "opacity-100 scale-100" : "opacity-0 scale-105"
                    }`}
                    onLoad={() => handleImageLoad(item._id)}
                  />
                  
                  {/* Info Overlay Panel */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-6 z-20">
                    <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 delay-75">
                      <h3 className="text-xl font-bold text-white line-clamp-2 drop-shadow-sm">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-2 text-cyan-300 text-xs mt-3 font-medium">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {new Date(item.createdAt).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* INFINITE SCROLL BOTTOM EDGE TARGET */}
        <div 
          ref={observerTarget} 
          className="w-full flex justify-center items-center mt-12 min-h-[60px]"
        >
          {loadingMore && hasMore && (
            <div className="flex items-center gap-2 text-slate-500 bg-white/80 border border-slate-100 px-6 py-3 rounded-full shadow-sm backdrop-blur-md">
              <Loader2 className="animate-spin h-5 w-5 text-cyan-600" />
              <p className="text-sm font-medium">Loading more captures...</p>
            </div>
          )}
          {!hasMore && images.length > 0 && (
            <p className="text-xs text-slate-400 font-medium tracking-wide bg-slate-200/60 px-5 py-2.5 rounded-full">
              End of event gallery collection log.
            </p>
          )}
        </div>

      </div>
    </main>
  );
}