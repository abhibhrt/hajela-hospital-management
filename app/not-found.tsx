import Link from 'next/link';
import { HeartPulse, Home, Phone, Calendar } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-xl text-center space-y-8 bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-slate-100">
        
        {/* Hospital Branding / Icon */}
        <div className="flex justify-center">
          <div className="p-4 bg-teal-50 rounded-full animate-pulse">
            <HeartPulse className="w-16 h-16 text-teal-600" />
          </div>
        </div>

        {/* Error Message */}
        <div className="space-y-3">
          <h1 className="text-4xl font-bold text-slate-800 tracking-tight">
            Page Not Found
          </h1>
          <p className="text-xl font-semibold text-teal-600">
            Hajela Hospital & Research Centre
          </p>
          <p className="text-slate-500 max-w-md mx-auto">
            We sorry, but the page you are looking for doesn't exist or has been moved. Feel free to navigate back to our main services.
          </p>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <Link 
            href="/"
            className="inline-flex items-center justify-center space-x-2 bg-teal-600 hover:bg-teal-700 text-white font-medium px-6 py-3 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md w-full sm:w-auto"
          >
            <Home className="w-4 h-4" />
            <span>Return to Homepage</span>
          </Link>
        </div>

      </div>

      {/* Footer Note */}
      <p className="text-xs text-slate-400 mt-8">
        © {new Date().getFullYear()} Hajela Hospital. All rights reserved.
      </p>
    </div>
  );
}