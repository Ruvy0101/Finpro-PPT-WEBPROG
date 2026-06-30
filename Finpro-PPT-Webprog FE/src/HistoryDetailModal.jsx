// HistoryDetailModal.jsx
import React from 'react';
import { Package, ClipboardList, Users, Truck, CheckCircle2, History, X, Clock } from 'lucide-react';
import { fmtDate, fmtDateTime } from './helpers';

export default function HistoryDetailModal({ record, onClose }) {
  if (!record) return null;

  const timeline = [
    { label: 'Paket Dibuat', desc: `Manifes diterima di ${record.origin}`, date: record.dateCreated, done: true, icon: <Package size={13} className="text-white" /> },
    { label: 'Diproses di Hub', desc: 'Diverifikasi oleh admin Hub Denpasar Central', date: record.dateProcessed, done: !!record.dateProcessed, icon: <ClipboardList size={13} className="text-white" /> },
    { label: 'Dibagikan ke Kurir', desc: `Ditugaskan kepada ${record.courierName} — Zona ${record.courierZone}`, date: record.dateAssigned, done: !!record.dateAssigned, icon: <Users size={13} className="text-white" /> },
    { label: 'Sedang Diantar', desc: `Kurir berangkat menuju ${record.destination}`, date: record.dateDelivering, done: !!record.dateDelivering, icon: <Truck size={13} className="text-white" /> },
    { label: 'Terkirim', desc: `Diterima penerima — ${record.courierNote}`, date: record.dateCompleted, done: !!record.dateCompleted, icon: <CheckCircle2 size={13} className="text-white" /> },
  ];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center" style={{ backgroundColor: 'rgba(2,6,23,0.70)', backdropFilter: 'blur(8px)' }} onClick={onClose}>
      <div className="relative bg-white w-[calc(100vw-32px)] max-w-lg rounded-2xl shadow-2xl flex flex-col overflow-hidden" style={{ maxHeight: '92vh' }} onClick={e => e.stopPropagation()}>
        <div className="flex-shrink-0 bg-gradient-to-r from-slate-900 to-blue-900 px-6 py-5 flex justify-between items-start">
          <div>
            <p className="text-blue-300 text-[10px] font-bold uppercase tracking-widest mb-1 flex items-center gap-1.5">
              <History size={11} /> Riwayat Pengiriman Lengkap
            </p>
            <h2 className="text-white text-base font-black font-mono">{record.id}</h2>
            <p className="text-slate-400 text-xs font-medium mt-0.5">{record.customer} · {record.item}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center text-white transition-colors flex-shrink-0 ml-4">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-6">
          <div className="relative">
            <div className="absolute left-[19px] top-6 bottom-6 w-px bg-slate-100" />
            <div className="space-y-1">
              {timeline.map((step, i) => (
                <div key={i} className="flex items-start gap-4 relative py-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm border-2 border-white transition-all z-10 ${step.done ? 'bg-blue-600 shadow-blue-200/60' : 'bg-slate-100'}`}>
                    {step.done ? step.icon : <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />}
                  </div>
                  <div className={`flex-1 pt-1.5 pb-1 ${!step.done ? 'opacity-35' : ''}`}>
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-bold ${step.done ? 'text-slate-900' : 'text-slate-400'}`}>{step.label}</p>
                      {step.done && <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">✓ Selesai</span>}
                    </div>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 leading-relaxed">{step.desc}</p>
                    {step.done && <p className="text-[11px] text-slate-400 font-medium mt-1.5 flex items-center gap-1"><Clock size={9} /> {fmtDateTime(step.date)}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 bg-slate-50 border border-slate-100 rounded-xl p-4 grid grid-cols-2 gap-3 text-xs">
            <div><p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Tujuan Akhir</p><p className="font-bold text-slate-800 leading-snug">{record.destination}</p></div>
            <div><p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Berat Paket</p><p className="font-bold text-slate-800">{record.weight}</p></div>
            <div><p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Kurir</p><p className="font-bold text-slate-800">{record.courierName}</p><p className="text-[10px] text-slate-400 font-medium mt-0.5">{record.courierZone}</p></div>
            <div><p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Tanggal Selesai</p><p className="font-bold text-slate-800">{fmtDate(record.dateCompleted)}</p></div>
          </div>
        </div>

        <div className="flex-shrink-0 px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button onClick={onClose} className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors">Tutup</button>
        </div>
      </div>
    </div>
  );
}