// HistoryTab.jsx
import React, { useState, useMemo, useEffect } from 'react';
import { Search, Users, Map, Calendar, ChevronDown, X, History, CheckCheck, TrendingUp, BarChart2, Camera, FileText } from 'lucide-react';
import StatCard from './StatCard';
import PODModal from './PODModal';
import HistoryDetailModal from './HistoryDetailModal';
import { isToday, isThisWeek, isThisMonth, fmtDate } from './helpers';

export default function HistoryTab({ couriers }) {
  const [search, setSearch] = useState('');
  const [filterCourier, setFilterCourier] = useState('');
  const [filterZone, setFilterZone] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [podModal, setPodModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  
  const [historyData, setHistoryData] = useState([]);
  
  // State baru buat nampung data dari API dashboard/summary
  const [stats, setStats] = useState({
    paket_terkirim_hari_ini: 0,
    target_harian: 0,
    stock_paket_aktif: 0,
    total_pendapatan: 0
  });
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Nembak API Dashboard Summary buat StatCard
    fetch('http://192.168.100.44:8080/dashboard/summary')
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error("Gagal fetch stats:", err));

    // 2. Nembak API History (Route udah dibenerin, pake /api/)
    fetch('http://192.168.100.44:8080/api/packages/history')
      .then(res => res.json())
      .then(res => {
        setHistoryData(res.data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Gagal memuat data history:", err);
        setLoading(false);
      });
  }, []);

  const zones = useMemo(() => [...new Set(historyData.map(h => h.courierZone))].sort(), [historyData]);

  const filtered = useMemo(() => historyData.filter(h => {
    const q = search.toLowerCase();
    // Peringatan: property ini (id, customer, destination) bakal error kalau BE lu gak dibenerin!
    const matchSearch = !q || h.id?.toLowerCase().includes(q) || h.customer?.toLowerCase().includes(q) || h.destination?.toLowerCase().includes(q);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm font-semibold text-slate-500 animate-pulse">Memuat data riwayat dari database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* StatCard sekarang pake data asli dari API (stats state) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<CheckCheck size={17} />} label="Paket Terkirim" value={stats.paket_terkirim_hari_ini} color="emerald" sub="Hari ini" />
        <StatCard icon={<Calendar size={17} />} label="Target Harian" value={stats.target_harian} color="blue" sub="Standar operasional" />
        <StatCard icon={<TrendingUp size={17} />} label="Stock Paket Aktif" value={stats.stock_paket_aktif} color="indigo" sub="Belum terkirim" />
        <StatCard icon={<BarChart2 size={17} />} label="Total Pendapatan" value={`Rp ${stats.total_pendapatan.toLocaleString('id-ID')}`} color="amber" sub="Estimasi kasar" />
      </div>

      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input type="text" placeholder="Cari resi, nama penerima..." className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="relative">
            <Users size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select className={filterSelectCls} value={filterCourier} onChange={e => setFilterCourier(e.target.value)}>
              <option value="">Semua Kurir</option>
              {couriers && couriers.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
            </select>
            <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
          <div className="relative">
            <Map size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select className={filterSelectCls} value={filterZone} onChange={e => setFilterZone(e.target.value)}>
              <option value="">Semua Zona</option>
              {zones.map(z => <option key={z} value={z}>{z}</option>)}
            </select>
            <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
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
            <button onClick={() => { setSearch(''); setFilterCourier(''); setFilterZone(''); setFilterDate(''); }} className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition-colors whitespace-nowrap">
              <X size={12} /> Reset
            </button>
          )}
        </div>
      </div>

      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-emerald-50 rounded-lg flex items-center justify-center">
              <History size={14} className="text-emerald-600" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">Riwayat Pengiriman Selesai</h4>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{filtered.length}</span>
          </div>
        </div>
        
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center mb-4"><History size={24} className="text-slate-300" /></div>
            <h4 className="text-sm font-bold text-slate-500 mb-1">{hasFilters ? 'Tidak Ada Hasil' : 'Belum Ada Riwayat'}</h4>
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
                {filtered.map((h, i) => (
                  <tr key={h.id || i} className="hover:bg-slate-50/70 transition-colors group">
                    <td className="py-3.5 px-4">
                      <span className="text-blue-600 font-bold text-[11px] font-mono block">{h.id || 'N/A'}</span>
                      <span className="text-slate-600 font-medium text-[11px] mt-0.5 block">{h.item || h.description || '-'}</span>
                      <span className="text-slate-400 text-[10px]">{h.weight ? `${h.weight} Kg` : '-'}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-900 font-bold text-[11px] block">{h.customer || '-'}</span>
                      <span className="text-slate-400 text-[10px] truncate block max-w-[150px]" title={h.destination}>{h.destination || '-'}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-blue-50 flex items-center justify-center font-bold text-xs text-slate-600 group-hover:text-blue-700 transition-colors flex-shrink-0">
                          {h.courierName ? h.courierName.charAt(0) : 'K'}
                        </div>
                        <div>
                          <span className="text-slate-800 font-bold text-[11px] block">{h.courierName || '-'}</span>
                          <span className="text-slate-400 text-[10px] flex items-center gap-0.5"><Map size={9} /> {h.courierZone || '-'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-700 font-bold text-[11px] block">{h.dateCompleted ? fmtDate(h.dateCompleted) : (h.time ? fmtDate(h.time) : '-')}</span>
                      <span className="text-slate-400 text-[10px]">
                        {h.dateCompleted ? new Date(h.dateCompleted).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : (h.time ? new Date(h.time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-')} WITA
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button onClick={() => setPodModal(h)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 hover:border-emerald-300 rounded-lg text-[10px] font-bold transition-all group/btn">
                        <Camera size={11} className="group-hover/btn:scale-110 transition-transform" /> Lihat Bukti
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <button onClick={() => setDetailModal(h)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 hover:border-blue-300 rounded-lg text-[10px] font-bold transition-all group/btn">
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
}