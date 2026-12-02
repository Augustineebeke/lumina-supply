import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center mb-6 shadow-md">
        <Compass className="w-7 h-7 text-indigo-400" />
      </div>

      <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2">
        404 — Page Not Found
      </span>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight max-w-md">
        We couldn&apos;t locate that item or page
      </h1>
      <p className="text-sm text-slate-500 mt-3 max-w-md leading-relaxed">
        The product may have been discontinued or the link may have changed. Explore our live catalog to find the latest gear.
      </p>

      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-6 py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-600/20"
      >
        <ArrowLeft className="w-4 h-4" /> Return to Storefront
      </Link>
    </div>
  );
}