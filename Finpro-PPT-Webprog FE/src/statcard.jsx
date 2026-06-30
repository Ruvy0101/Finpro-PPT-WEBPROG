// StatCard.jsx
import React from 'react';

export default function StatCard({ icon, label, value, sub, color, progress }) {
  // Mapping warna untuk styling dinamis
  const cm = {
    blue:    { bg: 'bg-blue-50',    text: 'text-blue-600',    bar: 'bg-blue-500',    ring: 'ring-blue-100' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', bar: 'bg-emerald-500', ring: 'ring-emerald-100' },
    amber:   { bg: 'bg-amber-50',   text: 'text-amber-600',   bar: 'bg-amber-400',   ring: 'ring-amber-100' },
    indigo:  { bg: 'bg-indigo-50',  text: 'text-indigo-600',  bar: 'bg-indigo-500',  ring: 'ring-indigo-100' },
    slate:   { bg: 'bg-slate-100',  text: 'text-slate-600',   bar: 'bg-slate-500',   ring: 'ring-slate-100' },
  };
  
  // Gunakan warna biru sebagai fallback (default) jika prop color tidak ada
  const c = cm[color] || cm.blue;
  
  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-lg hover:shadow-slate-100 hover:-translate-y-0.5 transition-all duration-200 group cursor-default">
      
      {/* Header Card: Icon & Indikator Live */}
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 ${c.bg} ${c.text} rounded-xl group-hover:scale-110 transition-transform duration-200 ring-4 ring-transparent group-hover:${c.ring}`}>
          {icon}
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] font-bold text-slate-400 tracking-wide">Live</span>
        </div>
      </div>

      {/* Konten Utama */}
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <strong className={`text-[26px] font-black block leading-none ${c.text}`}>{value}</strong>
      
      {/* Progress Bar Dinamis (Hanya muncul jika prop 'progress' dikirim) */}
      {progress !== undefined && (
        <div className="mt-3 h-1 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className={`h-full ${c.bar} rounded-full transition-all duration-700`} 
            style={{ width: `${Math.min(progress, 100)}%` }} 
          />
        </div>
      )}
      
      {/* Sub-teks Keterangan */}
      {sub && <p className="text-[11px] text-slate-400 font-medium mt-2">{sub}</p>}
      
    </div>
  );
}