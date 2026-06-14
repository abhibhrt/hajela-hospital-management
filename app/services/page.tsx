// app/services/page.tsx

"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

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
  const [error, setError] = useState<string | null>(null);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    async function fetchServices() {
      try {
        const res = await fetch("/api/services");
        if (!res.ok) throw new Error("Failed to fetch data from API");
        const data = await res.json();
        
        // Ensure data layout matches expected array format
        const extractedData = data.data || data;
        if (Array.isArray(extractedData)) {
          setServices(extractedData);
        } else {
          throw new Error("Invalid response format from API");
        }
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    }
    fetchServices();
  }, []);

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

        {/* LOADING STATE */}
        {loading && (
          <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
            <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
            <p className="text-slate-500 font-medium">
              Loading hospital services...
            </p>
          </div>
        )}

        {/* ERROR STATE */}
        {error && (
          <div className="text-center py-12 bg-red-50 rounded-[32px] border border-red-100 max-w-2xl mx-auto p-8">
            <p className="text-red-600 font-semibold text-lg">
              Error loading data
            </p>
            <p className="text-red-500 text-sm mt-1">
              {error}
            </p>
          </div>
        )}

        {/* SERVICES GRID */}
        {!loading && !error && (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Link
                key={service._id}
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
                  <h2 className="text-2xl font-black text-slate-900 group-hover:text-cyan-600 transition-colors duration-300">
                    {service.name}
                  </h2>
                  
                  <p className="mt-4 text-slate-600 leading-relaxed line-clamp-4 flex-1">
                    {service.description}
                  </p>
                  
                  <div className="mt-6 inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-700 px-5 py-3 text-white font-semibold self-start hover:scale-[1.02] transition-transform duration-300">
                    View Details
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}