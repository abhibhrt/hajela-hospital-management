"use client";

import React, { useEffect, useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { FiActivity, FiPlus, FiTrash2, FiEdit2, FiAlertCircle, FiCheck, FiCamera, FiPhone, FiClock, FiChevronDown, FiChevronUp } from 'react-icons/fi';

interface IServiceData {
  _id: string;
  name: string;
  slug: string;
  image_url: string;
  description: string;
  facilities: string[];
  timing: string;
  contact_number: string;
}

export default function ServiceManagement() {
  const [services, setServices] = useState<IServiceData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // 🔴 Accordion Expanded State tracking
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Controlled States
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [facilities, setFacilities] = useState('');
  const [timing, setTiming] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [image, setImage] = useState<string | null>(null);
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pagination states
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isFetchingMore, setIsFetchingMore] = useState<boolean>(false);
  const LIMIT = 6;

  const observer = useRef<IntersectionObserver | null>(null);

  const fetchServices = useCallback(async (pageNumber: number, isInitial: boolean = false) => {
    try {
      if (isInitial) setLoading(true);
      else setIsFetchingMore(true);

      const res = await fetch(`/api/services?page=${pageNumber}&limit=${LIMIT}`, {
        cache: "no-store"
      });
      if (!res.ok) throw new Error();
      const resdata = await res.json();
      const data = resdata.data || resdata;
      if (!data || data.length === 0) {
        setHasMore(false);
        if (isInitial) setServices([]);
        return;
      }

      if (isInitial) {
        setServices(data);
      } else {
        setServices(prev => {
          const existingIds = new Set(prev.map(item => item._id));
          const uniqueNewData = data.filter((item: IServiceData) => !existingIds.has(item._id));
          return [...prev, ...uniqueNewData];
        });
      }

      if (data.length < LIMIT) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }
    } catch {
      setError("Failed to fetch medical services from cluster database.");
    } finally {
      setLoading(false);
      setIsFetchingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchServices(1, true);
  }, [fetchServices]);

  const lastElementRef = useCallback((node: HTMLDivElement | null) => {
    if (loading || isFetchingMore) return;
    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => {
          const nextPage = prevPage + 1;
          fetchServices(nextPage, false);
          return nextPage;
        });
      }
    });

    if (node) observer.current.observe(node);
  }, [loading, isFetchingMore, hasMore, fetchServices]);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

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
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setName('');
    setSlug('');
    setDescription('');
    setFacilities('');
    setTiming('');
    setContactNumber('');
    setImage(null);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    const facilitiesArray = facilities.split(',').map(f => f.trim()).filter(Boolean);
    
    const payload = {
      name,
      slug: slug.toLowerCase().trim() || generateSlug(name),
      description,
      facilities: facilitiesArray,
      timing,
      contact_number: contactNumber,
      image_url: image || ""
    };

    try {
      const url = editingId ? `/api/services/${editingId}` : '/api/services';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error();
      
      resetForm();
      setPage(1);
      setHasMore(true);
      fetchServices(1, true);
    } catch {
      setError("Database schema synchronization operational failure.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (srv: IServiceData, e: React.MouseEvent) => {
    e.stopPropagation(); // 🔴 Collapse hone se bachane k liye bubble trigger stop kiya
    setEditingId(srv._id);
    setName(srv.name);
    setSlug(srv.slug);
    setDescription(srv.description);
    setFacilities(srv.facilities.join(', '));
    setTiming(srv.timing);
    setContactNumber(srv.contact_number);
    setImage(srv.image_url || null);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // 🔴 Collapse bubble trigger stop kiya
    if (!confirm("Are you sure you want to remove this service profile configuration?")) return;
    try {
      const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setPage(1);
      setHasMore(true);
      fetchServices(1, true);
    } catch {
      setError("Failed to execute remote data configuration deletion.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-[#090b0f] text-zinc-400">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
          <p className="text-sm font-medium">Parsing operational schema indices...</p>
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
          
          {/* Left Panel: Inputs Form */}
          <div className="rounded-md border border-zinc-800/80 bg-[#11141a] p-5 h-fit max-h-[90vh] overflow-y-auto custom-scrollbar">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              {editingId ? <FiEdit2 className="text-blue-500" /> : <FiPlus className="text-blue-500" />}
              {editingId ? 'Update System Config' : 'Register Offering'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Service Division Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={handleNameChange} 
                  required 
                  placeholder="e.g. Outpatient Diagnostics"
                  className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-zinc-700 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">URL Route Parameter Slug</label>
                <input 
                  type="text" 
                  value={slug} 
                  onChange={(e) => setSlug(generateSlug(e.target.value))} 
                  required 
                  disabled={!!editingId}
                  placeholder="outpatient-diagnostics"
                  className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none disabled:opacity-40 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Operations Window</label>
                  <input 
                    type="text" 
                    value={timing} 
                    onChange={(e) => setTiming(e.target.value)} 
                    required 
                    placeholder="e.g. 24 Hours"
                    className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-zinc-700 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Dedicated Line</label>
                  <input 
                    type="text" 
                    value={contactNumber} 
                    onChange={(e) => setContactNumber(e.target.value)} 
                    required 
                    placeholder="e.g. +1 (555) 0192"
                    className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-zinc-700 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Division Profile Overview</label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  required 
                  rows={3}
                  placeholder="Provide precise scope definition statements..."
                  className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none resize-none placeholder-zinc-700 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Integrated Core Facilities (Comma Separated)</label>
                <input 
                  type="text" 
                  value={facilities} 
                  onChange={(e) => setFacilities(e.target.value)} 
                  placeholder="Imaging, Laboratory, Rapid Assessment"
                  className="w-full rounded-md border border-zinc-800 bg-[#090b0f] p-2 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-zinc-700 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Cover Asset File</label>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleImageChange} 
                  className="w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-zinc-800 file:text-zinc-200 file:cursor-pointer hover:file:bg-zinc-700"
                />
              </div>

              {image && (
                <div className="overflow-hidden rounded-md border border-zinc-800 h-32 bg-[#090b0f] relative">
                  <Image
                    src={image}
                    alt="Upload Preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs py-2 px-3 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Syncing...' : editingId ? 'Apply Patch' : 'Publish Asset'}
                </button>
                {editingId && (
                  <button 
                    type="button" 
                    onClick={resetForm}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-xs py-2 px-3 rounded-md transition-colors cursor-pointer"
                  >
                    Abort
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Right Panel: Accordion List Style Layout (Same as Doctor Theme) */}
          <div className="lg:col-span-2">
            <div className="mb-5">
              <h1 className="text-xl font-semibold tracking-wide text-white">Clinical Offerings & Facilities</h1>
              <p className="mt-0.5 text-xs text-zinc-400">Click a service row to toggle expand detailed file</p>
            </div>

            {services.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-zinc-800 bg-[#11141a]/50 py-12 text-center">
                <FiActivity className="mx-auto h-8 w-8 text-zinc-600" />
                <h3 className="mt-3 text-xs font-medium text-zinc-400">No medical services registered inside system database</h3>
              </div>
            ) : (
              <div className="space-y-3">
                {services.map((srv, idx) => {
                  const isLastElement = services.length === idx + 1;
                  const isExpanded = expandedId === srv._id;

                  return (
                    <div 
                      key={srv._id} 
                      ref={isLastElement ? lastElementRef : null}
                      onClick={() => toggleExpand(srv._id)}
                      className={`flex flex-col rounded-md border border-zinc-800 bg-[#11141a] transition-all hover:border-zinc-700 cursor-pointer overflow-hidden ${
                        isExpanded ? 'ring-1 ring-blue-500/30' : ''
                      }`}
                    >
                      {/* 🔴 Compact Row Header */}
                      <div className="flex items-center justify-between p-4 select-none">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md border border-zinc-800 bg-[#090b0f] relative">
                            {srv.image_url ? (
                              <Image src={srv.image_url} alt={srv.name} fill className="object-cover" sizes="40px" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-zinc-600">
                                <FiCamera className="w-4 h-4" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-semibold text-white text-sm sm:text-base leading-tight truncate">{srv.name}</h3>
                            <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-0.5 font-mono">
                              <span className="text-blue-400">/{srv.slug}</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-zinc-500 bg-[#090b0f] p-1.5 rounded-md border border-zinc-800 shrink-0 ml-2">
                          {isExpanded ? <FiChevronUp className="w-4 h-4 text-blue-500" /> : <FiChevronDown className="w-4 h-4" />}
                        </div>
                      </div>

                      {/* 🔴 Extended Content Panel toggles on Click */}
                      {isExpanded && (
                        <div className="px-4 pb-4 border-t border-zinc-800/60 bg-[#141820]/40 space-y-4 pt-4">
                          <div className="flex flex-col sm:flex-row gap-4">
                            
                            {/* Detailed Cover Asset display inside expand panel */}
                            <div className="h-28 w-40 shrink-0 overflow-hidden rounded-md border border-zinc-800 bg-[#090b0f] relative mx-auto sm:mx-0">
                              {srv.image_url ? (
                                <Image src={srv.image_url} alt={srv.name} fill className="object-cover" sizes="160px" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-zinc-600">
                                  <FiCamera className="w-6 h-6" />
                                </div>
                              )}
                            </div>

                            {/* Info & Core Facilities flow */}
                            <div className="flex-1 space-y-3 min-w-0">
                              <div>
                                <span className="text-[10px] block font-semibold text-zinc-500 uppercase tracking-wider">Division Profile Overview</span>
                                <p className="text-xs text-zinc-300 italic leading-relaxed mt-0.5">"{srv.description}"</p>
                              </div>

                              {srv.facilities && srv.facilities.length > 0 && (
                                <div>
                                  <span className="text-[10px] block font-semibold text-zinc-500 uppercase tracking-wider mb-1">Integrated Core Facilities</span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {srv.facilities.map((feat, i) => (
                                      <div key={i} className="flex items-center gap-1 bg-[#090b0f] text-[10px] text-zinc-300 px-2 py-0.5 rounded border border-zinc-800/80">
                                        <FiCheck className="text-blue-400 text-[9px]" />
                                        <span>{feat}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Operational metadata bar */}
                          <div className="grid gap-2 sm:grid-cols-2 border-t border-zinc-800/40 pt-3 text-xs text-zinc-400">
                            <div className="flex items-center gap-2">
                              <FiClock className="text-zinc-500 shrink-0" />
                              <span>Operations Window: <strong className="text-zinc-200 font-medium">{srv.timing || '24 Hours'}</strong></span>
                            </div>
                            <div className="flex items-center gap-2 sm:justify-end">
                              <FiPhone className="text-zinc-500 shrink-0" />
                              <span>Dedicated Line: <strong className="text-blue-400 font-medium">{srv.contact_number}</strong></span>
                            </div>
                          </div>

                          {/* Control Trigger buttons footer */}
                          <div className="mt-2 flex justify-end gap-2 border-t border-zinc-800/60 pt-3">
                            <button 
                              onClick={(e) => handleEdit(srv, e)}
                              className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium py-1.5 px-3 rounded-md transition-colors cursor-pointer"
                            >
                              <FiEdit2 className="w-3 h-3" /> Update Config
                            </button>
                            <button 
                              onClick={(e) => handleDelete(srv._id, e)}
                              className="flex items-center gap-1.5 bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 text-xs font-medium py-1.5 px-3 rounded-md border border-rose-900/30 transition-colors cursor-pointer"
                            >
                              <FiTrash2 className="w-3 h-3" /> Decom Asset
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Processing State Loader */}
                {isFetchingMore && (
                  <div className="flex justify-center items-center py-4 mt-4">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                    <span className="text-xs text-zinc-400 ml-2">Mapping secondary cluster sets...</span>
                  </div>
                )}

                {!hasMore && services.length > 0 && (
                  <p className="text-center text-[11px] text-zinc-600 mt-6">All clinical config targets processed</p>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}