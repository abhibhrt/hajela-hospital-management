// app/gallery-videos/page.tsx

"use client";

import { useEffect, useState } from "react";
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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch("/api/gallery?category=videos");

        if (!response.ok) {
          throw new Error("Failed to fetch media assets from cluster");
        }

        const data = await response.json();
        
        // Safety wrapper layer to correctly extract formatted list structures
        const extractedData = data.data || data;
        if (Array.isArray(extractedData)) {
          setVideos(extractedData);
        } else {
          throw new Error("Invalid format layout received from API");
        }
      } catch (err: any) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  return (
    <main className="relative pt-32 pb-24 bg-slate-50 min-h-screen overflow-hidden">
      {/* BACKGROUND DECORATIVE GLOW */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-cyan-500/5 blur-[160px] rounded-full z-0 pointer-events-none" />

      <div className="container-custom relative z-10 px-4 max-w-7xl mx-auto">
        
        {/* HEADING SECTION */}
        <div className="text-center mb-20">
          <p className="text-cyan-600 font-semibold text-lg tracking-wider uppercase">
            Hajela Hospital Media
          </p>

          <h1 className="mt-4 text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight">
            Video Gallery
          </h1>

          <p className="mt-6 text-slate-600 text-lg max-w-2xl mx-auto leading-relaxed">
            Explore our hospital facilities, healthcare services, advanced
            treatment technology, and patient care videos.
          </p>
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
            <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
            <p className="text-slate-500 text-sm font-medium">Loading gallery videos...</p>
          </div>
        )}

        {/* ERROR STATE */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-3xl max-w-xl mx-auto text-center shadow-sm mb-12">
            <p className="font-semibold">Oops! System Error</p>
            <p className="text-sm mt-1 text-red-600/90">{error}</p>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && videos.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[300px] text-center bg-white rounded-[40px] p-10 shadow-sm border border-slate-100 max-w-lg mx-auto">
            <div className="bg-slate-100 p-4 rounded-2xl mb-4">
              <VideoOff className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">No Streaming Media Found</h3>
            <p className="text-slate-500 text-sm mt-2 max-w-xs">
              We haven't uploaded any video archives to this section yet. Please check back later!
            </p>
          </div>
        )}

        {/* VIDEO GRID */}
        {!loading && !error && videos.length > 0 && (
          <div className="grid md:grid-cols-2 gap-10">
            {videos.map((item) => (
              <div
                key={item._id}
                className="group bg-slate-950 rounded-[35px] overflow-hidden shadow-xl border border-slate-900 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500"
              >
                {/* VIDEO CONTROLLER WITH PRELOAD BLOCKING */}
                <div className="relative w-full h-[260px] sm:h-[320px] lg:h-[340px] bg-black">
                  <video
                    controls
                    preload="none"
                    className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500"
                  >
                    <source src={item.image_url} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>

                {/* MATERIAL TEXT BANNER CONTENT */}
                <div className="p-8 bg-slate-950">
                  <h2 className="text-xl lg:text-2xl font-bold text-white leading-snug group-hover:text-cyan-400 transition-colors duration-300 line-clamp-2">
                    {item.title}
                  </h2>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}