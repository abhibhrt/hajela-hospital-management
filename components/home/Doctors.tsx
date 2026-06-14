"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { ChevronRight } from "lucide-react";
import "swiper/css";

interface Doctor {
  _id: string;
  slug: string;
  name: string;
  role: string;
  degree: string;
  experience: string;
  image_url: string;
}

export default function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch("/api/doctors?limit=50");
        const result = await res.json();
        const extractedData = result.data || result;
        if (Array.isArray(extractedData)) {
          setDoctors(extractedData);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const handleImageLoad = (id: string) => {
    setLoadedImages(prev => ({ ...prev, [id]: true }));
  };

  const getOptimizedImageUrl = (url: string) => {
    if (url?.includes('cloudinary')) {
      return url.replace('/upload/', '/upload/q_auto,f_auto,w_600,c_limit/');
    }
    return url;
  };

  if (loading) {
    return (
      <section className="relative py-24 lg:py-28 bg-gradient-to-b from-white via-slate-50 to-white overflow-hidden">
        <div className="container-custom text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto"></div>
          <p className="mt-4 text-slate-500">Loading specialists...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative py-24 lg:py-28 bg-gradient-to-b from-white via-slate-50 to-white overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-blue-100/30 blur-[140px] rounded-full"></div>

      <div className="container-custom relative z-10">
        
        <div className="text-center mb-16 lg:mb-20">
          <p className="text-cyan-600 uppercase tracking-[4px] font-bold text-sm mb-4">
            Medical Specialists
          </p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 leading-tight">
            Trusted
            <span className="bg-gradient-to-r from-cyan-500 to-blue-700 bg-clip-text text-transparent">
              {" "}Medical Specialists
            </span>
          </h2>
          <p className="mt-6 max-w-3xl mx-auto text-slate-500 leading-relaxed text-sm md:text-base">
            Our experienced doctors provide advanced, compassionate and patient-focused healthcare with world-class treatment standards.
          </p>
        </div>

        <Swiper
          modules={[Autoplay]}
          spaceBetween={28}
          loop={true}
          speed={900}
          autoplay={{
            delay: 2200,
            disableOnInteraction: false,
          }}
          breakpoints={{
            0: { slidesPerView: 1.1 },
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
            1280: { slidesPerView: 4 },
          }}
        >
          {doctors.map((doctor, index) => (
            <SwiperSlide key={doctor._id}>
              <div className="group h-full bg-white rounded-[30px] border border-slate-200/80 overflow-hidden shadow-[0_10px_40px_rgba(15,23,42,0.06)] hover:shadow-[0_20px_60px_rgba(15,23,42,0.10)] hover:-translate-y-1 transition-all duration-500">
                
                <div className="relative h-[380px] sm:h-[420px] overflow-hidden bg-slate-200">
                  {!loadedImages[doctor._id] && (
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 animate-pulse" />
                  )}
                  
                  <Image
                    src={getOptimizedImageUrl(doctor.image_url)}
                    alt={doctor.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    className={`
                      object-cover
                      object-top
                      transition-all duration-700
                      ${loadedImages[doctor._id] ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}
                      group-hover:scale-[1.02]
                    `}
                    onLoad={() => handleImageLoad(doctor._id)}
                    priority={index < 4}
                    quality={85}
                  />
                </div>

                <div className="p-6 lg:p-7">
                  <div className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-cyan-50 text-cyan-700 text-sm font-bold border border-cyan-100">
                    {doctor.experience}
                  </div>

                  <h3 className="mt-5 text-2xl font-black text-slate-900 leading-snug">
                    {doctor.name}
                  </h3>

                  <p className="mt-2 text-cyan-700 font-semibold text-base">
                    {doctor.role}
                  </p>

                  <p className="mt-3 text-slate-500 text-sm leading-relaxed min-h-[52px]">
                    {doctor.degree}
                  </p>

                  <div className="mt-5 w-16 h-[3px] rounded-full bg-gradient-to-r from-cyan-500 to-blue-700"></div>

                  <Link
                    href={`/doctors/${doctor.slug}`}
                    className="mt-7 inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-cyan-600 hover:text-white hover:border-cyan-600 transition-all duration-300"
                  >
                    View Profile
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <div className="flex justify-center mt-16">
          <Link
            href="/doctors"
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-700 text-white px-9 py-4 rounded-2xl font-bold shadow-lg hover:scale-105 transition-all duration-300"
          >
            View All Doctors
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}