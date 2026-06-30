// PODModal.jsx
import React, { useState } from 'react';
import { Camera, X, CheckCheck, FileText, Download } from 'lucide-react';
import { fmtDateTime } from './helpers';

export default function PODModal({ record, onClose }) {
  const [zoomed, setZoomed] = useState(false);
  if (!record) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center" style={{ backgroundColor: 'rgba(2,6,23,0.75)', backdropFilter: 'blur(8px)' }} onClick={onClose}>
      <div className="relative bg-white w-[calc(100vw-32px)] max-w-2xl rounded-2xl shadow-2xl flex flex-col overflow-hidden" style={{ maxHeight: '92vh' }} onClick={e => e.stopPropagation()}>
        <div className="flex-shrink-0 bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-4 flex items-start justify-between">
          <div>
            <p className="text-emerald-200 text-[10px] font-bold uppercase tracking-widest mb-1 flex items-center gap-1.5">
              <Camera size={11} /> Bukti Pengiriman (POD)
            </p>
            <h2 className="text-white text-base font-black font-mono leading-tight">{record.id}</h2>
            <p className="text-emerald-200 text-xs font-medium mt-0.5">{record.customer} · {fmtDateTime(record.dateCompleted)}</p>
          </div>
          <button onClick={onClose} className="ml-4 flex-shrink-0 w-8 h-8 bg-white/15 hover:bg-white/25 rounded-lg flex items-center justify-center text-white transition-colors">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="p-5 space-y-4">
            <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
              <div className={`w-full overflow-hidden transition-all duration-300 ${zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`} onClick={() => setZoomed(!zoomed)} style={{ maxHeight: zoomed ? '70vh' : '280px' }}>
                <img src={record.podImageUrl} alt="Bukti" className="w-full h-full object-contain transition-transform duration-300" style={{ transform: zoomed ? 'scale(1.35)' : 'scale(1)', transformOrigin: 'center center' }} />
              </div>
              <div className="absolute bottom-3 left-3">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-600 text-white px-2.5 py-1 rounded-full shadow">
                  <CheckCheck size={10} /> Terkirim
                </span>
              </div>
            </div>

            <p className="text-[11px] text-center text-slate-400 font-medium">
              {zoomed ? 'Klik gambar untuk kembali normal' : 'Klik gambar untuk memperbesar'}
            </p>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Nomor Resi', value: record.id, mono: true },
                { label: 'Nama Penerima', value: record.customer },
                { label: 'Kurir Pengantar', value: record.courierName },
                { label: 'Tanggal Diterima', value: fmtDateTime(record.dateCompleted) },
              ].map(({ label, value, mono }) => (
                <div key={label} className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
                  <p className={`text-xs font-bold break-all ${mono ? 'font-mono text-blue-600' : 'text-slate-900'}`}>{value}</p>
                </div>
              ))}
            </div>

            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
              <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <FileText size={11} /> Catatan Kurir
              </p>
              <p className="text-sm text-emerald-800 font-medium leading-relaxed">"{record.courierNote}"</p>
            </div>
          </div>
        </div>

        <div className="flex-shrink-0 px-5 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
          <a href={record.podImageUrl} download={`POD-${record.id}.jpg`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-4 py-2.5 rounded-xl transition-all">
            <Download size={13} /> Download Bukti
          </a>
          <button onClick={onClose} className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors">
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}