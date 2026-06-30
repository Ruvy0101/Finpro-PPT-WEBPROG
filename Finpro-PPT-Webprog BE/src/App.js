import React, { useState, useMemo } from 'react';
import bgHomepage from './background2.png';
import logoTiki from './logotiki.png';
import {
  Package, MapPin, Search, LogOut, X,
  AlertTriangle, CreditCard, ArrowRight, Mail,
  UserCog, Lock, Clock, CheckCircle2, UserPlus,
  Map, Edit3, LayoutDashboard, ClipboardList,
  Users, Trash2, Truck, Zap, Info, ShieldCheck, Activity,
  Eye, CheckSquare, Square, BarChart2, TrendingUp,
  History, Camera, Download, ZoomIn, Filter, Calendar,
  ChevronDown, FileText, CheckCheck
} from 'lucide-react';

// ─── DATA ────────────────────────────────────────────────────────────────────
const initialPackagesBali = [
  { id: 'TIKI-DPS-001', customer: 'Budi Santoso', item: 'Dokumen Kontrak', status: 'Pending di Hub', origin: 'Cabang Teuku Umar', destination: 'Jl. Gunung Soputan No. 42', weight: '0.5 Kg', courierId: null, eta: 'Hari ini, 14:00 WITA' },
  { id: 'TIKI-DPS-002', customer: 'Siti Rahma', item: 'Pakaian & Tekstil', status: 'Dalam Perjalanan', origin: 'Cabang Renon', destination: 'Jl. Raya Kuta No. 88', weight: '2.5 Kg', courierId: 1, eta: 'Hari ini, 16:30 WITA' },
  { id: 'TIKI-DPS-003', customer: 'Joko Anwar', item: 'Suku Cadang Motor', status: 'Selesai', origin: 'Cabang Gatot Subroto', destination: 'Jl. Nangka Selatan No. 45', weight: '5.0 Kg', courierId: 2, eta: 'Terkirim' },
  { id: 'TIKI-DPS-004', customer: 'Gede Putra', item: 'Kopi Bali 1Kg', status: 'Pending di Hub', origin: 'Cabang Teuku Umar', destination: 'Jl. Sunset Road No. 12', weight: '1.0 Kg', courierId: null, eta: 'Menunggu Driver' },
  { id: 'TIKI-DPS-005', customer: 'Ni Made Ayu', item: 'Kosmetik', status: 'Pending di Hub', origin: 'Cabang Renon', destination: 'Jl. Danau Tamblingan No. 5', weight: '0.8 Kg', courierId: null, eta: 'Menunggu Driver' },
  { id: 'TIKI-DPS-006', customer: 'Komang Arta', item: 'Laptop', status: 'Pending di Hub', origin: 'Cabang Renon', destination: 'Jl. Mahendradatta No. 15', weight: '2 Kg', courierId: null, eta: 'Menunggu Driver' },
  { id: 'TIKI-DPS-007', customer: 'Putu Ganesha', item: 'Mouse Gaming', status: 'Pending di Hub', origin: 'Cabang Teuku Umar', destination: 'Jl. Imam Bonjol No. 10', weight: '0.5 Kg', courierId: null, eta: 'Menunggu Driver' },
  { id: 'TIKI-DPS-008', customer: 'Ayu Lestari', item: 'Tas Wanita', status: 'Dalam Perjalanan', origin: 'Cabang Renon', destination: 'Jl. Tukad Badung No. 8', weight: '1 Kg', courierId: 3, eta: 'Hari Ini' },
  { id: 'TIKI-DPS-009', customer: 'Dewa Agung', item: 'Helm Motor', status: 'Pending di Hub', origin: 'Cabang Gatsu', destination: 'Jl. Pulau Kawe No. 3', weight: '2 Kg', courierId: null, eta: 'Menunggu Driver' },
  { id: 'TIKI-DPS-010', customer: 'Kadek Yoga', item: 'Printer', status: 'Pending di Hub', origin: 'Cabang Teuku Umar', destination: 'Jl. Gunung Agung No. 11', weight: '4 Kg', courierId: null, eta: 'Menunggu Driver' },
  { id: 'TIKI-DPS-011', customer: 'Wulan Sari', item: 'Sepatu', status: 'Pending di Hub', origin: 'Cabang Renon', destination: 'Jl. Dewi Sri No. 19', weight: '1 Kg', courierId: null, eta: 'Menunggu Driver' },
  { id: 'TIKI-DPS-012', customer: 'Rama Saputra', item: 'Keyboard', status: 'Pending di Hub', origin: 'Cabang Gatsu', destination: 'Jl. Pulau Serangan No. 9', weight: '0.8 Kg', courierId: null, eta: 'Menunggu Driver' },
  { id: 'TIKI-DPS-013', customer: 'Made Wirawan', item: 'Monitor 24"', status: 'Dalam Perjalanan', origin: 'Cabang Teuku Umar', destination: 'Jl. Teuku Umar Barat No. 55', weight: '3 Kg', courierId: 4, eta: 'Hari Ini' },
  { id: 'TIKI-DPS-014', customer: 'Luh Cempaka', item: 'Parfum', status: 'Pending di Hub', origin: 'Cabang Renon', destination: 'Jl. Hayam Wuruk No. 17', weight: '0.5 Kg', courierId: null, eta: 'Menunggu Driver' },
  { id: 'TIKI-DPS-015', customer: 'Bagus Mahendra', item: 'Smartphone', status: 'Pending di Hub', origin: 'Cabang Gatsu', destination: 'Jl. Ahmad Yani No. 25', weight: '1 Kg', courierId: null, eta: 'Menunggu Driver' },
];

const initialCouriersBali = [
  { id: 1, name: 'Umar Syahdat', phone: '08123456789', status: 'Aktif', zone: 'Kuta', target: 25 },
  { id: 2, name: 'Imron', phone: '08771234567', status: 'Aktif', zone: 'Gatsu', target: 30 },
  { id: 3, name: 'Rifai', phone: '08529876543', status: 'Aktif', zone: 'Denpasar Barat', target: 20 },
  { id: 4, name: 'Kursis', phone: '08111111111', status: 'Aktif', zone: 'Sanur', target: 20 },
  { id: 5, name: 'Tono', phone: '08222222222', status: 'Aktif', zone: 'Renon', target: 25 },
  { id: 6, name: 'Ari', phone: '08333333333', status: 'Aktif', zone: 'Jimbaran', target: 15 },
  { id: 7, name: 'Ridwan', phone: '08444444444', status: 'Aktif', zone: 'Nusa Dua', target: 15 },
  { id: 8, name: 'Rudy', phone: '08555555555', status: 'Aktif', zone: 'Denpasar Timur', target: 20 },
  { id: 9, name: 'Winardi', phone: '08666666666', status: 'Aktif', zone: 'Denpasar Selatan', target: 25 },
  { id: 10, name: 'Budi', phone: '08777777777', status: 'Aktif', zone: 'Legian', target: 15 },
];

const generateHistory = () => [
  { id: 'TIKI-DPS-003', customer: 'Joko Anwar', customerPhone: '08561234567', item: 'Suku Cadang Motor', origin: 'Cabang Gatot Subroto', destination: 'Jl. Nangka Selatan No. 45, Denpasar', weight: '5.0 Kg', courierId: 2, courierName: 'Imron', courierZone: 'Gatsu', dateCreated: '2026-06-08T08:00:00', dateProcessed: '2026-06-08T09:15:00', dateAssigned: '2026-06-08T10:00:00', dateDelivering: '2026-06-09T08:30:00', dateCompleted: '2026-06-09T14:22:00', status: 'Selesai', courierNote: 'Diserahkan kepada penerima langsung. Kondisi paket baik.', podImageUrl: 'https://placehold.co/800x500/dcfce7/16a34a?text=✓+Bukti+Pengiriman+TIKI' },
  { id: 'TIKI-DPS-H01', customer: 'Kadek Suardika', customerPhone: '08129876543', item: 'Buku & Alat Tulis', origin: 'Cabang Renon', destination: 'Jl. Kamboja No. 12, Sanur', weight: '2.0 Kg', courierId: 4, courierName: 'Kursis', courierZone: 'Sanur', dateCreated: '2026-06-08T07:30:00', dateProcessed: '2026-06-08T08:45:00', dateAssigned: '2026-06-08T09:30:00', dateDelivering: '2026-06-08T10:00:00', dateCompleted: '2026-06-08T13:47:00', status: 'Selesai', courierNote: 'Diterima oleh istri penerima. Tanda tangan tersedia.', podImageUrl: 'https://placehold.co/800x500/dbeafe/2563eb?text=✓+Bukti+Pengiriman+TIKI' },
  { id: 'TIKI-DPS-H02', customer: 'Ni Luh Putu', customerPhone: '08217654321', item: 'Tas Branded', origin: 'Cabang Teuku Umar', destination: 'Jl. Bypass Ngurah Rai No. 77, Kuta', weight: '1.5 Kg', courierId: 1, courierName: 'Umar Syahdat', courierZone: 'Kuta', dateCreated: '2026-06-09T06:00:00', dateProcessed: '2026-06-09T07:10:00', dateAssigned: '2026-06-09T08:00:00', dateDelivering: '2026-06-09T09:15:00', dateCompleted: '2026-06-09T11:30:00', status: 'Selesai', courierNote: 'Paket diterima langsung. Penerima sangat puas.', podImageUrl: 'https://placehold.co/800x500/fef9c3/ca8a04?text=✓+Bukti+Pengiriman+TIKI' },
  { id: 'TIKI-DPS-H03', customer: 'Made Sucipta', customerPhone: '08561122334', item: 'Elektronik - Charger Laptop', origin: 'Cabang Gatot Subroto', destination: 'Jl. Raya Sesetan No. 88, Denpasar Selatan', weight: '0.8 Kg', courierId: 9, courierName: 'Winardi', courierZone: 'Denpasar Selatan', dateCreated: '2026-06-10T08:00:00', dateProcessed: '2026-06-10T09:00:00', dateAssigned: '2026-06-10T10:00:00', dateDelivering: '2026-06-10T11:00:00', dateCompleted: '2026-06-10T14:55:00', status: 'Selesai', courierNote: 'Diterima tetangga atas permintaan penerima. Berita acara terlampir.', podImageUrl: 'https://placehold.co/800x500/ede9fe/7c3aed?text=✓+Bukti+Pengiriman+TIKI' },
  { id: 'TIKI-DPS-H04', customer: 'Agus Dermawan', customerPhone: '08134455667', item: 'Suplemen Kesehatan', origin: 'Cabang Renon', destination: 'Jl. Imam Bonjol No. 33, Denpasar Barat', weight: '1.2 Kg', courierId: 3, courierName: 'Rifai', courierZone: 'Denpasar Barat', dateCreated: '2026-06-10T07:00:00', dateProcessed: '2026-06-10T08:00:00', dateAssigned: '2026-06-10T09:00:00', dateDelivering: '2026-06-10T10:30:00', dateCompleted: '2026-06-10T12:10:00', status: 'Selesai', courierNote: 'Terkirim sesuai jadwal. Kondisi paket sempurna.', podImageUrl: 'https://placehold.co/800x500/fee2e2/dc2626?text=✓+Bukti+Pengiriman+TIKI' },
  { id: 'TIKI-DPS-H05', customer: 'Dewi Purnama', customerPhone: '08223344556', item: 'Pakaian Online Shop', origin: 'Cabang Teuku Umar', destination: 'Jl. Sunset Road No. 55, Legian', weight: '0.7 Kg', courierId: 10, courierName: 'Budi', courierZone: 'Legian', dateCreated: '2026-06-11T06:30:00', dateProcessed: '2026-06-11T07:30:00', dateAssigned: '2026-06-11T08:30:00', dateDelivering: '2026-06-11T09:45:00', dateCompleted: '2026-06-11T11:00:00', status: 'Selesai', courierNote: 'Diterima langsung, penerima cek kondisi paket baik.', podImageUrl: 'https://placehold.co/800x500/d1fae5/059669?text=✓+Bukti+Pengiriman+TIKI' },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const getStatusStyle = (status) => {
  if (status === 'Selesai') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (status === 'Dalam Perjalanan') return 'bg-blue-50 text-blue-700 border-blue-200';
  if (status === 'DEX (Antar Ulang)') return 'bg-red-50 text-red-700 border-red-200';
  if (status === 'Self Pickup') return 'bg-purple-50 text-purple-700 border-purple-200';
  return 'bg-amber-50 text-amber-700 border-amber-200';
};

const getStatusDot = (status) => {
  if (status === 'Selesai') return 'bg-emerald-500';
  if (status === 'Dalam Perjalanan') return 'bg-blue-500 animate-pulse';
  if (status === 'DEX (Antar Ulang)') return 'bg-red-500';
  if (status === 'Self Pickup') return 'bg-purple-500';
  return 'bg-amber-400 animate-pulse';
};

const fmtDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};

const fmtDateTime = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString();

const isThisWeek = (iso) => {
  const d = new Date(iso);
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  return d >= startOfWeek && d <= now;
};

const isThisMonth = (iso) => {
  const d = new Date(iso);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
};

// ─── STAT CARD ────────────────────────────────────────────────────────────────
const StatCard = ({ icon, label, value, sub, color, progress }) => {
  const cm = {
    blue:    { bg: 'bg-blue-50',    text: 'text-blue-600',    bar: 'bg-blue-500',    ring: 'ring-blue-100' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', bar: 'bg-emerald-500', ring: 'ring-emerald-100' },
    amber:   { bg: 'bg-amber-50',   text: 'text-amber-600',   bar: 'bg-amber-400',   ring: 'ring-amber-100' },
    indigo:  { bg: 'bg-indigo-50',  text: 'text-indigo-600',  bar: 'bg-indigo-500',  ring: 'ring-indigo-100' },
    slate:   { bg: 'bg-slate-100',  text: 'text-slate-600',   bar: 'bg-slate-500',   ring: 'ring-slate-100' },
  };
  const c = cm[color] || cm.blue;
  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-lg hover:shadow-slate-100 hover:-translate-y-0.5 transition-all duration-200 group cursor-default">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 ${c.bg} ${c.text} rounded-xl group-hover:scale-110 transition-transform duration-200 ring-4 ring-transparent group-hover:${c.ring}`}>
          {icon}
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] font-bold text-slate-400 tracking-wide">Live</span>
        </div>
      </div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <strong className={`text-[26px] font-black block leading-none ${c.text}`}>{value}</strong>
      {progress !== undefined && (
        <div className="mt-3 h-1 bg-slate-100 rounded-full overflow-hidden">
          <div className={`h-full ${c.bar} rounded-full transition-all duration-700`} style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
      )}
      {sub && <p className="text-[11px] text-slate-400 font-medium mt-2">{sub}</p>}
    </div>
  );
};

// ─── POD MODAL (FIXED — no crop, full viewport-aware) ─────────────────────────
const PODModal = ({ record, onClose }) => {
  const [zoomed, setZoomed] = useState(false);
  if (!record) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(2,6,23,0.75)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      {/* Modal container — responsive width, max height = 95vh with scroll */}
      <div
        className="relative bg-white w-[calc(100vw-32px)] max-w-2xl rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        style={{ maxHeight: '92vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="flex-shrink-0 bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-4 flex items-start justify-between">
          <div>
            <p className="text-emerald-200 text-[10px] font-bold uppercase tracking-widest mb-1 flex items-center gap-1.5">
              <Camera size={11} /> Bukti Pengiriman (POD)
            </p>
            <h2 className="text-white text-base font-black font-mono leading-tight">{record.id}</h2>
            <p className="text-emerald-200 text-xs font-medium mt-0.5">{record.customer} · {fmtDateTime(record.dateCompleted)}</p>
          </div>
          <button
            onClick={onClose}
            className="ml-4 flex-shrink-0 w-8 h-8 bg-white/15 hover:bg-white/25 rounded-lg flex items-center justify-center text-white transition-colors"
            aria-label="Tutup"
          >
            <X size={15} />
          </button>
        </div>

        {/* ── Scrollable Body ── */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="p-5 space-y-4">

            {/* Image block */}
            <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
              <div
                className={`w-full overflow-hidden transition-all duration-300 ${zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
                onClick={() => setZoomed(!zoomed)}
                style={{ maxHeight: zoomed ? '70vh' : '280px' }}
              >
                <img
                  src={record.podImageUrl}
                  alt="Bukti Pengiriman"
                  className="w-full h-full object-contain transition-transform duration-300"
                  style={{ transform: zoomed ? 'scale(1.35)' : 'scale(1)', transformOrigin: 'center center' }}
                />
              </div>

              {/* Floating action buttons */}
              <div className="absolute top-3 right-3 flex flex-col gap-1.5">
                <button
                  onClick={e => { e.stopPropagation(); setZoomed(!zoomed); }}
                  className="w-8 h-8 bg-white/95 hover:bg-white rounded-lg shadow-md flex items-center justify-center text-slate-700 transition-all hover:scale-110"
                  title={zoomed ? 'Zoom Out' : 'Zoom In'}
                >
                  <ZoomIn size={14} />
                </button>
                <a
                  href={record.podImageUrl}
                  target="_blank"
                  rel="noreferrer"
                  download={`POD-${record.id}.jpg`}
                  onClick={e => e.stopPropagation()}
                  className="w-8 h-8 bg-white/95 hover:bg-white rounded-lg shadow-md flex items-center justify-center text-slate-700 transition-all hover:scale-110"
                  title="Download"
                >
                  <Download size={14} />
                </a>
                <a
                  href={record.podImageUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="w-8 h-8 bg-white/95 hover:bg-white rounded-lg shadow-md flex items-center justify-center text-slate-700 transition-all hover:scale-110"
                  title="Fullscreen"
                >
                  <Eye size={14} />
                </a>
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

            {/* Info grid */}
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

            {/* Courier note */}
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
              <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <FileText size={11} /> Catatan Kurir
              </p>
              <p className="text-sm text-emerald-800 font-medium leading-relaxed">"{record.courierNote}"</p>
            </div>

          </div>
        </div>

        {/* ── Footer ── */}
        <div className="flex-shrink-0 px-5 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
          <a
            href={record.podImageUrl}
            download={`POD-${record.id}.jpg`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-4 py-2.5 rounded-xl transition-all"
          >
            <Download size={13} /> Download Bukti
          </a>
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── HISTORY DETAIL MODAL (TIMELINE) ─────────────────────────────────────────
const HistoryDetailModal = ({ record, onClose }) => {
  if (!record) return null;

  const timeline = [
    { label: 'Paket Dibuat', desc: `Manifes diterima di ${record.origin}`, date: record.dateCreated, done: true, icon: <Package size={13} className="text-white" /> },
    { label: 'Diproses di Hub', desc: 'Diverifikasi oleh admin Hub Denpasar Central', date: record.dateProcessed, done: !!record.dateProcessed, icon: <ClipboardList size={13} className="text-white" /> },
    { label: 'Dibagikan ke Kurir', desc: `Ditugaskan kepada ${record.courierName} — Zona ${record.courierZone}`, date: record.dateAssigned, done: !!record.dateAssigned, icon: <Users size={13} className="text-white" /> },
    { label: 'Sedang Diantar', desc: `Kurir berangkat menuju ${record.destination}`, date: record.dateDelivering, done: !!record.dateDelivering, icon: <Truck size={13} className="text-white" /> },
    { label: 'Terkirim', desc: `Diterima penerima — ${record.courierNote}`, date: record.dateCompleted, done: !!record.dateCompleted, icon: <CheckCircle2 size={13} className="text-white" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(2,6,23,0.70)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      <div
        className="relative bg-white w-[calc(100vw-32px)] max-w-lg rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        style={{ maxHeight: '92vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-6">
          {/* Timeline */}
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
                      {step.done && (
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">✓ Selesai</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 leading-relaxed">{step.desc}</p>
                    {step.done && (
                      <p className="text-[11px] text-slate-400 font-medium mt-1.5 flex items-center gap-1">
                        <Clock size={9} /> {fmtDateTime(step.date)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary grid */}
          <div className="mt-5 bg-slate-50 border border-slate-100 rounded-xl p-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Tujuan Akhir</p>
              <p className="font-bold text-slate-800 leading-snug">{record.destination}</p>
            </div>
            <div>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Berat Paket</p>
              <p className="font-bold text-slate-800">{record.weight}</p>
            </div>
            <div>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Kurir</p>
              <p className="font-bold text-slate-800">{record.courierName}</p>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">{record.courierZone}</p>
            </div>
            <div>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Tanggal Selesai</p>
              <p className="font-bold text-slate-800">{fmtDate(record.dateCompleted)}</p>
            </div>
          </div>
        </div>

        <div className="flex-shrink-0 px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button onClick={onClose} className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors">
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── HISTORY TAB ─────────────────────────────────────────────────────────────
const HistoryTab = ({ historyData, couriers }) => {
  const [search, setSearch] = useState('');
  const [filterCourier, setFilterCourier] = useState('');
  const [filterZone, setFilterZone] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [podModal, setPodModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);

  const totalSelesai = historyData.length;
  const todayCount = historyData.filter(h => isToday(h.dateCompleted)).length;
  const weekCount = historyData.filter(h => isThisWeek(h.dateCompleted)).length;
  const monthCount = historyData.filter(h => isThisMonth(h.dateCompleted)).length;

  const zones = useMemo(() => [...new Set(historyData.map(h => h.courierZone))].sort(), [historyData]);

  const filtered = useMemo(() => historyData.filter(h => {
    const q = search.toLowerCase();
    const matchSearch = !q || h.id.toLowerCase().includes(q) || h.customer.toLowerCase().includes(q) || h.destination.toLowerCase().includes(q);
    const matchCourier = !filterCourier || String(h.courierId) === filterCourier;
    const matchZone = !filterZone || h.courierZone === filterZone;
    const matchDate = !filterDate ||
      (filterDate === 'today' && isToday(h.dateCompleted)) ||
      (filterDate === 'week' && isThisWeek(h.dateCompleted)) ||
      (filterDate === 'month' && isThisMonth(h.dateCompleted));
    return matchSearch && matchCourier && matchZone && matchDate;
  }), [historyData, search, filterCourier, filterZone, filterDate]);

  const hasFilters = search || filterCourier || filterZone || filterDate;

  const filterSelectCls = "bg-white border border-slate-200 rounded-xl pl-8 pr-7 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all appearance-none cursor-pointer hover:border-slate-300";

  return (
    <div className="space-y-5">

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<CheckCheck size={17} />} label="Total Paket Selesai" value={totalSelesai} color="emerald" sub="Sepanjang waktu" />
        <StatCard icon={<Calendar size={17} />} label="Paket Hari Ini" value={todayCount} color="blue" sub="10 Jun 2026" />
        <StatCard icon={<TrendingUp size={17} />} label="Paket Minggu Ini" value={weekCount} color="indigo" sub="Minggu berjalan" />
        <StatCard icon={<BarChart2 size={17} />} label="Paket Bulan Ini" value={monthCount} color="amber" sub="Juni 2026" />
      </div>

      {/* Filter bar */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari resi, nama penerima, atau alamat..."
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          {/* Courier filter */}
          <div className="relative">
            <Users size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select className={filterSelectCls} value={filterCourier} onChange={e => setFilterCourier(e.target.value)}>
              <option value="">Semua Kurir</option>
              {couriers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
          {/* Zone filter */}
          <div className="relative">
            <Map size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select className={filterSelectCls} value={filterZone} onChange={e => setFilterZone(e.target.value)}>
              <option value="">Semua Zona</option>
              {zones.map(z => <option key={z} value={z}>{z}</option>)}
            </select>
            <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
          {/* Date filter */}
          <div className="relative">
            <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select className={filterSelectCls} value={filterDate} onChange={e => setFilterDate(e.target.value)}>
              <option value="">Semua Tanggal</option>
              <option value="today">Hari Ini</option>
              <option value="week">Minggu Ini</option>
              <option value="month">Bulan Ini</option>
            </select>
            <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
          {hasFilters && (
            <button
              onClick={() => { setSearch(''); setFilterCourier(''); setFilterZone(''); setFilterDate(''); }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition-colors whitespace-nowrap"
            >
              <X size={12} /> Reset
            </button>
          )}
        </div>

        {hasFilters && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Filter size={9} /> Filter aktif:
            </span>
            {search && <span className="text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100 px-2.5 py-1 rounded-full">"{search}"</span>}
            {filterCourier && <span className="text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100 px-2.5 py-1 rounded-full">{couriers.find(c => String(c.id) === filterCourier)?.name}</span>}
            {filterZone && <span className="text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100 px-2.5 py-1 rounded-full">{filterZone}</span>}
            {filterDate && <span className="text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100 px-2.5 py-1 rounded-full">{filterDate === 'today' ? 'Hari Ini' : filterDate === 'week' ? 'Minggu Ini' : 'Bulan Ini'}</span>}
            <span className="text-[10px] font-bold text-slate-500 ml-auto">{filtered.length} hasil</span>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-emerald-50 rounded-lg flex items-center justify-center">
              <History size={14} className="text-emerald-600" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">Riwayat Pengiriman Selesai</h4>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{filtered.length}</span>
          </div>
          {filtered.length > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
              <CheckCheck size={10} /> Semua Terkirim
            </span>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center mb-4">
              <History size={24} className="text-slate-300" />
            </div>
            <h4 className="text-sm font-bold text-slate-500 mb-1">{hasFilters ? 'Tidak Ada Hasil' : 'Belum Ada Riwayat'}</h4>
            <p className="text-xs text-slate-400 font-medium max-w-xs leading-relaxed">
              {hasFilters ? 'Tidak ada data yang cocok dengan filter aktif.' : 'Riwayat pengiriman selesai akan muncul di sini secara otomatis.'}
            </p>
            {hasFilters && (
              <button onClick={() => { setSearch(''); setFilterCourier(''); setFilterZone(''); setFilterDate(''); }} className="mt-4 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-100 px-4 py-2 rounded-xl transition-colors">
                Hapus Filter
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[780px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Resi & Barang', 'Penerima', 'Kurir & Zona', 'Tanggal Selesai', 'Bukti', 'Aksi'].map(col => (
                    <th key={col} className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(h => (
                  <tr key={h.id} className="hover:bg-slate-50/70 transition-colors group">
                    <td className="py-3.5 px-4">
                      <span className="text-blue-600 font-bold text-[11px] font-mono block">{h.id}</span>
                      <span className="text-slate-600 font-medium text-[11px] mt-0.5 block">{h.item}</span>
                      <span className="text-slate-400 text-[10px]">{h.weight}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-900 font-bold text-[11px] block">{h.customer}</span>
                      <span className="text-slate-400 text-[10px] truncate block max-w-[150px]" title={h.destination}>{h.destination}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-blue-50 flex items-center justify-center font-bold text-xs text-slate-600 group-hover:text-blue-700 transition-colors flex-shrink-0">
                          {h.courierName.charAt(0)}
                        </div>
                        <div>
                          <span className="text-slate-800 font-bold text-[11px] block">{h.courierName}</span>
                          <span className="text-slate-400 text-[10px] flex items-center gap-0.5"><Map size={9} /> {h.courierZone}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-700 font-bold text-[11px] block">{fmtDate(h.dateCompleted)}</span>
                      <span className="text-slate-400 text-[10px]">
                        {new Date(h.dateCompleted).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WITA
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => setPodModal(h)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 hover:border-emerald-300 rounded-lg text-[10px] font-bold transition-all group/btn"
                      >
                        <Camera size={11} className="group-hover/btn:scale-110 transition-transform" /> Lihat Bukti
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => setDetailModal(h)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 hover:border-blue-300 rounded-lg text-[10px] font-bold transition-all group/btn"
                      >
                        <FileText size={11} className="group-hover/btn:scale-110 transition-transform" /> Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {podModal && <PODModal record={podModal} onClose={() => setPodModal(null)} />}
      {detailModal && <HistoryDetailModal record={detailModal} onClose={() => setDetailModal(null)} />}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN APP
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [userRole, setUserRole] = useState('guest');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [adminTab, setAdminTab] = useState('dashboard');
  const [heroTab, setHeroTab] = useState('track');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminCreds, setAdminCreds] = useState({ username: '', password: '' });
  const [packages, setPackages] = useState(initialPackagesBali);
  const [couriers, setCouriers] = useState(initialCouriersBali);
  const [historyData, setHistoryData] = useState(() => generateHistory());
  const [newCourier, setNewCourier] = useState({ name: '', phone: '', zone: 'Denpasar Barat' });
  const [updateForm, setUpdateForm] = useState({ resi: '', status: 'Dalam Perjalanan', courierId: '' });
  const [updatePreview, setUpdatePreview] = useState(null);
  const [bulkCourierId, setBulkCourierId] = useState('');
  const [bulkSelectedPackageIds, setBulkSelectedPackageIds] = useState([]);
  const [searchResi, setSearchResi] = useState('');
  const [trackedPackage, setTrackedPackage] = useState(null);
  const [ongkirForm, setOngkirForm] = useState({ origin: '', dest: '', weight: 1 });
  const [ongkirResult, setOngkirResult] = useState(null);
  const [selectedPackageDetail, setSelectedPackageDetail] = useState(null);
  const [selectedCourierDetail, setSelectedCourierDetail] = useState(null);
  const [newPackage, setNewPackage] = useState({ id: '', customer: '', item: '', origin: 'Cabang Teuku Umar', destination: '', weight: '1.0 Kg' });
  const [systemLogs] = useState([
    { id: 1, message: 'I Putu Wayan booking pick-up kargo #DPS-992', status: 'Menunggu Verifikasi', time: 'Baru saja' },
    { id: 2, message: 'Manifes TIKI-DPS-003 diselesaikan oleh Kurir Wayan Supri', status: 'Disetujui', time: '5 mnt lalu' },
    { id: 3, message: 'Alokasi Kurir Beli Made area zonasi Kuta', status: 'Disetujui', time: '10 mnt lalu' },
  ]);

  const addToHistory = (pkg, assignedCourierId) => {
    if (historyData.some(h => h.id === pkg.id)) return;
    const courier = couriers.find(c => c.id === (assignedCourierId || pkg.courierId));
    const now = new Date().toISOString();
    setHistoryData(prev => [{
      id: pkg.id, customer: pkg.customer, customerPhone: '08xx-xxxx-xxxx',
      item: pkg.item, origin: pkg.origin, destination: pkg.destination, weight: pkg.weight,
      courierId: courier?.id || null, courierName: courier?.name || 'Tidak Diketahui', courierZone: courier?.zone || '—',
      dateCreated: new Date(Date.now() - 86400000 * 2).toISOString(),
      dateProcessed: new Date(Date.now() - 86400000 * 1.5).toISOString(),
      dateAssigned: new Date(Date.now() - 86400000).toISOString(),
      dateDelivering: new Date(Date.now() - 3600000 * 3).toISOString(),
      dateCompleted: now, status: 'Selesai',
      courierNote: 'Paket diterima dalam kondisi baik.',
      podImageUrl: `https://placehold.co/800x500/dcfce7/16a34a?text=✓+Bukti+${pkg.id}`,
    }, ...prev]);
  };

  const handleAdminLoginSubmit = (e) => {
    e.preventDefault();
    if (adminCreds.username === 'admin' && adminCreds.password === 'admin123') {
      setUserRole('admin'); setIsLoggedIn(true); setShowAdminLogin(false);
      setAdminTab('dashboard'); setAdminCreds({ username: '', password: '' });
    } else { alert('Username atau password salah!'); }
  };

  const handleLogout = () => { setIsLoggedIn(false); setUserRole('guest'); setTrackedPackage(null); setOngkirResult(null); };

  const handleAssignCourier = (packageId, courierId) => {
    setPackages(packages.map(p => p.id === packageId
      ? { ...p, courierId: courierId ? parseInt(courierId) : null, status: courierId ? 'Dalam Perjalanan' : 'Pending di Hub' }
      : p));
  };

  const handleCheckResiForUpdate = (e) => {
    e.preventDefault();
    if (!updateForm.resi) return;
    const found = packages.find(p => p.id.toLowerCase() === updateForm.resi.toLowerCase().trim());
    if (!found) { alert('Resi tidak ditemukan!'); setUpdatePreview(null); return; }
    setUpdatePreview(found);
    setUpdateForm({ ...updateForm, status: found.status, courierId: found.courierId || '' });
  };

  const handleUpdatePackageStatus = (e) => {
    e.preventDefault();
    if (!updatePreview) return;
    const newStatus = updateForm.status;
    const newCourierId = updateForm.courierId ? parseInt(updateForm.courierId) : null;
    setPackages(packages.map(p => p.id === updatePreview.id ? { ...p, status: newStatus, courierId: newCourierId } : p));
    if (newStatus === 'Selesai') addToHistory(updatePreview, newCourierId);
    alert(`Status resi ${updatePreview.id} berhasil diperbarui!`);
    setUpdateForm({ resi: '', status: 'Dalam Perjalanan', courierId: '' });
    setUpdatePreview(null);
  };

  const handleBulkAssignPackages = (e) => {
    e.preventDefault();
    if (!bulkCourierId) return alert('Pilih kurir terlebih dahulu!');
    if (bulkSelectedPackageIds.length === 0) return alert('Pilih minimal satu paket!');
    const selectedCourier = couriers.find(c => c.id === parseInt(bulkCourierId));
    setPackages(packages.map(p => bulkSelectedPackageIds.includes(p.id)
      ? { ...p, courierId: parseInt(bulkCourierId), status: 'Dalam Perjalanan' } : p));
    alert(`Sukses! ${bulkSelectedPackageIds.length} paket diserahkan ke Kurir ${selectedCourier.name}.`);
    setBulkSelectedPackageIds([]); setBulkCourierId('');
  };

  const handleToggleBulkPackageSelection = (id) => {
    setBulkSelectedPackageIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleAddCourier = (e) => {
    e.preventDefault();
    if (!newCourier.name || !newCourier.phone) return;
    const newId = couriers.length > 0 ? Math.max(...couriers.map(c => c.id)) + 1 : 1;
    setCouriers([...couriers, { id: newId, ...newCourier, status: 'Aktif', target: 0 }]);
    setNewCourier({ name: '', phone: '', zone: 'Denpasar Barat' });
  };

  const handleAddPackage = (e) => {
    e.preventDefault();
    if (!newPackage.id || !newPackage.customer || !newPackage.item || !newPackage.destination)
      return alert('Mohon lengkapi seluruh data paket!');
    if (packages.some(p => p.id.toLowerCase() === newPackage.id.toLowerCase().trim()))
      return alert('ID Resi sudah terdaftar!');
    setPackages([...packages, { ...newPackage, id: newPackage.id.toUpperCase().trim(), status: 'Pending di Hub', courierId: null, eta: 'Menunggu Driver' }]);
    setNewPackage({ id: '', customer: '', item: '', origin: 'Cabang Teuku Umar', destination: '', weight: '1.0 Kg' });
  };

  const handleDeletePackage = (packageId) => {
    if (window.confirm(`Hapus paket ${packageId}?`)) setPackages(packages.filter(p => p.id !== packageId));
  };

  const handleTrackResi = (e) => {
    if (e) e.preventDefault();
    if (!searchResi.trim()) return;
    setTrackedPackage(packages.find(p => p.id.toLowerCase() === searchResi.toLowerCase().trim()) || 'not_found');
  };

  const handleCalcOngkir = (e) => {
    e.preventDefault();
    if (!ongkirForm.origin || !ongkirForm.dest) return;
    const base = ongkirForm.weight * 8000;
    setOngkirResult({ regular: base, express: base + 12000 });
  };

  const courierPackages = selectedCourierDetail ? packages.filter(p => p.courierId === selectedCourierDetail.id) : [];
  const totalPackage = courierPackages.length;
  const selesaiCount = courierPackages.filter(p => p.status === 'Selesai').length;
  const perjalananCount = courierPackages.filter(p => p.status === 'Dalam Perjalanan').length;
  const pendingCount = courierPackages.filter(p => p.status === 'Pending di Hub' || p.status === 'DEX (Antar Ulang)').length;

  // Shared classes
  const inputCls = "w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-slate-400 placeholder:font-normal hover:border-slate-300";
  const selectCls = "w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all hover:border-slate-300";
  const labelCls = "block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5";

  // ══════════════════════════════════════════════════════════════════════════
  // ADMIN VIEW
  // ══════════════════════════════════════════════════════════════════════════
  if (isLoggedIn && userRole === 'admin') {
    const pendingPackages = packages.filter(p => p.status === 'Pending di Hub' && !p.courierId).length;

    return (
      <div className="min-h-screen bg-[#F1F5F9] flex text-[#1E293B] font-sans antialiased">

        {/* ── SIDEBAR ── */}
        <aside className="w-60 bg-[#09090B] text-slate-400 flex flex-col flex-shrink-0 border-r border-white/5" style={{ minHeight: '100vh' }}>
          {/* Logo */}
          <div className="px-5 pt-6 pb-5 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-sm shadow-lg shadow-blue-500/30 flex-shrink-0">
                TI
              </div>
              <div className="min-w-0">
                <p className="text-white text-[13px] font-black tracking-tight leading-none">TIKI Denpasar</p>
                <p className="text-slate-500 text-[10px] font-semibold tracking-wider uppercase mt-0.5">Hub Central · Bali</p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-5 space-y-0.5">
            <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.15em] px-3 mb-3">Menu Utama</p>
            {[
              { key: 'dashboard', icon: <LayoutDashboard size={15} />, label: 'Ringkasan' },
              { key: 'paket', icon: <ClipboardList size={15} />, label: 'Manifes Paket', badge: pendingPackages > 0 ? pendingPackages : null, badgeColor: 'bg-amber-500/15 text-amber-400' },
              { key: 'kurir', icon: <Users size={15} />, label: 'Armada Kurir' },
              { key: 'history', icon: <History size={15} />, label: 'History Pengiriman', badge: historyData.length > 0 ? historyData.length : null, badgeColor: 'bg-emerald-500/15 text-emerald-400' },
            ].map(({ key, icon, label, badge, badgeColor }) => (
              <button
                key={key}
                onClick={() => setAdminTab(key)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[12px] font-semibold transition-all duration-150 ${
                  adminTab === key
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-2.5">{icon} {label}</span>
                {badge && (
                  <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[20px] text-center ${adminTab === key ? 'bg-white/20 text-white' : badgeColor}`}>
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* User + Logout */}
          <div className="px-3 py-4 border-t border-white/5">
            <div className="flex items-center gap-2.5 px-2 py-2 mb-2 rounded-xl hover:bg-white/5 transition-colors cursor-default">
              <div className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center text-[11px] font-black flex-shrink-0">A</div>
              <div className="min-w-0">
                <p className="text-white text-[11px] font-bold leading-none">Admin Hub Bali</p>
                <p className="text-slate-500 text-[10px] font-medium truncate mt-0.5">admin@tiki-bali.id</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/8 hover:bg-red-500/15 border border-red-500/15 text-red-400 hover:text-red-300 text-[11px] font-bold transition-all"
            >
              <LogOut size={13} /> Keluar Sistem
            </button>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">

          {/* Top bar */}
          <header className="bg-white border-b border-slate-200 px-7 py-4 flex justify-between items-center sticky top-0 z-30 shadow-sm shadow-slate-100">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
                {adminTab === 'dashboard' && 'Beranda'}
                {adminTab === 'paket' && 'Manajemen'}
                {adminTab === 'kurir' && 'Manajemen'}
                {adminTab === 'history' && 'Laporan'}
              </p>
              <h1 className="text-[15px] font-black text-slate-900 tracking-tight">
                {adminTab === 'dashboard' && 'Ringkasan Operasional'}
                {adminTab === 'paket' && 'Kelola Manifes Paket'}
                {adminTab === 'kurir' && 'Armada Kurir Bali'}
                {adminTab === 'history' && 'History Pengiriman'}
              </h1>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl">
              <Clock size={12} className="text-blue-500" />
              <span className="text-[11px] font-bold text-slate-600">Rabu, 10 Jun 2026 · WITA</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-1" />
            </div>
          </header>

          <div className="p-7 space-y-6">

            {/* ── DASHBOARD ── */}
            {adminTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard icon={<Package size={17} />} label="Paket Terkirim" value="142 / 170" color="blue" progress={83.5} sub="83.5% dari target harian" />
                  <StatCard icon={<CheckCircle2 size={17} />} label="Slot Hub Tersedia" value="28 Slot" color="emerald" progress={28} sub="Kapasitas tersisa hari ini" />
                  <StatCard icon={<BarChart2 size={17} />} label="Rasio Keterisian" value="4%" color="amber" progress={4} sub="Utilisasi gudang" />
                  <StatCard icon={<CreditCard size={17} />} label="Total Pendapatan" value="Rp 2 jt" color="indigo" sub="Akumulasi hari ini" />
                </div>

                <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center">
                        <Activity size={14} className="text-blue-600" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">Aktivitas Sistem Terbaru</h3>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">{systemLogs.length} entri</span>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {systemLogs.map(log => (
                      <div key={log.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/70 transition-colors">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${log.status === 'Disetujui' ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
                        <span className="text-xs font-medium text-slate-700 flex-1 min-w-0 truncate">{log.message}</span>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <span className={`text-[10px] px-2.5 py-1 rounded-lg border font-bold ${log.status === 'Disetujui' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                            {log.status}
                          </span>
                          <span className="text-[11px] text-slate-400 min-w-[80px] text-right">{log.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── PAKET ── */}
            {adminTab === 'paket' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                  {/* Input Manifes */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:col-span-2">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0"><Package size={16} /></div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Input Manifes Baru</h3>
                        <p className="text-[11px] text-slate-400 font-medium mt-0.5">Daftarkan paket masuk ke sistem hub Bali.</p>
                      </div>
                    </div>
                    <form onSubmit={handleAddPackage} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>No. Resi</label>
                        <input type="text" className={inputCls} placeholder="Cth: TIKI-DPS-016" value={newPackage.id} onChange={e => setNewPackage({ ...newPackage, id: e.target.value })} required />
                      </div>
                      <div>
                        <label className={labelCls}>Nama Customer</label>
                        <input type="text" className={inputCls} placeholder="Nama penerima" value={newPackage.customer} onChange={e => setNewPackage({ ...newPackage, customer: e.target.value })} required />
                      </div>
                      <div>
                        <label className={labelCls}>Isi Paket</label>
                        <input type="text" className={inputCls} placeholder="Deskripsi barang" value={newPackage.item} onChange={e => setNewPackage({ ...newPackage, item: e.target.value })} required />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>Cabang Asal</label>
                          <select className={selectCls} value={newPackage.origin} onChange={e => setNewPackage({ ...newPackage, origin: e.target.value })}>
                            <option value="Cabang Teuku Umar">Teuku Umar</option>
                            <option value="Cabang Renon">Renon</option>
                            <option value="Cabang Gatot Subroto">Gatot Subroto</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Berat</label>
                          <input type="text" className={inputCls} placeholder="1.0 Kg" value={newPackage.weight} onChange={e => setNewPackage({ ...newPackage, weight: e.target.value })} required />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Alamat Tujuan</label>
                        <input type="text" className={inputCls} placeholder="Jl. dan nomor rumah penerima" value={newPackage.destination} onChange={e => setNewPackage({ ...newPackage, destination: e.target.value })} required />
                      </div>
                      <div className="sm:col-span-2">
                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold py-3 rounded-xl text-xs tracking-wide transition-all shadow-sm shadow-blue-600/20 flex items-center justify-center gap-2">
                          <Package size={13} /> Daftarkan ke Manifes
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Update Status */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-9 h-9 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center flex-shrink-0"><Edit3 size={16} /></div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Update Status</h3>
                        <p className="text-[11px] text-slate-400 font-medium mt-0.5">Ubah status & kurir paket.</p>
                      </div>
                    </div>

                    {!updatePreview ? (
                      <form onSubmit={handleCheckResiForUpdate} className="space-y-4">
                        <div>
                          <label className={labelCls}>Scan / Ketik Resi</label>
                          <input type="text" placeholder="Cth: TIKI-DPS-001" className={inputCls} value={updateForm.resi} onChange={e => setUpdateForm({ ...updateForm, resi: e.target.value })} required />
                        </div>
                        <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-bold py-3 rounded-xl text-xs tracking-wide transition-all flex items-center justify-center gap-2">
                          <Search size={13} /> Cek Resi
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleUpdatePackageStatus} className="space-y-4">
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5 space-y-2.5">
                          <div className="flex justify-between items-center border-b border-blue-100 pb-2">
                            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Resi</span>
                            <span className="text-xs font-black text-blue-700 font-mono">{updatePreview.id}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="text-[10px] text-slate-400 block uppercase font-bold mb-0.5">Penerima</span>
                              <span className="font-bold text-slate-900 truncate block">{updatePreview.customer}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-400 block uppercase font-bold mb-0.5">Status Kini</span>
                              <span className={`inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-md text-[9px] border uppercase font-black ${getStatusStyle(updatePreview.status)}`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${getStatusDot(updatePreview.status)}`} />
                                {updatePreview.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className={labelCls}>Ubah Status Ke</label>
                          <select className={selectCls} value={updateForm.status} onChange={e => setUpdateForm({ ...updateForm, status: e.target.value })}>
                            <option value="Pending di Hub">Pending (Di Hub)</option>
                            <option value="Dalam Perjalanan">Dalam Perjalanan</option>
                            <option value="Self Pickup">Self Pickup</option>
                            <option value="DEX (Antar Ulang)">DEX (Antar Ulang)</option>
                            <option value="Selesai">Selesai ✓</option>
                          </select>
                        </div>

                        {updateForm.status === 'Selesai' && (
                          <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-3.5 py-3 text-[11px] font-medium text-emerald-700 flex items-center gap-2">
                            <History size={12} className="text-emerald-600 flex-shrink-0" />
                            Otomatis masuk ke <span className="font-bold">History Pengiriman</span>.
                          </div>
                        )}

                        <div>
                          <label className={labelCls}>Alokasi Kurir</label>
                          <select className={selectCls} value={updateForm.courierId} onChange={e => setUpdateForm({ ...updateForm, courierId: e.target.value })}>
                            <option value="">— Belum ada kurir —</option>
                            {couriers.filter(c => c.status === 'Aktif').map(c => (
                              <option key={c.id} value={c.id}>{c.name} · {c.zone}</option>
                            ))}
                          </select>
                        </div>

                        <div className="flex gap-2">
                          <button type="button" onClick={() => setUpdatePreview(null)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl text-xs transition-colors">
                            Batal
                          </button>
                          <button type="submit" className="flex-[2] bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold py-3 rounded-xl text-xs transition-all">
                            Simpan
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>

                {/* Manifes Table */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 bg-slate-100 rounded-lg flex items-center justify-center">
                        <ClipboardList size={14} className="text-slate-500" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-800">Daftar Manifes</h4>
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{packages.length}</span>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[700px]">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          {['Resi & Barang', 'Rute', 'Status', 'Kurir', 'Aksi'].map(col => (
                            <th key={col} className="py-3 px-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {packages.map(p => (
                          <tr key={p.id} className="hover:bg-blue-50/30 transition-colors group">
                            <td className="py-3.5 px-5">
                              <span className="text-blue-600 font-bold text-[11px] font-mono block">{p.id}</span>
                              <span className="text-slate-600 font-medium text-[11px] mt-0.5 block">{p.item}</span>
                              <span className="text-slate-400 text-[10px]">{p.weight}</span>
                            </td>
                            <td className="py-3.5 px-5">
                              <span className="text-slate-500 text-[11px] font-medium block">{p.origin.replace('Cabang ', '')}</span>
                              <span className="text-slate-300 text-[10px]">↓</span>
                              <span className="text-slate-800 font-semibold text-[11px] block truncate max-w-[150px]" title={p.destination}>{p.destination}</span>
                            </td>
                            <td className="py-3.5 px-5">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusStyle(p.status)}`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${getStatusDot(p.status)}`} />
                                {p.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-5">
                              {p.status === 'Selesai' ? (
                                <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full font-bold">✓ Terkirim</span>
                              ) : (
                                <select
                                  className="bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-[10px] font-semibold text-slate-700 w-full max-w-[140px] focus:outline-none focus:border-blue-400 hover:border-slate-300 transition-colors"
                                  value={p.courierId || ''}
                                  onChange={e => handleAssignCourier(p.id, e.target.value)}
                                >
                                  <option value="">+ Pilih Kurir</option>
                                  {couriers.filter(c => c.status === 'Aktif').map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                  ))}
                                </select>
                              )}
                            </td>
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-1.5">
                                <button onClick={() => setSelectedPackageDetail(p)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Detail">
                                  <Eye size={14} />
                                </button>
                                <button onClick={() => handleDeletePackage(p.id)} className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all" title="Hapus">
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ── KURIR ── */}
            {adminTab === 'kurir' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                  {/* Left column */}
                  <div className="lg:col-span-1 space-y-5">
                    {/* Add courier */}
                    <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                      <div className="flex items-center gap-2.5 mb-4">
                        <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0"><UserPlus size={14} /></div>
                        <div>
                          <h3 className="text-xs font-bold text-slate-900">Registrasi Kurir Baru</h3>
                          <p className="text-[10px] text-slate-400 font-medium mt-0.5">Tambah driver ke armada.</p>
                        </div>
                      </div>
                      <form onSubmit={handleAddCourier} className="space-y-3">
                        <div>
                          <label className={labelCls}>Nama Lengkap</label>
                          <input type="text" className={inputCls} placeholder="Nama kurir" value={newCourier.name} onChange={e => setNewCourier({ ...newCourier, name: e.target.value })} required />
                        </div>
                        <div>
                          <label className={labelCls}>No. WhatsApp</label>
                          <input type="text" className={inputCls} placeholder="08xx-xxxx-xxxx" value={newCourier.phone} onChange={e => setNewCourier({ ...newCourier, phone: e.target.value })} required />
                        </div>
                        <div>
                          <label className={labelCls}>Zonasi Wilayah</label>
                          <select className={selectCls} value={newCourier.zone} onChange={e => setNewCourier({ ...newCourier, zone: e.target.value })}>
                            <option value="Denpasar Barat">Denpasar Barat</option>
                            <option value="Kuta">Kuta</option>
                            <option value="Gatot Subroto (Gatsu)">Gatot Subroto</option>
                          </select>
                        </div>
                        <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-bold py-3 rounded-xl text-xs tracking-wide transition-all flex items-center justify-center gap-2">
                          <UserPlus size={13} /> Tambah ke Armada
                        </button>
                      </form>
                    </div>

                    {/* Courier list */}
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Users size={11} /> Driver Aktif ({couriers.filter(c => c.status === 'Aktif').length})
                      </p>
                      <div className="space-y-2">
                        {couriers.map(c => {
                          const assigned = packages.filter(p => p.courierId === c.id).length;
                          return (
                            <button key={c.id} onClick={() => setSelectedCourierDetail(c)}
                              className="w-full bg-white border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 p-3.5 rounded-xl flex items-center justify-between shadow-sm transition-all text-left group"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-slate-100 group-hover:bg-blue-100 flex items-center justify-center font-black text-sm text-slate-600 group-hover:text-blue-700 transition-colors flex-shrink-0">
                                  {c.name.charAt(0)}
                                </div>
                                <div>
                                  <strong className="text-slate-900 text-xs font-bold block leading-tight">{c.name}</strong>
                                  <span className="text-slate-400 text-[10px] font-medium flex items-center gap-1 mt-0.5"><Map size={9} /> {c.zone}</span>
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-1.5">
                                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase">{c.status}</span>
                                {assigned > 0 && <span className="text-[9px] font-bold text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded-full">{assigned} paket</span>}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Bulk assignment */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:col-span-2">
                    <div className="flex items-start gap-3.5 mb-6">
                      <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-500/20"><Truck size={17} /></div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Penugasan Massal ke Kurir</h3>
                        <p className="text-xs font-medium text-slate-400 mt-0.5">Pilih kurir, centang paket yang akan diberikan, lalu kirim sekaligus.</p>
                      </div>
                    </div>

                    <form onSubmit={handleBulkAssignPackages} className="space-y-5">
                      <div>
                        <label className={labelCls + " flex items-center gap-1.5"}>
                          <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[9px] font-black flex items-center justify-center flex-shrink-0">1</span>
                          Pilih Kurir Penerima
                        </label>
                        <select className={selectCls} value={bulkCourierId} onChange={e => { setBulkCourierId(e.target.value); setBulkSelectedPackageIds([]); }}>
                          <option value="">— Pilih kurir aktif —</option>
                          {couriers.filter(c => c.status === 'Aktif').map(c => (
                            <option key={c.id} value={c.id}>{c.name} · Zona {c.zone}</option>
                          ))}
                        </select>
                      </div>

                      {bulkCourierId && (
                        <div>
                          <label className={labelCls + " flex items-center gap-1.5 mb-2"}>
                            <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[9px] font-black flex items-center justify-center flex-shrink-0">2</span>
                            Centang Paket
                          </label>
                          {packages.filter(p => p.status === 'Pending di Hub' && p.courierId === null).length === 0 ? (
                            <div className="p-8 bg-emerald-50 border border-emerald-100 border-dashed rounded-xl text-center">
                              <CheckCircle2 size={26} className="text-emerald-500 mx-auto mb-2" />
                              <p className="text-xs font-bold text-emerald-700">Semua paket sudah teralokasi!</p>
                            </div>
                          ) : (
                            <div className="border border-slate-100 rounded-xl overflow-hidden">
                              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                                <span className="text-[10px] font-bold text-slate-500">{packages.filter(p => p.status === 'Pending di Hub' && !p.courierId).length} paket pending</span>
                                <span className="text-[10px] font-bold text-blue-600">{bulkSelectedPackageIds.length} dipilih</span>
                              </div>
                              <div className="max-h-[260px] overflow-y-auto divide-y divide-slate-50">
                                {packages.filter(p => p.status === 'Pending di Hub' && p.courierId === null).map(p => {
                                  const isChecked = bulkSelectedPackageIds.includes(p.id);
                                  return (
                                    <div key={p.id} onClick={() => handleToggleBulkPackageSelection(p.id)} className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${isChecked ? 'bg-blue-50' : 'bg-white hover:bg-slate-50'}`}>
                                      <div className="flex-shrink-0">
                                        {isChecked ? <CheckSquare size={16} className="text-blue-600" /> : <Square size={16} className="text-slate-300" />}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                          <span className="text-[11px] font-bold text-blue-600 font-mono">{p.id}</span>
                                          <span className="text-xs font-semibold text-slate-700 truncate hidden sm:block">{p.customer}</span>
                                        </div>
                                        <p className="text-[10px] text-slate-400 font-medium truncate mt-0.5">{p.destination}</p>
                                      </div>
                                      <span className="text-[10px] bg-white border border-slate-200 px-2 py-0.5 rounded-md text-slate-600 font-semibold flex-shrink-0">{p.weight}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {bulkCourierId && packages.filter(p => p.status === 'Pending di Hub' && !p.courierId).length > 0 && (
                        <button
                          type="submit"
                          disabled={bulkSelectedPackageIds.length === 0}
                          className={`w-full font-bold py-3.5 rounded-xl text-xs tracking-wide transition-all flex items-center justify-center gap-2 ${bulkSelectedPackageIds.length > 0 ? 'bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white shadow-md shadow-blue-600/15' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
                        >
                          <Truck size={14} />
                          Serahkan {bulkSelectedPackageIds.length > 0 ? `${bulkSelectedPackageIds.length} Paket` : 'Paket'} ke Kurir
                        </button>
                      )}
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* ── HISTORY ── */}
            {adminTab === 'history' && (
              <HistoryTab historyData={historyData} couriers={couriers} />
            )}

          </div>

          {/* ── PACKAGE DETAIL MODAL ── */}
          {selectedPackageDetail && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(2,6,23,0.65)', backdropFilter: 'blur(8px)' }} onClick={() => setSelectedPackageDetail(null)}>
              <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col" style={{ maxHeight: '92vh' }} onClick={e => e.stopPropagation()}>
                <div className="flex-shrink-0 bg-gradient-to-r from-slate-900 to-blue-900 p-6 text-white">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-blue-300 text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1.5"><Package size={11} /> Detail Paket Manifes</p>
                      <h2 className="text-xl font-black tracking-tight font-mono">{selectedPackageDetail.id}</h2>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className={`px-3 py-1.5 rounded-full text-[9px] font-black border uppercase tracking-wider ${getStatusStyle(selectedPackageDetail.status)}`}>{selectedPackageDetail.status}</span>
                      <button onClick={() => setSelectedPackageDetail(null)} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors"><X size={15} /></button>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                  {[
                    { title: 'Informasi Asal', icon: <MapPin size={11} className="text-blue-500" />, fields: [{ label: 'Cabang Asal', value: selectedPackageDetail.origin }, { label: 'Alamat Pengirim', value: selectedPackageDetail.origin, full: true }] },
                    { title: 'Informasi Penerima', icon: <MapPin size={11} className="text-emerald-500" />, fields: [{ label: 'Nama Penerima', value: selectedPackageDetail.customer }, { label: 'No. HP', value: '08xx-xxxx-xxxx' }, { label: 'Alamat Tujuan', value: selectedPackageDetail.destination, full: true }] },
                  ].map(sec => (
                    <div key={sec.title}>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">{sec.icon} {sec.title}</h4>
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 grid grid-cols-2 gap-4 text-xs">
                        {sec.fields.map(f => (
                          <div key={f.label} className={f.full ? 'col-span-2' : ''}>
                            <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">{f.label}</p>
                            <p className="font-bold text-slate-900">{f.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5"><Package size={11} className="text-amber-500" /> Detail Paket</h4>
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                      {[
                        { label: 'Isi Paket', value: selectedPackageDetail.item },
                        { label: 'Berat', value: selectedPackageDetail.weight },
                        { label: 'Layanan', value: 'Reguler' },
                        { label: 'Tgl. Kirim', value: '10 Jun 2026' },
                        { label: 'Estimasi Tiba', value: selectedPackageDetail.eta || '1–2 Hari Kerja', highlight: selectedPackageDetail.status === 'Selesai' ? 'text-emerald-600' : 'text-blue-600' },
                      ].map(f => (
                        <div key={f.label}>
                          <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">{f.label}</p>
                          <p className={`font-bold ${f.highlight || 'text-slate-900'}`}>{f.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5"><Truck size={11} className="text-purple-500" /> Kurir Pengantar</h4>
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs">
                      {selectedPackageDetail.courierId ? (() => {
                        const c = couriers.find(c => c.id === selectedPackageDetail.courierId);
                        return c ? (
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0">{c.name.charAt(0)}</div>
                            <div className="flex-1 min-w-0">
                              <p className="font-black text-slate-900">{c.name}</p>
                              <p className="text-[10px] text-slate-500 font-medium mt-0.5 flex items-center gap-1.5"><Map size={10} /> {c.zone} · 📞 {c.phone}</p>
                            </div>
                            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-lg text-[10px] font-bold">Aktif</span>
                          </div>
                        ) : <p className="text-slate-400">Data kurir tidak tersedia</p>;
                      })() : (
                        <div className="flex items-center gap-2 text-slate-500">
                          <AlertTriangle size={14} className="text-amber-500" />
                          <span className="text-sm font-medium">Belum ada kurir yang ditugaskan</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5"><Activity size={11} className="text-cyan-500" /> Riwayat Tracking</h4>
                    <div className="relative">
                      <div className="absolute left-[18px] top-5 bottom-5 w-px bg-slate-100" />
                      {[
                        { time: '10 Jun 2026, 07:00', desc: `Diterima di ${selectedPackageDetail.origin}`, done: true },
                        { time: '10 Jun 2026, 09:30', desc: 'Diproses di Hub Denpasar Central', done: selectedPackageDetail.status !== 'Pending di Hub' },
                        { time: selectedPackageDetail.status === 'Selesai' ? '10 Jun 2026, 15:00' : '—', desc: 'Dalam perjalanan ke penerima', done: selectedPackageDetail.status === 'Dalam Perjalanan' || selectedPackageDetail.status === 'Selesai' },
                        { time: selectedPackageDetail.status === 'Selesai' ? '10 Jun 2026, 17:00' : '—', desc: 'Paket diterima oleh penerima', done: selectedPackageDetail.status === 'Selesai' },
                      ].map((step, i) => (
                        <div key={i} className="flex items-start gap-3 relative z-10 py-2.5">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 border-2 border-white shadow-sm ${step.done ? 'bg-emerald-500' : 'bg-slate-100'}`}>
                            {step.done ? <CheckCircle2 size={15} className="text-white" /> : <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />}
                          </div>
                          <div className={`flex-1 pt-1 ${!step.done ? 'opacity-40' : ''}`}>
                            <p className="text-xs font-bold text-slate-900">{step.desc}</p>
                            <p className="text-[10px] text-slate-400 font-medium mt-0.5">{step.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex-shrink-0 px-6 py-4 border-t border-slate-100 flex justify-end bg-slate-50">
                  <button onClick={() => setSelectedPackageDetail(null)} className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors">Tutup</button>
                </div>
              </div>
            </div>
          )}

          {/* ── COURIER DETAIL MODAL ── */}
          {selectedCourierDetail && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(2,6,23,0.65)', backdropFilter: 'blur(8px)' }} onClick={() => setSelectedCourierDetail(null)}>
              <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col" style={{ maxHeight: '92vh' }} onClick={e => e.stopPropagation()}>
                <div className="flex-shrink-0 bg-gradient-to-r from-[#09090B] to-slate-800 p-6 text-white">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1.5"><Users size={11} /> Profil Kurir</p>
                      <h2 className="text-xl font-black">{selectedCourierDetail.name}</h2>
                      <p className="text-slate-400 text-xs font-medium mt-1.5 flex items-center gap-3">
                        <span className="flex items-center gap-1"><Map size={11} /> {selectedCourierDetail.zone}</span>
                        <span>📞 {selectedCourierDetail.phone}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="px-3 py-1.5 bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 rounded-full text-[10px] font-black uppercase">{selectedCourierDetail.status}</span>
                      <button onClick={() => setSelectedCourierDetail(null)} className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors"><X size={15} /></button>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: 'Total', value: totalPackage, bg: 'bg-slate-50', text: 'text-slate-900' },
                      { label: 'Selesai', value: selesaiCount, bg: 'bg-emerald-50', text: 'text-emerald-700' },
                      { label: 'Diantar', value: perjalananCount, bg: 'bg-blue-50', text: 'text-blue-700' },
                      { label: 'Pending', value: pendingCount, bg: 'bg-amber-50', text: 'text-amber-700' },
                    ].map(({ label, value, bg, text }) => (
                      <div key={label} className={`${bg} border border-slate-100 rounded-xl p-4 text-center`}>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">{label}</p>
                        <h3 className={`text-2xl font-black ${text}`}>{value}</h3>
                      </div>
                    ))}
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5"><TrendingUp size={13} className="text-blue-500" /> Target Harian</span>
                      <span className="text-xs font-black text-slate-900">{totalPackage} / {selectedCourierDetail.target}</span>
                    </div>
                    <div className="h-2 bg-white border border-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-700" style={{ width: `${Math.min((totalPackage / (selectedCourierDetail.target || 1)) * 100, 100)}%` }} />
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-1.5">{Math.round((totalPackage / (selectedCourierDetail.target || 1)) * 100)}% target tercapai</p>
                  </div>

                  <div className="border border-slate-100 rounded-xl overflow-hidden">
                    <div className="bg-slate-50 px-4 py-3 flex items-center gap-2 border-b border-slate-100">
                      <Package size={13} className="text-slate-500" />
                      <span className="text-xs font-bold text-slate-700">Daftar Paket</span>
                      <span className="text-[10px] font-bold text-slate-400 bg-white border border-slate-200 px-2 py-0.5 rounded-full ml-1">{courierPackages.length}</span>
                    </div>
                    {courierPackages.length === 0 ? (
                      <div className="p-10 text-center">
                        <Package size={26} className="text-slate-200 mx-auto mb-2" />
                        <p className="text-sm font-bold text-slate-400">Belum ada paket</p>
                      </div>
                    ) : (
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100">
                            {['Resi', 'Customer', 'Barang', 'Status'].map(col => (
                              <th key={col} className="p-3.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {courierPackages.map(p => (
                            <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-3.5 font-bold text-blue-600 font-mono text-[11px]">{p.id}</td>
                              <td className="p-3.5 font-semibold text-slate-800">{p.customer}</td>
                              <td className="p-3.5 text-slate-600">{p.item}</td>
                              <td className="p-3.5">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold border ${getStatusStyle(p.status)}`}>
                                  <div className={`w-1.5 h-1.5 rounded-full ${getStatusDot(p.status)}`} />
                                  {p.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                <div className="flex-shrink-0 px-6 py-4 border-t border-slate-100 flex justify-end bg-slate-50">
                  <button onClick={() => setSelectedCourierDetail(null)} className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors">Tutup</button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // GUEST / LANDING VIEW
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col overflow-x-hidden antialiased selection:bg-blue-200">

      {/* Hero */}
      <section className="w-full min-h-screen relative bg-[#00174F] flex flex-col">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: `url(${bgHomepage})` }} />
        <div className="absolute inset-0 bg-gradient-to-r from-[#00174F]/95 via-[#00174F]/70 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#00174F]/60 via-transparent to-transparent pointer-events-none" />

        <nav className="w-full max-w-7xl mx-auto px-6 sm:px-8 pt-6 flex items-center justify-between relative z-20">
          <img src={logoTiki} alt="Logo TIKI" className="h-9 w-auto object-contain cursor-pointer" onClick={() => setUserRole('guest')} />
          <button onClick={() => setShowAdminLogin(true)} className="group flex items-center gap-2 text-white text-xs font-bold px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 backdrop-blur-md transition-all">
            <UserCog size={13} className="group-hover:rotate-12 transition-transform" /> Portal Staf Bali
          </button>
        </nav>

        <div className="w-full max-w-7xl mx-auto flex-1 flex flex-col justify-center px-6 sm:px-8 pb-20 relative z-20 text-white">
          <div className="max-w-2xl space-y-7">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <MapPin size={11} className="text-blue-300" /> Distribusi Last-Mile · Area Bali
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.04]">
              Kirim Cepat,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Tepat Waktu.</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base font-medium leading-relaxed max-w-lg">
              Sistem integrasi kurir internal TIKI Hub Denpasar Central. Memantau pergerakan manifes logistik dari gerbang utama hingga depan pintu customer.
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-2">
              <button onClick={() => document.getElementById('fitur-utama').scrollIntoView({ behavior: 'smooth' })} className="inline-flex items-center gap-2.5 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-sm font-black px-7 py-3.5 rounded-2xl shadow-[0_8px_24px_-4px_rgba(37,99,235,0.5)] transition-all duration-200">
                <Search size={16} /> Lacak Paket Sekarang
              </button>
              <button onClick={() => document.getElementById('fitur-utama').scrollIntoView({ behavior: 'smooth' })} className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-bold flex items-center gap-1.5">
                Cek Tarif Pengiriman <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>

        <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-8 pb-10">
          <div className="flex flex-wrap items-center gap-6 text-white/60 text-[11px] font-medium">
            <span className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-emerald-400" /> 99.4% Ketepatan Waktu</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span className="flex items-center gap-1.5"><Truck size={12} className="text-blue-400" /> 10 Armada Aktif</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span className="flex items-center gap-1.5"><MapPin size={12} className="text-cyan-400" /> 3 Cabang Terintegrasi</span>
          </div>
        </div>
      </section>

      {/* Track & Tarif */}
      <section id="fitur-utama" className="py-20 px-6 sm:px-8 w-full bg-slate-50">
        <div className="max-w-4xl mx-auto">
          <div className="relative flex bg-white border border-slate-200 p-1 rounded-2xl mb-8 w-full max-w-xs mx-auto shadow-sm">
            <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-slate-900 rounded-xl shadow-md transition-all duration-300 ${heroTab === 'track' ? 'left-1' : 'left-[calc(50%+3px)]'}`} />
            {['track', 'ongkir'].map(tab => (
              <button key={tab} onClick={() => setHeroTab(tab)} className={`relative z-10 flex-1 py-2.5 text-sm font-black rounded-xl transition-colors duration-200 flex items-center justify-center gap-2 ${heroTab === tab ? 'text-white' : 'text-slate-500 hover:text-slate-700'}`}>
                {tab === 'track' ? <><Search size={15} /> Lacak</> : <><CreditCard size={15} /> Tarif</>}
              </button>
            ))}
          </div>

          <div className="bg-white border border-slate-200/70 rounded-3xl p-6 sm:p-10 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.08)] min-h-[440px]">

            {heroTab === 'track' && (
              <div>
                {!trackedPackage ? (
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
                    <div className="md:col-span-3 space-y-6">
                      <div>
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5 mb-1.5"><Search className="text-blue-600" size={22} /> Lacak Posisi Paket</h2>
                        <p className="text-slate-500 text-sm font-medium">Masukkan nomor resi untuk memantau status kurir last-mile secara live.</p>
                      </div>
                      <form onSubmit={handleTrackResi} className="flex flex-col sm:flex-row gap-2.5">
                        <div className="flex-1 relative group">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={16} />
                          <input type="text" placeholder="Nomor resi (Cth: TIKI-DPS-001)" className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all uppercase placeholder:normal-case placeholder:font-normal placeholder:text-slate-400" value={searchResi} onChange={e => setSearchResi(e.target.value)} />
                        </div>
                        <button type="submit" className="px-5 py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2">
                          Lacak <ArrowRight size={15} />
                        </button>
                      </form>
                      <div className="bg-slate-50 border border-slate-200/70 p-4 rounded-2xl">
                        <div className="flex items-center gap-2 mb-3"><Info size={13} className="text-blue-500" /><span className="text-[11px] font-black uppercase tracking-wider text-slate-500">Coba Resi Demo</span></div>
                        <div className="flex flex-wrap gap-2">
                          {[{ id: 'TIKI-DPS-001', color: 'text-amber-500', label: 'Pending' }, { id: 'TIKI-DPS-002', color: 'text-blue-500', label: 'Dikirim' }, { id: 'TIKI-DPS-003', color: 'text-emerald-500', label: 'Selesai' }].map(({ id, color, label }) => (
                            <button key={id} type="button" onClick={() => setSearchResi(id)} className="px-3 py-2 bg-white hover:bg-blue-50 text-slate-700 border border-slate-200 hover:border-blue-200 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 group">
                              <Package size={11} className={`${color} group-hover:scale-110 transition-transform`} /> {id}
                              <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${label === 'Pending' ? 'bg-amber-50 text-amber-600' : label === 'Dikirim' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>{label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="md:col-span-2 bg-[#09090B] text-slate-300 rounded-2xl p-5 border border-slate-800 flex flex-col overflow-hidden relative">
                      <div className="flex items-center gap-2 border-b border-slate-800/70 pb-3.5 mb-4">
                        <Activity size={14} className="text-cyan-400 animate-pulse" />
                        <h4 className="text-[11px] font-black text-white uppercase tracking-wider">Live Hub Insights</h4>
                      </div>
                      <div className="space-y-4 flex-1">
                        {[
                          { icon: <ShieldCheck size={13} />, title: '99.4% On-Time Delivery', desc: 'SLA ketepatan armada kurir area Kuta & Denpasar', color: 'text-emerald-400 bg-emerald-500/10' },
                          { icon: <Truck size={13} />, title: 'Zonasi Last-Mile Aktif', desc: '3 sub-cabang terintegrasi tanpa hambatan transit', color: 'text-amber-400 bg-amber-500/10' },
                          { icon: <Clock size={13} />, title: '24/7 Digital Monitoring', desc: 'Gudang sentral dilengkapi scan manifes otomatis', color: 'text-blue-400 bg-blue-500/10' },
                        ].map(({ icon, title, desc, color }) => (
                          <div key={title} className="flex items-start gap-3">
                            <div className={`p-2 ${color} rounded-lg flex-shrink-0 mt-0.5`}>{icon}</div>
                            <div>
                              <p className="text-white text-xs font-black leading-tight">{title}</p>
                              <p className="text-[10px] text-slate-500 font-medium mt-1 leading-relaxed">{desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="pt-4 mt-4 border-t border-slate-800/60 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500 font-bold">OPERASIONAL NORMAL</span>
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                          <span className="text-[10px] text-emerald-500 font-bold">Live</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="max-w-xl mx-auto">
                    {trackedPackage === 'not_found' ? (
                      <div className="flex flex-col items-center justify-center p-10 bg-red-50 border border-red-100 rounded-3xl text-center space-y-3">
                        <div className="w-14 h-14 bg-red-100 text-red-500 rounded-2xl flex items-center justify-center"><AlertTriangle size={26} /></div>
                        <h4 className="text-lg font-black text-slate-900">Resi Tidak Ditemukan</h4>
                        <p className="text-sm font-medium text-slate-500 max-w-xs">Format: <span className="font-black text-slate-700">TIKI-DPS-001</span></p>
                        <button onClick={() => setTrackedPackage(null)} className="mt-2 text-sm font-bold text-red-600 bg-red-100 hover:bg-red-200 px-4 py-2 rounded-xl transition-colors">← Coba Lagi</button>
                      </div>
                    ) : (
                      <div className="bg-white border-2 border-slate-100 rounded-3xl overflow-hidden shadow-lg hover:border-blue-100 transition-colors">
                        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Nomor Manifes</p>
                            <h4 className="text-lg font-black text-blue-600 font-mono">{trackedPackage.id}</h4>
                          </div>
                          <span className={`px-3.5 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-wider flex items-center gap-1.5 ${getStatusStyle(trackedPackage.status)}`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${getStatusDot(trackedPackage.status)}`} /> {trackedPackage.status}
                          </span>
                        </div>
                        <div className="p-5 sm:p-6 space-y-5">
                          <div className="flex items-center justify-between gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-100">
                            {[
                              { icon: <Package size={16} />, label: 'Asal', value: trackedPackage.origin.replace('Cabang ', ''), textCls: 'text-slate-800' },
                              null,
                              { icon: <MapPin size={16} />, label: 'Tujuan', value: trackedPackage.destination.split(' ').slice(0, 2).join(' '), textCls: 'text-slate-800' },
                            ].map((item, i) => item === null ? (
                              <div key={i} className="flex-1 flex flex-col items-center">
                                <div className="w-full h-px border-t-2 border-dashed border-blue-200 relative">
                                  <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center ${trackedPackage.status === 'Selesai' ? 'bg-emerald-500' : 'bg-blue-500'}`}>
                                    <Truck size={10} className="text-white" />
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div key={i} className="flex flex-col items-center text-center gap-2 flex-1">
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 shadow-sm ${i === 0 ? 'bg-white text-slate-500 border-slate-200' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>{item.icon}</div>
                                <div>
                                  <p className={`text-[9px] font-black uppercase tracking-wider ${i === 0 ? 'text-slate-400' : 'text-blue-400'}`}>{item.label}</p>
                                  <p className={`text-[11px] font-black mt-0.5 ${item.textCls}`}>{item.value}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100"><p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Penerima</p><p className="text-sm font-black text-slate-900">{trackedPackage.customer}</p></div>
                            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100"><p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Isi Paket</p><p className="text-sm font-black text-slate-900 truncate">{trackedPackage.item} <span className="text-slate-400 font-medium text-xs">({trackedPackage.weight})</span></p></div>
                          </div>
                          <div className={`flex items-center gap-4 p-4 rounded-2xl border ${trackedPackage.status === 'Selesai' ? 'bg-emerald-50 border-emerald-100' : trackedPackage.status === 'Dalam Perjalanan' ? 'bg-blue-50 border-blue-100' : 'bg-amber-50 border-amber-100'}`}>
                            <div className={`p-2.5 rounded-xl flex-shrink-0 ${trackedPackage.status === 'Selesai' ? 'bg-emerald-100 text-emerald-600' : trackedPackage.status === 'Dalam Perjalanan' ? 'bg-blue-100 text-blue-600' : 'bg-amber-100 text-amber-600'}`}><Clock size={18} /></div>
                            <div>
                              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-0.5">Estimasi Sampai</p>
                              <p className={`text-base font-black ${trackedPackage.status === 'Selesai' ? 'text-emerald-700' : trackedPackage.status === 'Dalam Perjalanan' ? 'text-blue-700' : 'text-amber-700'}`}>
                                {trackedPackage.status === 'Selesai' ? '✓ Paket Telah Terkirim' : trackedPackage.eta && trackedPackage.eta !== 'Menunggu Driver' ? trackedPackage.eta : '1–2 Hari Kerja'}
                              </p>
                            </div>
                          </div>
                          <div className="text-center">
                            <button onClick={() => { setTrackedPackage(null); setSearchResi(''); }} className="text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-100 px-5 py-2.5 rounded-xl transition-all inline-flex items-center gap-1.5">
                              ← Lacak Resi Lain
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {heroTab === 'ongkir' && (
              <div>
                <div className="text-center mb-8">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Kalkulator Tarif</h2>
                  <p className="text-slate-500 text-sm font-medium mt-1.5">Estimasi biaya pengiriman antarcabang Bali.</p>
                </div>
                <form onSubmit={handleCalcOngkir} className="max-w-2xl mx-auto bg-slate-50/70 border border-slate-200/70 p-6 rounded-2xl space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { icon: <Map size={15} />, ph: 'Kota/Cabang asal', val: ongkirForm.origin, cb: v => setOngkirForm({ ...ongkirForm, origin: v }) },
                      { icon: <MapPin size={15} />, ph: 'Kota/Cabang tujuan', val: ongkirForm.dest, cb: v => setOngkirForm({ ...ongkirForm, dest: v }) },
                    ].map(({ icon, ph, val, cb }, i) => (
                      <div key={i} className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">{icon}</div>
                        <input type="text" placeholder={ph} className="w-full bg-white border border-slate-200 rounded-xl py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all placeholder:font-normal placeholder:text-slate-400" value={val} onChange={e => cb(e.target.value)} required />
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                      <Package size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input type="number" min="1" placeholder="Berat" className="w-full bg-white border border-slate-200 rounded-xl py-3.5 pl-11 pr-12 text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all placeholder:font-normal placeholder:text-slate-400" value={ongkirForm.weight} onChange={e => setOngkirForm({ ...ongkirForm, weight: parseInt(e.target.value) || 1 })} />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">KG</span>
                    </div>
                    <button type="submit" className="sm:w-40 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white font-black py-3.5 rounded-xl text-sm tracking-wide transition-all shadow-md flex justify-center items-center gap-2">
                      Hitung <ArrowRight size={15} />
                    </button>
                  </div>
                </form>
                {ongkirResult && (
                  <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                    <div className="bg-white border-2 border-slate-100 rounded-2xl p-6 hover:border-slate-200 transition-all">
                      <div className="flex items-center gap-2 mb-3"><Truck size={14} className="text-slate-500" /><p className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Reguler Service</p></div>
                      <h4 className="text-2xl font-black text-slate-900">Rp {ongkirResult.regular.toLocaleString()}</h4>
                      <p className="text-xs text-slate-500 font-medium mt-2">Estimasi 1–2 hari kerja.</p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-600 to-blue-800 border-2 border-blue-500 rounded-2xl p-6 shadow-[0_12px_30px_-8px_rgba(37,99,235,0.4)] relative overflow-hidden sm:-translate-y-1">
                      <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-950 text-[9px] font-black px-3 py-1.5 rounded-bl-2xl uppercase flex items-center gap-1"><Zap size={11} /> Tercepat</div>
                      <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3"><Clock size={14} className="text-blue-200" /><p className="text-[11px] font-black text-blue-200 uppercase tracking-wider">Over Night Service</p></div>
                        <h4 className="text-2xl font-black text-white">Rp {ongkirResult.express.toLocaleString()}</h4>
                        <p className="text-xs text-blue-200 font-medium mt-2">Garansi tiba esok hari.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Keunggulan */}
      <section className="bg-white border-y border-slate-200/70 py-20 w-full">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 border border-blue-100 px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-widest mb-4"><ShieldCheck size={11} /> Keunggulan Kami</div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Mengapa Memilih TIKI Bali?</h2>
            <p className="text-slate-500 text-sm font-medium mt-2 leading-relaxed">Infrastruktur logistik modern untuk menjamin kenyamanan pengiriman di seluruh area Pulau Dewata.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: <Clock size={20} />, color: 'blue', title: 'Ketepatan Waktu Tinggi', desc: 'Manajemen rute pintar membuat armada kami memproses manifes logistik tanpa penundaan berlebih di gudang hub.' },
              { icon: <CheckCircle2 size={20} />, color: 'emerald', title: 'Transparansi Manifes', desc: 'Setiap perpindahan tanggung jawab kurir terekam di database utama sehingga status paket dijamin selalu akurat.' },
              { icon: <MapPin size={20} />, color: 'amber', title: 'Kurir Zonasi Terlatih', desc: 'Armada lokal dipetakan berdasarkan zonasi terkecil untuk penemuan alamat yang lebih cepat.' },
            ].map(({ icon, color, title, desc }) => {
              const colorCls = { blue: 'bg-blue-100 text-blue-700', emerald: 'bg-emerald-100 text-emerald-700', amber: 'bg-amber-100 text-amber-700' }[color];
              return (
                <div key={title} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:shadow-lg hover:shadow-slate-100 hover:-translate-y-0.5 transition-all duration-200 space-y-4">
                  <div className={`w-11 h-11 ${colorCls} rounded-xl flex items-center justify-center`}>{icon}</div>
                  <div><h4 className="text-sm font-black text-slate-900 mb-2">{title}</h4><p className="text-slate-500 text-xs font-medium leading-relaxed">{desc}</p></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Kontak */}
      <section className="py-16 px-6 sm:px-8 w-full bg-slate-50">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Kantor Pusat Regional</p>
            <p className="text-sm font-black text-slate-900">Hub TIKI Denpasar Central</p>
            <p className="text-slate-500 text-xs font-medium leading-relaxed">Jl. Teuku Umar No. 101, Dauh Puri Kauh,<br />Kec. Denpasar Barat, Bali 80113</p>
          </div>
          <div className="space-y-2">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Hubungi Manajemen</p>
            <p className="text-sm font-black text-slate-900">Layanan Pelanggan Lokal</p>
            <div className="text-slate-500 text-xs font-medium space-y-1.5">
              <p className="flex items-center gap-2">📞 (0361) 224678</p>
              <p className="flex items-center gap-2"><Mail size={12} className="text-slate-400" /> support.bali@tiki.id</p>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Jam Operasional</p>
            <p className="text-sm font-black text-slate-900">Senin – Minggu, Setiap Hari</p>
            <div className="text-slate-500 text-xs font-medium space-y-1">
              <p>Penerimaan Manifes: 07:00 – 22:00 WITA</p>
              <p>Pengantaran Last-Mile: Setiap Hari</p>
              <p className="text-emerald-600 font-bold mt-1">* Hari libur nasional tetap melayani</p>
            </div>
          </div>
        </div>
      </section>

      {/* Map */}
      <section className="py-20 px-6 sm:px-8 w-full bg-white border-t border-slate-200/70">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 border border-blue-100 px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-widest"><MapPin size={11} /> Jaringan Bali</div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Cabang TIKI di Bali</h2>
            <p className="text-slate-500 text-sm font-medium max-w-md mx-auto">Temukan hub dan cabang TIKI terdekat di seluruh wilayah Pulau Dewata.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 rounded-3xl overflow-hidden border border-slate-200 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.08)]">
              <iframe title="Cabang TIKI Bali" src="https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d126103.91!2d115.17!3d-8.67!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1sTIKI%20Denpasar%20Bali!5e0!3m2!1sid!2sid!4v1718020000000!5m2!1sid!2sid" width="100%" height="400" style={{ border: 0, display: 'block' }} allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <div className="space-y-3">
              {[
                { label: 'Hub Utama — Denpasar Central', lines: ['Jl. Teuku Umar No. 101', 'Dauh Puri Kauh, Denpasar Barat'], color: 'blue' },
                { label: 'Cabang Renon', lines: ['Jl. Raya Puputan No. 24', 'Renon, Denpasar Selatan'], color: 'emerald' },
                { label: 'Cabang Gatot Subroto', lines: ['Jl. Gatot Subroto No. 55', 'Tonja, Denpasar Utara'], color: 'amber' },
              ].map(({ label, lines, color }, i) => {
                const c = { blue: 'bg-blue-100 text-blue-600 border-blue-100', emerald: 'bg-emerald-100 text-emerald-600 border-emerald-100', amber: 'bg-amber-100 text-amber-600 border-amber-100' }[color];
                const [bg, tc, bc] = c.split(' ');
                return (
                  <div key={i} className={`bg-white border ${bc} rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow`}>
                    <div className="flex items-start gap-3">
                      <div className={`p-2.5 rounded-xl flex-shrink-0 ${bg} ${tc}`}><MapPin size={15} /></div>
                      <div><p className="text-xs font-black text-slate-900 mb-1">{label}</p>{lines.map((l, j) => <p key={j} className="text-[11px] text-slate-500 font-medium">{l}</p>)}</div>
                    </div>
                  </div>
                );
              })}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Kontak & Jam Operasional</p>
                <div className="space-y-2 text-xs font-medium text-slate-600">
                  <div className="flex items-center gap-2"><span className="text-base">📞</span> (0361) 224678</div>
                  <div className="flex items-center gap-2"><Mail size={13} className="text-slate-400 flex-shrink-0" /> support.bali@tiki.id</div>
                  <div className="flex items-start gap-2"><Clock size={13} className="text-slate-400 mt-0.5 flex-shrink-0" /><span>Senin–Minggu · 07:00–22:00 WITA<br /><span className="text-emerald-600 font-bold text-[11px]">Hari libur tetap melayani</span></span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#00174F] text-white">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 py-10">
          <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-8 pb-8 border-b border-white/10">
            <div className="space-y-3 max-w-xs">
              <img src={logoTiki} alt="TIKI" className="h-8 w-auto object-contain brightness-0 invert opacity-90" />
              <p className="text-slate-400 text-xs font-medium leading-relaxed">Hub TIKI Denpasar Central — Sistem manajemen kurir last-mile terintegrasi untuk area Bali.</p>
            </div>
            <div className="grid grid-cols-2 gap-8 text-xs">
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-3">Layanan</p>
                {['Lacak Paket', 'Cek Tarif', 'Cabang Terdekat'].map(l => <p key={l} className="text-slate-400 hover:text-white cursor-pointer transition-colors font-medium">{l}</p>)}
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-3">Perusahaan</p>
                {['Tentang TIKI', 'Syarat & Ketentuan', 'Kebijakan Privasi'].map(l => <p key={l} className="text-slate-400 hover:text-white cursor-pointer transition-colors font-medium">{l}</p>)}
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] text-slate-600">
            <p>© 2026 PT. Citra Van Titipan Kilat (TIKI) · Cabang Hub Bali. Hak Cipta Dilindungi.</p>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-emerald-600 font-bold">Sistem Operasional Normal</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      {showAdminLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(2,6,23,0.75)', backdropFilter: 'blur(12px)' }}>
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-[#00174F] to-blue-800 p-6 text-center relative">
              <button onClick={() => setShowAdminLogin(false)} className="absolute top-4 right-4 w-7 h-7 bg-white/10 hover:bg-white/20 text-white rounded-lg flex items-center justify-center transition-colors"><X size={15} /></button>
              <div className="w-14 h-14 bg-white/10 border border-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3"><Lock size={24} className="text-white" /></div>
              <h3 className="text-lg font-black text-white">Portal Staf Bali</h3>
              <p className="text-blue-200 text-xs font-medium mt-1">Masuk untuk mengelola operasional hub</p>
            </div>
            <div className="p-6">
              <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
                <div>
                  <label className={labelCls}>Username</label>
                  <input type="text" placeholder="Masukkan username" className={inputCls} value={adminCreds.username} onChange={e => setAdminCreds({ ...adminCreds, username: e.target.value })} required />
                </div>
                <div>
                  <label className={labelCls}>Password</label>
                  <input type="password" placeholder="Masukkan password" className={inputCls} value={adminCreds.password} onChange={e => setAdminCreds({ ...adminCreds, password: e.target.value })} required />
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-black py-3.5 rounded-xl text-sm tracking-wide transition-all shadow-md shadow-blue-600/20 mt-2">
                  Login ke Hub Bali
                </button>
              </form>
              <p className="text-center text-[11px] text-slate-400 font-medium mt-4">
                Demo: username <span className="font-black text-slate-700">admin</span> / password <span className="font-black text-slate-700">admin123</span>
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}