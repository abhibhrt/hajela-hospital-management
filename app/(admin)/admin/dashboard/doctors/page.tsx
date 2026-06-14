"use client";

import React, { useEffect, useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { FiUser, FiActivity, FiClock, FiCalendar, FiAward, FiPlus, FiEdit2, FiTrash2, FiAlertCircle, FiCamera, FiChevronDown, FiChevronUp } from 'react-icons/fi';

interface IDoctorData {
  _id: string;
  name: string;
  slug: string;
  role: string;
  degree: string;
  experience: string;
  department: string;
  opd_timing: string;
  appointment_number: string;
  about: string;
  expertise: string[];
  image_url: string;
}

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function DoctorManagement() {
  const [doctors, setDoctors] = useState<IDoctorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Expanded Row Tracking State
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Pagination & Lazy Loading States
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isFetchingMore, setIsFetchingMore] = useState<boolean>(false);
  const LIMIT = 6; 

  // Form States
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [role, setRole] = useState('');
  const [degree, setDegree] = useState('');
  const [experience, setExperience] = useState('');
  const [department, setDepartment] = useState('');
  const [opdTiming, setOpdTiming] = useState('');
  const [appointmentNumber, setAppointmentNumber] = useState('');
  const [about, setAbout] = useState('');
  const [expertise, setExpertise] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const observer = useRef<IntersectionObserver | null>(null);

  const fetchDoctors = useCallback(async (pageNumber: number, isInitial: boolean = false) => {
    try {
      if (isInitial) setLoading(true);
      else setIsFetchingMore(true);

      const res = await fetch(`/api/doctors?page=${pageNumber}&limit=${LIMIT}`);
      if (!res.ok) throw new Error();
      const resdata = await res.json();
      const data = resdata.data || resdata;
      if (!data || data.length === 0) {
        setHasMore(false);
        if (isInitial) setDoctors([]);
        return;
      }

      if (isInitial) {
        setDoctors(data);
      } else {
        setDoctors(prev => {
          // Double fetching and repetition handler
          const existingIds = new Set(prev.map(item => item._id));
          const uniqueNewData = data.filter((item: IDoctorData) => !existingIds.has(item._id));
          return [...prev, ...uniqueNewData];
        });
      }

      if (data.length < LIMIT) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }
    } catch {
      setError("Failed to load doctors directory");
    } finally {
      setLoading(false);
      setIsFetchingMore(false);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchDoctors(1, true);
  }, [fetchDoctors]);

  const lastElementRef = useCallback((node: HTMLDivElement | null) => {
    if (loading || isFetchingMore) return;
    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => {
          const nextPage = prevPage + 1;
          fetchDoctors(nextPage, false);
          return nextPage;
        });
      }
    });

    if (node) observer.current.observe(node);
  }, [loading, isFetchingMore, hasMore, fetchDoctors]);

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setName(value);
    if (!editingId) {
      setSlug(generateSlug(value));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExpertiseToggle = (item: string) => {
    setExpertise(prev => 
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const resetForm = () => {
    setName('');
    setSlug('');
    setRole('');
    setDegree('');
    setExperience('');
    setDepartment('');
    setOpdTiming('');
    setAppointmentNumber('');
    setAbout('');
    setExpertise([]);
    setImageUrl(null);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const payload = {
      name,
      slug: slug.toLowerCase().trim() || generateSlug(name),
      role,
      degree,
      experience,
      department,
      opd_timing: opdTiming,
      appointment_number: appointmentNumber,
      about,
      expertise,
      image_url: imageUrl || "",
    };

    try {
      const url = editingId ? `/api/doctors/${editingId}` : '/api/doctors';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Operation failed");
      }

      resetForm();
      setPage(1);
      setHasMore(true);
      fetchDoctors(1, true);
    } catch (err: any) {
      setError(err.message || "Something went wrong while saving profile");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (doc: IDoctorData, e: React.MouseEvent) => {
    e.stopPropagation(); // Event bubble limit framework trigger fix
    setEditingId(doc._id);
    setName(doc.name);
    setSlug(doc.slug);
    setRole(doc.role);
    setDegree(doc.degree);
    setExperience(doc.experience);
    setDepartment(doc.department);
    setOpdTiming(doc.opd_timing);
    setAppointmentNumber(doc.appointment_number);
    setAbout(doc.about);
    setExpertise(doc.expertise || []);
    setImageUrl(doc.image_url || null);
  };

  const handleDelete = async (slug: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Event bubble limit framework trigger fix
    if (!confirm("Are you sure you want to delete this doctor?")) return;
    try {
      setError(null);
      const res = await fetch(`/api/doctors/${slug}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setPage(1);
      setHasMore(true);
      fetchDoctors(1, true);
    } catch {
      setError("Failed to delete doctor account");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-[#090b0f] text-zinc-400">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
          <p className="text-sm font-medium">Loading records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090b0f] text-zinc-100 antialiased">
      <div className="mx-auto max-w-7xl">
        
        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-md border border-rose-500/20 bg-rose-500/10 p-3.5 text-rose-400">
            <FiAlertCircle className="h-4 w-4 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          
          {/* Action Input Form Panel */}
          <div className="rounded-md border border-zinc-800/80 bg-[#11141a] p-5 h-fit max-h-[90vh] overflow-y-auto chunk-scrollbar">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              {editingId ? <FiEdit2 className="text-blue-500" /> : <FiPlus className="text-blue-500" />}
              {editingId ? 'Modify Doctor Profile' : 'Register New Doctor'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Full Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={handleNameChange} 
                  required 
                  className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-zinc-600 transition-colors"
                  placeholder="e.g. Dr. Alexander Moore"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Profile URL Identifier (Slug)</label>
                <input 
                  type="text" 
                  value={slug} 
                  onChange={(e) => setSlug(generateSlug(e.target.value))} 
                  required
                  disabled={!!editingId}
                  className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-zinc-600 transition-colors disabled:opacity-40"
                  placeholder="alexander-moore"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Designation</label>
                  <input 
                    type="text" 
                    value={role} 
                    onChange={(e) => setRole(e.target.value)} 
                    required 
                    className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-zinc-600 transition-colors"
                    placeholder="Cardiologist"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Experience</label>
                  <input 
                    type="text" 
                    value={experience} 
                    onChange={(e) => setExperience(e.target.value)} 
                    required 
                    className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-zinc-600 transition-colors"
                    placeholder="e.g. 10+ Years"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Assigned Department</label>
                <input 
                  type="text" 
                  value={department} 
                  onChange={(e) => setDepartment(e.target.value)} 
                  required 
                  className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-zinc-600 transition-colors"
                  placeholder="Cardiovascular Care Unit"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Qualifications & Degrees</label>
                <input 
                  type="text" 
                  value={degree} 
                  onChange={(e) => setDegree(e.target.value)} 
                  required
                  placeholder="e.g. MBBS, MD, FACC"
                  className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-zinc-600 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">OPD Schedule Info</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Mon-Fri | 09:00 - 13:00"
                    value={opdTiming} 
                    onChange={(e) => setOpdTiming(e.target.value)} 
                    required
                    className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-zinc-600 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Contact / Extensions</label>
                  <input 
                    type="text" 
                    placeholder="e.g. +1-555-0192"
                    value={appointmentNumber} 
                    onChange={(e) => setAppointmentNumber(e.target.value)} 
                    required
                    className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-zinc-600 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-2">Available Practice Days</label>
                <div className="flex flex-wrap gap-1.5">
                  {DAYS_OF_WEEK.map((day) => {
                    const isSelected = expertise.includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => handleExpertiseToggle(day)}
                        className={`text-xs px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                          isSelected 
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' 
                            : 'bg-[#090b0f] text-zinc-400 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {day.substring(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Professional Biography</label>
                <textarea 
                  value={about} 
                  onChange={(e) => setAbout(e.target.value)} 
                  required 
                  rows={3}
                  placeholder="Provide brief outline on medical career background..."
                  className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none resize-none placeholder-zinc-600 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Profile Image</label>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleImageChange} 
                  className="w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:medium file:bg-zinc-800 file:text-zinc-200 file:cursor-pointer hover:file:bg-zinc-700"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs py-2 px-3 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving changes...' : editingId ? 'Update Record' : 'Save Record'}
                </button>
                {editingId && (
                  <button 
                    type="button" 
                    onClick={resetForm}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-xs py-2 px-3 rounded-md transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Compact List Style View Panel */}
          <div className="lg:col-span-2">
            <div className="mb-5">
              <h1 className="text-xl font-semibold tracking-wide text-white">Medical Specialists Directory</h1>
              <p className="mt-0.5 text-xs text-zinc-400">Click a doctor row to toggle expand detailed file</p>
            </div>

            {doctors.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-zinc-800 bg-[#11141a]/50 py-12 text-center">
                <FiUser className="mx-auto h-8 w-8 text-zinc-600" />
                <h3 className="mt-3 text-xs font-medium text-zinc-400">No medical profiles discovered</h3>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {doctors.map((doc, index) => {
                    const isLastElement = doctors.length === index + 1;
                    const isExpanded = expandedId === doc._id;

                    return (
                      <div 
                        key={doc._id} 
                        ref={isLastElement ? lastElementRef : null}
                        onClick={() => toggleExpand(doc._id)}
                        className={`flex flex-col rounded-md border border-zinc-800 bg-[#11141a] transition-all hover:border-zinc-700 cursor-pointer overflow-hidden ${
                          isExpanded ? 'ring-1 ring-blue-500/30' : ''
                        }`}
                      >
                        {/* List style header item */}
                        <div className="flex items-center justify-between p-4 select-none">
                          <div className="flex items-center gap-4">
                            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-zinc-800 bg-[#090b0f] relative">
                              {doc.image_url ? (
                                <Image src={doc.image_url} alt={doc.name} fill className="object-cover" sizes="40px" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-zinc-600">
                                  <FiUser className="w-4 h-4" />
                                </div>
                              )}
                            </div>
                            <div>
                              <h3 className="font-semibold text-white text-sm sm:text-base leading-tight">{doc.name}</h3>
                              <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-0.5">
                                <span className="text-blue-400 font-medium">{doc.role}</span>
                                <span className="text-zinc-600">•</span>
                                <span>{doc.department || 'General'}</span>
                              </p>
                            </div>
                          </div>
                          <div className="text-zinc-500 bg-[#090b0f] p-1.5 rounded-md border border-zinc-800">
                            {isExpanded ? <FiChevronUp className="w-4 h-4 text-blue-500" /> : <FiChevronDown className="w-4 h-4" />}
                          </div>
                        </div>

                        {/* Extended panel details toggled here */}
                        {isExpanded && (
                          <div className="px-4 pb-4 border-t border-zinc-800/60 bg-[#141820]/40 space-y-4 pt-3">
                            <div className="flex flex-col sm:flex-row gap-4">
                              {/* Left Profile Image area inside expand */}
                              <div className="h-28 w-28 shrink-0 overflow-hidden rounded-md border border-zinc-800 bg-[#090b0f] relative mx-auto sm:mx-0">
                                {doc.image_url ? (
                                  <Image src={doc.image_url} alt={doc.name} fill className="object-cover" sizes="112px" />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-zinc-600">
                                    <FiCamera className="w-6 h-6" />
                                  </div>
                                )}
                              </div>

                              {/* Right Data Grid Info */}
                              <div className="flex-1 space-y-2">
                                <div className="text-xs text-zinc-400 bg-[#090b0f] border border-zinc-800/50 p-2.5 rounded-md">
                                  <span className="text-[10px] block font-semibold text-zinc-500 uppercase tracking-wider mb-0.5">Qualifications & Degrees</span>
                                  <span className="text-zinc-200 font-medium">{doc.degree}</span>
                                  <span className="text-zinc-500 block text-[11px] mt-1">Experience: {doc.experience}</span>
                                </div>

                                <div>
                                  <span className="text-[10px] block font-semibold text-zinc-500 uppercase tracking-wider">Biography</span>
                                  <p className="text-xs text-zinc-300 italic leading-relaxed mt-0.5">"{doc.about}"</p>
                                </div>
                              </div>
                            </div>

                            {/* Core meta timings */}
                            <div className="grid gap-2 sm:grid-cols-3 border-t border-zinc-800/40 pt-3 text-xs text-zinc-400">
                              <div className="flex items-center gap-2">
                                <FiClock className="text-zinc-500 shrink-0" />
                                <span>OPD: <strong className="text-zinc-300 font-medium">{doc.opd_timing || 'N/A'}</strong></span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FiCalendar className="text-zinc-500 shrink-0" />
                                <span className="truncate">Schedule: <strong className="text-blue-400 font-medium">{doc.expertise?.join(', ') || 'None'}</strong></span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FiAward className="text-blue-500 shrink-0" />
                                <span>Contact: <strong className="text-zinc-300 font-medium">{doc.appointment_number}</strong></span>
                              </div>
                            </div>

                            {/* Actions panel row footer inside expand layout */}
                            <div className="mt-2 flex justify-end gap-2 border-t border-zinc-800/60 pt-3">
                              <button 
                                onClick={(e) => handleEdit(doc, e)}
                                className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium py-1.5 px-3 rounded-md transition-colors cursor-pointer"
                              >
                                <FiEdit2 className="w-3 h-3" /> Edit Profile
                              </button>
                              <button 
                                onClick={(e) => handleDelete(doc.slug, e)}
                                className="flex items-center gap-1.5 bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 text-xs font-medium py-1.5 px-3 rounded-md border border-rose-900/30 transition-colors cursor-pointer"
                              >
                                <FiTrash2 className="w-3 h-3" /> Remove Record
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {isFetchingMore && (
                  <div className="flex justify-center items-center py-4 mt-4">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                    <span className="text-xs text-zinc-400 ml-2">Loading more files...</span>
                  </div>
                )}
                
                {!hasMore && doctors.length > 0 && (
                  <p className="text-center text-[11px] text-zinc-600 mt-6">All clinical specialists records have been listed</p>
                )}
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}