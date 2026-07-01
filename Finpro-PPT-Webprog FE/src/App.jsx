// App.jsx
import React, { useState, useEffect }  from 'react';
import axios from "axios"; 
import bgHomepage from './background2.png';
import logoTiki from './logotiki.png';
import LiveTracking from './LiveTracking';

// Import komponen-komponen yang sudah kita pecah tadi
import { initialCouriersBali, generateHistory, getStatusStyle, getStatusDot, fmtFullDate as formatDate, fmtTime as formatTime } from './helpers';
import StatCard from './StatCard';
import HistoryTab from './HistoryTab';

// Import Icons (Hanya yang dipakai di App.jsx saja)
import {
  Package, MapPin, Search, LogOut, X,
  AlertTriangle, CreditCard, ArrowRight, Mail,
  UserCog, Lock, Clock, CheckCircle2, UserPlus,
  Map, Edit3, LayoutDashboard, ClipboardList,
  Users, Trash2, Truck, Zap, Info, ShieldCheck, Activity,
  Eye, CheckSquare, Square, BarChart2, TrendingUp, History
} from 'lucide-react';

const BASE_URL = "http://192.168.100.44:8080"; 

export default function App() {
  // === STATE MANAGEMENT ===
  const [userRole, setUserRole] = useState(() => localStorage.getItem('userRole') || 'guest');
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [adminTab, setAdminTab] = useState(() => localStorage.getItem('adminTab') || 'dashboard');

  const handleTabChange = (tabName) => {
    setAdminTab(tabName);
    localStorage.setItem('adminTab', tabName);
  };

  const [heroTab, setHeroTab] = useState('track');
  const [currentPage, setCurrentPage] = useState('home'); // 'home' | 'tentang' | 'syarat' | 'privasi'
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminCreds, setAdminCreds] = useState({ username: '', password: '' });
  const [packages, setPackages] = useState([]);
  const [couriers, setCouriers] = useState(initialCouriersBali);
  const [namaStateBaru, setNamaStateBaru] = useState(0);
  const [newCourier, setNewCourier] = useState({ name: '', phone: '', zone: '', email: '', password: '' });
  const [updateForm, setUpdateForm] = useState({ resi: '', status: 'Dalam Perjalanan', courierId: '' });
  const [updatePreview, setUpdatePreview] = useState(null);
  const [bulkCourierId, setBulkCourierId] = useState('');
  const [bulkSelectedPackageIds, setBulkSelectedPackageIds] = useState([]);
  const [selectedPackages, setSelectedPackages] = useState([]);
  const [searchResi, setSearchResi] = useState('');
  const [trackedPackage, setTrackedPackage] = useState(null);
  const [ongkirForm, setOngkirForm] = useState({ origin: '', dest: '', weight: 1 });
  const [ongkirResult, setOngkirResult] = useState(null);
  const [selectedPackageDetail, setSelectedPackageDetail] = useState(null);
  const [selectedCourierDetail, setSelectedCourierDetail] = useState(null);
  const [cities, setCities] = useState([]);
  const [newPackage, setNewPackage] = useState({ id: '', customer: '', item: '', origin: 'Cabang Teuku Umar', destination: '', weight: '1.0 Kg' });
  
  // Ini yang kelupaan lu masukin:
  const [dashboardStats, setDashboardStats] = useState({
    paket_terkirim_hari_ini: 0,
    target_harian: 170,
    stock_paket_aktif: 0,
    total_pendapatan: 0
  });
  
  // Perhatiin ada "setSystemLogs"-nya sekarang:
  const [systemLogs, setSystemLogs] = useState([]);

  // Jam live untuk Header Dashboard (Asia/Jakarta / WIB), tick tiap detik
  // supaya tanggal & jam selalu ikut waktu perangkat tanpa perlu refresh halaman.
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const clockTimer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(clockTimer);
  }, []);
  

  // === DATA FETCHING ===
  const fetchPackagesFromDB = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/packages`);
      const dataBackend = res.data.data || res.data || [];
      const mappedPackages = dataBackend.map(pkg => {
        // Penerjemah dari bahasa DB ke bahasa UI
        let dbStatus = pkg.status || pkg.Status || 'pending';
        let uiStatus = dbStatus;
        
        if (dbStatus === 'pending') uiStatus = 'Pending di Hub';
        if (dbStatus === 'on_delivery') uiStatus = 'Dalam Perjalanan';
        if (dbStatus === 'delivered') uiStatus = 'Selesai';
        if (dbStatus === 'failed') uiStatus = 'DEX (Antar Ulang)';

        return {
          id: pkg.tracking_number || pkg.TrackingNumber,
          customer: pkg.recipient_name || pkg.RecipientName,
          destination: pkg.recipient_address || pkg.RecipientAddress,
          weight: pkg.weight || pkg.Weight,
          status: uiStatus, // Ini yang dipake di layar
          item: 'Paket Reguler', 
          origin: pkg.origin ? `Cabang ${pkg.origin}` : 'Cabang Teuku Umar',
          courierId: pkg.courier_id || pkg.CourierID || null
        };
      });
      setPackages(mappedPackages);
    } catch (error) {
      console.error("Gagal menarik data paket dari Backend:", error);
    }
  };

  
  const fetchCouriersFromDB = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/api/couriers`);
      if (response.data && response.data.data) {
        setCouriers(response.data.data);
      }
    } catch (error) {
      console.error("Gagal load kurir dari database:", error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      // Ambil data angka buat StatCard
      const resStats = await axios.get(`${BASE_URL}/dashboard/summary`);
      setDashboardStats(resStats.data);

      // Ambil data log aktivitas terbaru
      const resLogs = await axios.get(`${BASE_URL}/dashboard/activities`);
      const mappedLogs = (resLogs.data.data || []).map((log, index) => ({
        id: index,
        message: log.description,
        status: log.status,
        time: formatTime(log.time) // pakai timezone Asia/Jakarta eksplisit, bukan timezone browser
      }));
      setSystemLogs(mappedLogs);
    } catch (error) {
      console.error("Gagal load data dashboard:", error);
    }
  };

  useEffect(() => {
    fetchPackagesFromDB();
    fetchCouriersFromDB();
    fetchDashboardData(); 
    fetchCities();

    const intervalLiveTracking = setInterval(() => {
      fetchPackagesFromDB();
      fetchDashboardData(); 
    }, 10000);
    return () => clearInterval(intervalLiveTracking);
  }, []);


  // === HANDLERS ===
  const handleAdminLoginSubmit = (e) => {
    e.preventDefault();
    if (adminCreds.username === 'admin' && adminCreds.password === 'admin123') {
      setUserRole('admin'); setIsLoggedIn(true); setShowAdminLogin(false);
      localStorage.setItem('userRole', 'admin'); localStorage.setItem('isLoggedIn', 'true');
      handleTabChange('dashboard'); setAdminCreds({ username: '', password: '' });
    } else { 
      alert('Username atau password salah!'); 
    }
  };

  const fetchCities = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/api/public/cities`);
    // Mengambil array kota dari struktur JSON bawaan RajaOngkir
    const cityData = response.data.rajaongkir.results;
    setCities(cityData);
  } catch (error) {
    console.error("Gagal mengambil data kota:", error);
  }
};

  const handleLogout = () => { 
    setIsLoggedIn(false); setUserRole('guest'); 
    localStorage.removeItem('userRole'); localStorage.removeItem('isLoggedIn'); localStorage.removeItem('adminTab');
    setTrackedPackage(null); setOngkirResult(null); 
  };

  const handleAssignCourier = async (packageId, courierId) => {
    // 1. Ubah di layar duluan biar keliatan cepet (Optimistic Update)
    setPackages(packages.map(p => p.id === packageId ? { ...p, courierId: courierId ? parseInt(courierId) : null, status: courierId ? 'Dalam Perjalanan' : 'pending' } : p));

    // Kalau kosong (+ Pilih Kurir), gak usah hit API
    if (!courierId) return;

    try {
      // 2. TEMBAK KE DATABASE GOLANG
      await axios.put(`${BASE_URL}/api/packages/${packageId}/assign`, {
        courier_id: parseInt(courierId) // Sesuaikan huruf kecil/besar dengan struct Golang-mu
      });
      console.log(`Paket ${packageId} sukses diserahkan ke kurir ${courierId}`);
      
    } catch (error) {
      console.error("Gagal menugaskan kurir:", error);
      alert("Gagal menugaskan kurir ke Database! Cek terminal backend.");
      // 3. Kalau gagal nyimpen ke DB, tarik ulang data asli dari DB
      fetchPackagesFromDB();
    }
  };

  const handleCheckResiForUpdate = (e) => {
    e.preventDefault();
    if (!updateForm.resi) return;
    const found = packages.find(p => p.id.toLowerCase() === updateForm.resi.toLowerCase().trim());
    if (!found) { alert('Resi tidak ditemukan!'); setUpdatePreview(null); return; }
    setUpdatePreview(found); setUpdateForm({ ...updateForm, status: found.status, courierId: found.courierId || '' });
  };

  const handleUpdatePackageStatus = async (e) => {
    e.preventDefault();
    if (!updatePreview) return;
    
    const newStatus = updateForm.status;
    const newCourierId = updateForm.courierId ? parseInt(updateForm.courierId) : null;
    const packageId = updatePreview.id;

    // 1. Update Layar Web
    setPackages(packages.map(p => p.id === packageId ? { ...p, status: newStatus, courierId: newCourierId } : p));
    //if (newStatus === 'Selesai') addToHistory(updatePreview, newCourierId);

    try {
      if (newCourierId) {
        await axios.put(`${BASE_URL}/api/packages/${packageId}/assign`, {
          courier_id: newCourierId
        });
      }
      
      // 1. Terjemahkan status UI ke status standar Backend
      let backendStatus = newStatus;
      if (newStatus === 'Pending di Hub') backendStatus = 'pending';
      if (newStatus === 'Dalam Perjalanan') backendStatus = 'on_delivery';
      if (newStatus === 'Selesai') backendStatus = 'delivered';
      if (newStatus === 'DEX (Antar Ulang)') backendStatus = 'failed';

      // 2. Buka komentar API ini (Arahkan ke route admin yang baru kita buat nanti)
      await axios.put(`${BASE_URL}/api/packages/${packageId}/status`, { 
        status: backendStatus 
      });

      alert(`Status resi ${packageId} berhasil diperbarui di Sistem!`);
    } catch (error) {
      console.error("Gagal update:", error);
      fetchPackagesFromDB(); // Kembalikan data kalau gagal
    }

    setUpdateForm({ resi: '', status: 'Dalam Perjalanan', courierId: '' }); 
    setUpdatePreview(null);
  };

  
  const handleToggleBulkPackageSelection = (id) => {
    setBulkSelectedPackageIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleDeleteCourier = async (courierId) => {
    const alasan = window.prompt("⚠️ Peringatan: Anda akan menghapus kurir ini.\n\nSilakan masukkan alasan penghapusan:");
    if (alasan === null || alasan.trim() === "") {
        alert("Penghapusan dibatalkan. Alasan wajib diisi!");
        return; 
    }
    try {
        await axios.delete(`${BASE_URL}/api/couriers/${courierId}`, { data: { reason: alasan } });
        alert(`Kurir berhasil dihapus! \nAlasan tercatat: ${alasan}`);
        fetchCouriersFromDB(); 
    } catch (error) {
        console.error("Gagal menghapus kurir:", error); alert("Gagal menghapus kurir dari database.");
    }
  };

  const handleAddCourier = async (e) => {
    e.preventDefault();
    const nomorHpYangDiketik = newCourier.phone || newCourier.phone_number;
    if (!newCourier.name || !nomorHpYangDiketik) {
      alert("Nama dan No HP wajib diisi!"); return;
    }
    try {
      await axios.post(`${BASE_URL}/api/couriers`, {
        name: newCourier.name, phone_number: newCourier.phone, zone: newCourier.zone, status: 'Aktif', email: newCourier.email, password: newCourier.password 
      });
      alert('Kurir berhasil ditambahkan ke Database!');
      fetchCouriersFromDB();
      setNewCourier({ name: '', phone: '', zone: 'Denpasar Barat', email: '', password: '' });
    } catch (error) {
      console.error("Gagal menambah kurir:", error); alert('Gagal menyimpan ke database');
    }
  };

  const handleAddPackage = async (e) => {
    e.preventDefault();
    if (!newPackage.id || !newPackage.customer || !newPackage.destination) { 
        return alert('Mohon lengkapi seluruh data paket!'); 
    }
    
    const beratAngka = parseFloat(newPackage.weight.toString().replace(/[^0-9.]/g, '')) || 1.0;
    
    let idAdmin = 10; // Default: ID 10 (Budi) buat Cabang Teuku Umar
    
    const cabangPilihan = newPackage.origin.toLowerCase();
    if (cabangPilihan.includes('gatot') || cabangPilihan.includes('gatsu')) {
        idAdmin = 15; // ID 15 (Budi Santoso) buat Cabang Gatsu
    } else if (cabangPilihan.includes('renon')) {
        idAdmin = 34; // Renon numpang ke ID 34 dulu karena admin lu abis
    }

    try {
      await axios.post(`${BASE_URL}/api/packages`, {
        tracking_number: newPackage.id.toUpperCase().trim(), 
        recipient_name: newPackage.customer, 
        recipient_address: newPackage.destination,
        weight: beratAngka, 
        shipping_cost: 10000, 
        admin_id: idAdmin // <--- INI DIA SI PENYELAMAT!
      });
      
      alert('Paket berhasil masuk ke Database PostgreSQL!');
      fetchPackagesFromDB(); 
      setNewPackage({ id: '', customer: '', item: '', origin: 'Cabang Teuku Umar', destination: '', weight: '1.0 Kg' });
    } catch (error) {
      console.error("Gagal:", error); 
      alert('Gagal memasukkan paket. Cek terminal Golang.');
    }
  };

  const handleDeletePackage = async (packageId) => {
  if (window.confirm(`Hapus paket ${packageId}?`)) {
    try {
      // 1. Tembak API DELETE ke Backend Go
      const response = await fetch(`http://localhost:8080/api/packages/${packageId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      // 2. Cek apakah database berhasil menghapus (Status 200 OK)
      if (response.ok) {
        // Jika sukses di DB, baru kita hilangkan dari layar web
        setPackages(packages.filter(p => p.id !== packageId));
        alert("Paket berhasil dihapus permanen dari database!");
      } else {
        const errorData = await response.json();
        alert(`Gagal menghapus dari server: ${errorData.error}`);
      }
    } catch (error) {
      console.error("Error koneksi:", error);
      alert("Gagal menghubungi server backend. Pastikan Go Anda menyala!");
    }
  }
};

  const handleTrackResi = (e) => {
    if (e) e.preventDefault();
    if (!searchResi.trim()) return;
    setTrackedPackage(packages.find(p => p.id.toLowerCase() === searchResi.toLowerCase().trim()) || 'not_found');
  };

  // Helper: scroll ke section, switch tab jika perlu
  const scrollToSection = (id, tab) => {
    if (tab) setHeroTab(tab);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, tab ? 100 : 0);
  };

  const handleCalcOngkir = async (e) => {
    e.preventDefault();
    if (!ongkirForm.origin || !ongkirForm.dest) return;

    try {
      // 1. Tembak API Backend Golang yang sudah berisi Jarak Dummy
      const response = await axios.post(`${BASE_URL}/api/public/shipping-cost`, {
        origin: ongkirForm.origin.toString(),
        destination: ongkirForm.dest.toString(),
        weight: parseFloat(ongkirForm.weight) * 1000, // Ubah KG ke Gram karena backend butuh format Gram
        courier: "tiki"
      });

      // 2. Ambil harga ongkir dari respons JSON Backend (Fallback Darurat)
      const dataRajaOngkir = response.data.rajaongkir.results[0];
      const hargaBackend = dataRajaOngkir.costs[0].cost[0].value;
      
      // 3. Masukkan harga dari Golang ke UI React
      setOngkirResult({ 
        regular: hargaBackend, 
        express: hargaBackend + 12000 // Simulasi nambah 12rb untuk layanan express
      });

    } catch (error) {
      console.error("Gagal menghitung ongkir:", error);
      alert("Gagal terhubung ke Server Golang! Pastikan go run main.go sudah menyala.");
    }
  };

  // Fungsi mencentang satuan paket
const handleSelectPackage = (trackingNumber) => {
  setSelectedPackages((prev) =>
    prev.includes(trackingNumber)
      ? prev.filter((id) => id !== trackingNumber) // Hapus jika sudah ada (uncheck)
      : [...prev, trackingNumber] // Tambah jika belum ada (check)
  );
};

// Fungsi mencentang semua paket yang tampil di tabel sekaligus
const handleSelectAllPackages = (allPackagesInTable) => {
  if (selectedPackages.length === allPackagesInTable.length) {
    setSelectedPackages([]); // Kosongkan semua
  } else {
    setSelectedPackages(allPackagesInTable.map((p) => p.tracking_number)); // Centang semua resi
  }
};

// Fungsi mengirim data bulk assign ke Go Backend
const handleBulkAssignPackages = async (e) => {
  e.preventDefault();
  
  if (!bulkCourierId) return alert('Pilih kurir terlebih dahulu!');
  if (bulkSelectedPackageIds.length === 0) return alert('Pilih minimal satu paket!');

  try {
    // 1. Tembak API Backend Golang
    const response = await axios.put(`${BASE_URL}/api/packages/bulk-assign`, {
      tracking_numbers: bulkSelectedPackageIds, // Memakai state dari form checklist
      courier_id: parseInt(bulkCourierId),
    });

    alert(response.data.message);
    
    // 2. Bersihkan form
    setBulkSelectedPackageIds([]); 
    setBulkCourierId('');
    
    // 3. TARIK ULANG DATA DARI DB! (Ini mencegah data mantul ke awal)
    fetchPackagesFromDB(); 

  } catch (error) {
    console.error("Gagal melakukan bulk assign:", error);
    alert(error.response?.data?.error || "Terjadi kesalahan sistem saat bulk assign.");
    // Kembalikan ke data asli jika gagal
    fetchPackagesFromDB();
  }
};

  // Helper variables for UI
  const courierPackages = selectedCourierDetail ? packages.filter(p => p.courierId === selectedCourierDetail.id) : [];
  const totalPackage = courierPackages.length;
  const selesaiCount = courierPackages.filter(p => p.status === 'Selesai').length;
  const perjalananCount = courierPackages.filter(p => p.status === 'Dalam Perjalanan').length;
  const pendingCount = courierPackages.filter(p => p.status === 'Pending di Hub' || p.status === 'DEX (Antar Ulang)').length;

  const inputCls = "w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-slate-400 placeholder:font-normal hover:border-slate-300";
  const selectCls = "w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all hover:border-slate-300";
  const labelCls = "block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5";


  // =========================================================================
  // RENDER ADMIN VIEW
  // =========================================================================
  if (isLoggedIn && userRole === 'admin') {
    const pendingPackages = packages.filter(p => (p.status === 'pending' || p.status === 'Pending di Hub') && !p.courierId).length;

    return (
      <div className="min-h-screen bg-[#F1F5F9] flex text-[#1E293B] font-sans antialiased">
        {/* === SIDEBAR KIRI === */}
        <aside className="w-60 bg-[#09090B] text-slate-400 flex flex-col flex-shrink-0 border-r border-white/5" style={{ minHeight: '100vh' }}>
          <div className="px-5 pt-6 pb-5 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-sm shadow-lg shadow-blue-500/30 flex-shrink-0">TI</div>
              <div className="min-w-0">
                <p className="text-white text-[13px] font-black tracking-tight leading-none">TIKI Denpasar</p>
                <p className="text-slate-500 text-[10px] font-semibold tracking-wider uppercase mt-0.5">Hub Central · Bali</p>
              </div>
            </div>
          </div>
          <nav className="flex-1 px-3 py-5 space-y-0.5">
            <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.15em] px-3 mb-3">Menu Utama</p>
            {[
              { key: 'dashboard', icon: <LayoutDashboard size={15} />, label: 'Ringkasan' },
              { key: 'paket', icon: <ClipboardList size={15} />, label: 'Manifes Paket', badge: pendingPackages > 0 ? pendingPackages : null, badgeColor: 'bg-amber-500/15 text-amber-400' },
              { key: 'kurir', icon: <Users size={15} />, label: 'Armada Kurir' },
              { key: 'history', icon: <History size={15} />, label: 'History Pengiriman' },
            ].map(({ key, icon, label, badge, badgeColor }) => (
              <button
                key={key} onClick={() => handleTabChange(key)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[12px] font-semibold transition-all duration-150 ${adminTab === key ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25' : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'}`}
              >
                <span className="flex items-center gap-2.5">{icon} {label}</span>
                {badge && <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[20px] text-center ${adminTab === key ? 'bg-white/20 text-white' : badgeColor}`}>{badge}</span>}
              </button>
            ))}
          </nav>
          <div className="px-3 py-4 border-t border-white/5">
            <div className="flex items-center gap-2.5 px-2 py-2 mb-2 rounded-xl hover:bg-white/5 transition-colors cursor-default">
              <div className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center text-[11px] font-black flex-shrink-0">A</div>
              <div className="min-w-0">
                <p className="text-white text-[11px] font-bold leading-none">Admin Hub Bali</p>
                <p className="text-slate-500 text-[10px] font-medium truncate mt-0.5">admin@tiki-bali.id</p>
              </div>
            </div>
            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/8 hover:bg-red-500/15 border border-red-500/15 text-red-400 hover:text-red-300 text-[11px] font-bold transition-all"><LogOut size={13} /> Keluar Sistem</button>
          </div>
        </aside>

        {/* === AREA KANAN === */}
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          <header className="bg-white border-b border-slate-200 px-7 py-4 flex justify-between items-center sticky top-0 z-30 shadow-sm shadow-slate-100">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
                {adminTab === 'dashboard' && 'Beranda'} {adminTab === 'paket' && 'Manajemen'} {adminTab === 'kurir' && 'Manajemen'} {adminTab === 'history' && 'Laporan'}
              </p>
              <h1 className="text-[15px] font-black text-slate-900 tracking-tight">
                {adminTab === 'dashboard' && 'Ringkasan Operasional'} {adminTab === 'paket' && 'Kelola Manifes Paket'} {adminTab === 'kurir' && 'Armada Kurir Bali'} {adminTab === 'history' && 'History Pengiriman'}
              </h1>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl">
              <Clock size={12} className="text-blue-500" />
              <span className="text-[11px] font-bold text-slate-600">{formatDate(now)} • WIB</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-1" />
            </div>
          </header>

          <div className="p-7 space-y-6">
            
            {/* 1. DASHBOARD */}
            {adminTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard 
                    icon={<Package size={17} />} 
                    label="Paket Terkirim" 
                    value={`${dashboardStats.paket_terkirim_hari_ini} / ${dashboardStats.target_harian}`} 
                    color="blue" 
                    progress={(dashboardStats.paket_terkirim_hari_ini / dashboardStats.target_harian) * 100} 
                    sub={`${Math.round((dashboardStats.paket_terkirim_hari_ini / dashboardStats.target_harian) * 100)}% dari target harian`} 
                  />
                  <StatCard 
                    icon={<CheckCircle2 size={17} />} 
                    label="Stock Paket Pending" 
                    value={`${dashboardStats.stock_paket_aktif} Paket`} 
                    color="amber" 
                    sub="Belum diserahkan ke kurir" 
                  />
                  <StatCard 
                    icon={<BarChart2 size={17} />} 
                    label="Rasio Pengiriman" 
                    value={`${dashboardStats.stock_paket_aktif === 0 ? 100 : Math.round((dashboardStats.paket_terkirim_hari_ini / (dashboardStats.paket_terkirim_hari_ini + dashboardStats.stock_paket_aktif)) * 100)}%`} 
                    color="emerald" 
                    progress={dashboardStats.stock_paket_aktif === 0 ? 100 : Math.round((dashboardStats.paket_terkirim_hari_ini / (dashboardStats.paket_terkirim_hari_ini + dashboardStats.stock_paket_aktif)) * 100)} 
                    sub="Tingkat penyelesaian" 
                  />
                  <StatCard 
                    icon={<CreditCard size={17} />} 
                    label="Total Pendapatan" 
                    value={`Rp ${dashboardStats.total_pendapatan.toLocaleString('id-ID')}`} 
                    color="indigo" 
                    sub="Akumulasi ongkir diselesaikan" 
                  />
                </div>
                <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center"><Activity size={14} className="text-blue-600" /></div>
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
                          <span className={`text-[10px] px-2.5 py-1 rounded-lg border font-bold ${log.status === 'Disetujui' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>{log.status}</span>
                          <span className="text-[11px] text-slate-400 min-w-[80px] text-right">{log.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2. PAKET */}
            {adminTab === 'paket' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Form Input Manifes */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:col-span-2">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0"><Package size={16} /></div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Input Manifes Baru</h3>
                        <p className="text-[11px] text-slate-400 font-medium mt-0.5">Daftarkan paket masuk ke sistem hub Bali.</p>
                      </div>
                    </div>
                    <form onSubmit={handleAddPackage} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div><label className={labelCls}>No. Resi</label><input type="text" className={inputCls} placeholder="Cth: TIKI-DPS-016" value={newPackage.id} onChange={e => setNewPackage({ ...newPackage, id: e.target.value })} required /></div>
                      <div><label className={labelCls}>Nama Customer</label><input type="text" className={inputCls} placeholder="Nama penerima" value={newPackage.customer} onChange={e => setNewPackage({ ...newPackage, customer: e.target.value })} required /></div>
                      <div><label className={labelCls}>Isi Paket</label><input type="text" className={inputCls} placeholder="Deskripsi barang" value={newPackage.item} onChange={e => setNewPackage({ ...newPackage, item: e.target.value })} required /></div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>Cabang Asal</label>
                          <select className={selectCls} value={newPackage.origin} onChange={e => setNewPackage({ ...newPackage, origin: e.target.value })}>
                            <option value="Cabang Teuku Umar">Teuku Umar</option><option value="Cabang Renon">Renon</option><option value="Cabang Gatot Subroto">Gatot Subroto</option>
                          </select>
                        </div>
                        <div><label className={labelCls}>Berat</label><input type="text" className={inputCls} placeholder="1.0 Kg" value={newPackage.weight} onChange={e => setNewPackage({ ...newPackage, weight: e.target.value })} required /></div>
                      </div>
                      <div className="sm:col-span-2"><label className={labelCls}>Alamat Tujuan</label><input type="text" className={inputCls} placeholder="Jl. dan nomor rumah penerima" value={newPackage.destination} onChange={e => setNewPackage({ ...newPackage, destination: e.target.value })} required /></div>
                      <div className="sm:col-span-2"><button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2"><Package size={13} /> Daftarkan ke Manifes</button></div>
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
                        <div><label className={labelCls}>Scan / Ketik Resi</label><input type="text" placeholder="Cth: TIKI-DPS-001" className={inputCls} value={updateForm.resi} onChange={e => setUpdateForm({ ...updateForm, resi: e.target.value })} required /></div>
                        <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2"><Search size={13} /> Cek Resi</button>
                      </form>
                    ) : (
                      <form onSubmit={handleUpdatePackageStatus} className="space-y-4">
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5 space-y-2.5">
                          <div className="flex justify-between items-center border-b border-blue-100 pb-2">
                            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Resi</span><span className="text-xs font-black text-blue-700 font-mono">{updatePreview.id}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div><span className="text-[10px] text-slate-400 block uppercase font-bold mb-0.5">Penerima</span><span className="font-bold text-slate-900 truncate block">{updatePreview.customer}</span></div>
                            <div>
                              <span className="text-[10px] text-slate-400 block uppercase font-bold mb-0.5">Status Kini</span>
                              <span className={`inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-md text-[9px] border uppercase font-black ${getStatusStyle(updatePreview.status)}`}><div className={`w-1.5 h-1.5 rounded-full ${getStatusDot(updatePreview.status)}`} /> {updatePreview.status}</span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>Ubah Status Ke</label>
                          <select className={selectCls} value={updateForm.status} onChange={e => setUpdateForm({ ...updateForm, status: e.target.value })}>
                            <option value="pending">Pending (Di Hub)</option><option value="Dalam Perjalanan">Dalam Perjalanan</option><option value="Self Pickup">Self Pickup</option><option value="DEX (Antar Ulang)">DEX (Antar Ulang)</option><option value="Selesai">Selesai ✓</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Alokasi Kurir</label>
                          <select className={selectCls} value={updateForm.courierId} onChange={e => setUpdateForm({ ...updateForm, courierId: e.target.value })}>
                            <option value="">— Belum ada kurir —</option>
                            {couriers.filter(c => c.status === 'Aktif').map(c => (<option key={c.id} value={c.id}>{c.name} · {c.zone}</option>))}
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setUpdatePreview(null)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl text-xs transition-colors">Batal</button>
                          <button type="submit" className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-xs transition-all">Simpan</button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>

                {/* Tabel Manifes */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 bg-slate-100 rounded-lg flex items-center justify-center"><ClipboardList size={14} className="text-slate-500" /></div>
                      <h4 className="text-sm font-bold text-slate-800">Daftar Manifes</h4>
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{packages.length}</span>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[700px]">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          {['Resi & Barang', 'Rute', 'Status', 'Kurir', 'Aksi'].map(col => (<th key={col} className="py-3 px-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{col}</th>))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {packages.map(p => (
                          <tr key={p.id} className="hover:bg-blue-50/30 transition-colors group">
                            <td className="py-3.5 px-5"><span className="text-blue-600 font-bold text-[11px] font-mono block">{p.id}</span><span className="text-slate-600 font-medium text-[11px] mt-0.5 block">{p.item}</span><span className="text-slate-400 text-[10px]">{p.weight}</span></td>
                            <td className="py-3.5 px-5"><span className="text-slate-500 text-[11px] font-medium block">{p.origin?.replace('Cabang ', '')}</span><span className="text-slate-300 text-[10px]">↓</span><span className="text-slate-800 font-semibold text-[11px] block truncate max-w-[150px]">{p.destination}</span></td>
                            <td className="py-3.5 px-5"><span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusStyle(p.status)}`}><div className={`w-1.5 h-1.5 rounded-full ${getStatusDot(p.status)}`} />{p.status}</span></td>
                            <td className="py-3.5 px-5">
                              {p.status === 'Selesai' ? (
                                <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full font-bold">✓ Terkirim</span>
                              ) : (
                                <select className="bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-[10px] font-semibold text-slate-700 w-full max-w-[140px]" value={p.courierId || ''} onChange={e => handleAssignCourier(p.id, e.target.value)}>
                                  <option value="">+ Pilih Kurir</option>{couriers.filter(c => c.status === 'Aktif').map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
                                </select>
                              )}
                            </td>
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-1.5">
                                <button onClick={() => setSelectedPackageDetail(p)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Eye size={14} /></button>
                                <button onClick={() => handleDeletePackage(p.id)} className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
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

            {/* 3. KURIR */}
            {adminTab === 'kurir' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Form Kurir */}
                  <div className="lg:col-span-1 space-y-5">
                    <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                      <div className="flex items-center gap-2.5 mb-4">
                        <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0"><UserPlus size={14} /></div>
                        <div><h3 className="text-xs font-bold text-slate-900">Registrasi Kurir Baru</h3></div>
                      </div>
                      <form onSubmit={handleAddCourier} className="space-y-3">
                        <div><label className={labelCls}>Nama Lengkap</label><input type="text" className={inputCls} placeholder="Nama kurir" value={newCourier.name} onChange={e => setNewCourier({ ...newCourier, name: e.target.value })} required /></div>
                        <div><label className={labelCls}>No. WhatsApp</label><input type="text" className={inputCls} placeholder="08xx-xxxx-xxxx" value={newCourier.phone} onChange={e => setNewCourier({ ...newCourier, phone: e.target.value })} required /></div>
                        <div><label className={labelCls}>Email Akun</label><input type="email" className={inputCls} placeholder="nama@kurir.tiki.com" value={newCourier.email} onChange={e => setNewCourier({ ...newCourier, email: e.target.value })} required /></div>
                        <div><label className={labelCls}>Password</label><input type="password" className={inputCls} placeholder="Masukkan password" value={newCourier.password} onChange={e => setNewCourier({ ...newCourier, password: e.target.value })} required /></div>
                        <div>
                          <label className={labelCls}>Zonasi Wilayah</label>
                          <select className={selectCls} value={newCourier.zone} onChange={e => setNewCourier({ ...newCourier, zone: e.target.value })}>
                            <option value="denpasar barat">denpasar barat</option><option value="kuta">kuta</option><option value="denpasar timur">denpasar timur</option><option value="denpasar selatan">denpasar selatan</option><option value="denpasar utara">denpasar utara</option><option value="jembrana">jembrana</option><option value="mengwi">mengwi</option><option value="kintamani">kintamani</option>
                          </select>
                        </div>
                        <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2"><UserPlus size={13} /> Tambah ke Armada</button>
                      </form>
                    </div>

                    {/* List Kurir */}
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase mb-3 flex items-center gap-2"><Users size={11} /> Driver Aktif ({couriers.filter(c => c.status === 'Aktif').length})</p>
                      <div className="space-y-2">
                        {couriers.map(c => {
                          const assigned = packages.filter(p => p.courierId === c.id).length;
                          return (
                            <div key={c.id} onClick={() => setSelectedCourierDetail(c)} className="w-full bg-white border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 p-3.5 rounded-xl flex items-center justify-between shadow-sm cursor-pointer">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center font-black text-sm text-slate-600">{c.name.charAt(0)}</div>
                                <div><strong className="text-slate-900 text-xs font-bold block leading-tight">{c.name}</strong><span className="text-slate-400 text-[10px] font-medium flex items-center gap-1 mt-0.5"><Map size={9} /> {c.zone}</span></div>
                              </div>
                              <div className="flex flex-col items-end gap-1.5">
                                <div className="flex items-center gap-2">
                                  <button onClick={(e) => { e.stopPropagation(); handleDeleteCourier(c.id); }} className="text-[9px] px-2 py-0.5 bg-red-50 text-red-600 rounded-full font-bold border border-red-100 hover:bg-red-500 hover:text-white uppercase">Hapus</button>
                                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase">{c.status}</span>
                                </div>
                                {assigned > 0 && <span className="text-[9px] font-bold text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded-full">{assigned} paket</span>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Bulk Assign */}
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
                        <label className={labelCls + " flex items-center gap-1.5"}><span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[9px] font-black flex items-center justify-center flex-shrink-0">1</span> Pilih Kurir Penerima</label>
                        <select className={selectCls} value={bulkCourierId} onChange={e => { setBulkCourierId(e.target.value); setBulkSelectedPackageIds([]); }}>
                          <option value="">— Pilih kurir aktif —</option>
                          {couriers.filter(c => c.status === 'Aktif').map(c => (<option key={c.id} value={c.id}>{c.name} · Zona {c.zone}</option>))}
                        </select>
                      </div>
                      {bulkCourierId && (
                        <div>
                          <label className={labelCls + " flex items-center gap-1.5 mb-2"}><span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[9px] font-black flex items-center justify-center flex-shrink-0">2</span> Centang Paket</label>
                          {packages.filter(p => (p.status === 'pending' || p.status === 'Pending di Hub') && p.courierId === null).length === 0 ? (
                            <div className="p-8 bg-emerald-50 border border-emerald-100 border-dashed rounded-xl text-center"><CheckCircle2 size={26} className="text-emerald-500 mx-auto mb-2" /><p className="text-xs font-bold text-emerald-700">Semua paket sudah teralokasi!</p></div>
                          ) : (
                            <div className="border border-slate-100 rounded-xl overflow-hidden">
                              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between"><span className="text-[10px] font-bold text-slate-500">{packages.filter(p => (p.status === 'pending' || p.status === 'Pending di Hub') && !p.courierId).length} paket pending</span><span className="text-[10px] font-bold text-blue-600">{bulkSelectedPackageIds.length} dipilih</span></div>
                              <div className="max-h-[260px] overflow-y-auto divide-y divide-slate-50">
                                {packages.filter(p => (p.status === 'pending' || p.status === 'Pending di Hub') && p.courierId === null).map(p => {
                                  const isChecked = bulkSelectedPackageIds.includes(p.id);
                                  return (
                                    <div key={p.id} onClick={() => handleToggleBulkPackageSelection(p.id)} className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${isChecked ? 'bg-blue-50' : 'bg-white hover:bg-slate-50'}`}>
                                      <div className="flex-shrink-0">{isChecked ? <CheckSquare size={16} className="text-blue-600" /> : <Square size={16} className="text-slate-300" />}</div>
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2"><span className="text-[11px] font-bold text-blue-600 font-mono">{p.id}</span><span className="text-xs font-semibold text-slate-700 truncate">{p.customer}</span></div>
                                        <p className="text-[10px] text-slate-400 font-medium truncate mt-0.5">{p.destination}</p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      {bulkCourierId && packages.filter(p => (p.status === 'pending' || p.status === 'Pending di Hub') && !p.courierId).length > 0 && (
                        <button type="submit" disabled={bulkSelectedPackageIds.length === 0} className={`w-full font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 ${bulkSelectedPackageIds.length > 0 ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}><Truck size={14} /> Serahkan {bulkSelectedPackageIds.length} Paket ke Kurir</button>
                      )}
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* 4. HISTORY (Kita pakai komponen yang sudah di-export tadi) */}
            {adminTab === 'history' && (
              <HistoryTab couriers={couriers} />
            )}
          </div>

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
                        <span>📞 {selectedCourierDetail.phone_number || selectedCourierDetail.phone}</span>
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
                      <span className="text-xs font-black text-slate-900">{totalPackage} / {selectedCourierDetail.target || 25}</span>
                    </div>
                    <div className="h-2 bg-white border border-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-700" style={{ width: `${Math.min((totalPackage / (selectedCourierDetail.target || 25)) * 100, 100)}%` }} />
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-1.5">{Math.round((totalPackage / (selectedCourierDetail.target || 25)) * 100)}% target tercapai</p>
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
        </main>
      </div>
    );
  }

  



  

  // =========================================================================
  // RENDER HALAMAN BARU (Tentang, Syarat, Privasi)
  // =========================================================================

  // Shared Navbar untuk halaman statis
  const StaticNavbar = () => (
    <nav className="w-full bg-[#00174F] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-4 flex items-center justify-between">
        <img
          src={logoTiki}
          alt="Logo TIKI"
          className="h-9 w-auto object-contain cursor-pointer"
          onClick={() => { setCurrentPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        />
        <button
          onClick={() => { setCurrentPage('home'); window.scrollTo({ top: 0 }); }}
          className="text-slate-400 hover:text-white text-xs font-bold transition-colors flex items-center gap-1.5"
        >
          ← Kembali ke Beranda
        </button>
      </div>
    </nav>
  );

  // Shared Footer untuk halaman statis
  const StaticFooter = () => (
    <footer className="bg-[#00174F] text-white">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-8 pb-8 border-b border-white/10">
          <div className="space-y-3 max-w-xs">
            <img src={logoTiki} alt="TIKI" className="h-8 w-auto object-contain brightness-0 invert opacity-90" />
            <p className="text-slate-400 text-xs font-medium leading-relaxed">Hub TIKI Denpasar Central — Sistem manajemen kurir last-mile terintegrasi untuk area Bali.</p>
          </div>
          <div className="grid grid-cols-2 gap-8 text-xs">
            <div className="flex flex-col gap-3">
              <h3 className="font-bold text-gray-400 mb-1">LAYANAN</h3>
              <button onClick={() => { setCurrentPage('home'); setTimeout(() => scrollToSection('tracking-section', 'track'), 100); }} className="text-gray-300 hover:text-white transition-colors text-left">Lacak Paket</button>
              <button onClick={() => { setCurrentPage('home'); setTimeout(() => scrollToSection('tarif-section', 'ongkir'), 100); }} className="text-gray-300 hover:text-white transition-colors text-left">Cek Tarif</button>
              <button onClick={() => { setCurrentPage('home'); setTimeout(() => scrollToSection('cabang-section'), 100); }} className="text-gray-300 hover:text-white transition-colors text-left">Cabang Terdekat</button>
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-3">Perusahaan</p>
              <button onClick={() => { setCurrentPage('tentang'); window.scrollTo({ top: 0 }); }} className="block text-slate-400 hover:text-white cursor-pointer transition-colors font-medium text-left">Tentang TIKI</button>
              <button onClick={() => { setCurrentPage('syarat'); window.scrollTo({ top: 0 }); }} className="block text-slate-400 hover:text-white cursor-pointer transition-colors font-medium text-left">Syarat & Ketentuan</button>
              <button onClick={() => { setCurrentPage('privasi'); window.scrollTo({ top: 0 }); }} className="block text-slate-400 hover:text-white cursor-pointer transition-colors font-medium text-left">Kebijakan Privasi</button>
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
  );

  if (currentPage === 'tentang') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col overflow-x-hidden antialiased selection:bg-blue-200">
        <StaticNavbar />
        {/* Hero */}
        <section className="w-full bg-[#00174F] py-16 px-6 sm:px-8">
          <div className="max-w-4xl mx-auto text-white space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest">
              <Info size={11} className="text-blue-300" /> Profil Perusahaan
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">Tentang TIKI</h1>
            <p className="text-slate-300 text-sm sm:text-base font-medium leading-relaxed max-w-2xl">PT. Citra Van Titipan Kilat — Mitra logistik terpercaya Indonesia sejak 1970.</p>
          </div>
        </section>

        {/* Konten */}
        <section className="py-16 px-6 sm:px-8 w-full">
          <div className="max-w-4xl mx-auto space-y-12">

            {/* Tentang Perusahaan */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-4">
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 border border-blue-100 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest"><Info size={10} /> Tentang Kami</div>
              <h2 className="text-xl font-black text-slate-900">PT. Citra Van Titipan Kilat (TIKI)</h2>
              <p className="text-slate-600 text-sm font-medium leading-relaxed">TIKI adalah perusahaan jasa pengiriman barang dan logistik terkemuka di Indonesia yang telah berdiri sejak tahun 1970. Dengan jaringan yang mencakup lebih dari 500 titik layanan di seluruh Indonesia, TIKI berkomitmen untuk menghadirkan solusi pengiriman yang cepat, aman, dan terpercaya bagi seluruh lapisan masyarakat Indonesia.</p>
              <p className="text-slate-600 text-sm font-medium leading-relaxed">Cabang Hub Denpasar Central merupakan pusat distribusi utama TIKI untuk wilayah Bali, mengelola seluruh arus logistik masuk dan keluar Pulau Dewata dengan sistem manajemen kurir last-mile terintegrasi yang modern.</p>
            </div>

            {/* Visi & Misi */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-4">
                <div className="w-11 h-11 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center"><TrendingUp size={20} /></div>
                <h3 className="text-lg font-black text-slate-900">Visi</h3>
                <p className="text-slate-600 text-sm font-medium leading-relaxed">Menjadi perusahaan jasa logistik dan kurir terdepan di Indonesia yang mengutamakan kepuasan pelanggan melalui inovasi teknologi, efisiensi operasional, dan jaringan distribusi yang luas hingga ke pelosok nusantara.</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-4">
                <div className="w-11 h-11 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center"><CheckCircle2 size={20} /></div>
                <h3 className="text-lg font-black text-slate-900">Misi</h3>
                <ul className="space-y-2 text-slate-600 text-sm font-medium">
                  {[
                    'Memberikan layanan pengiriman yang tepat waktu, aman, dan terjangkau.',
                    'Mengembangkan infrastruktur logistik berbasis teknologi digital.',
                    'Meningkatkan kualitas SDM yang profesional dan berintegritas.',
                    'Berkontribusi pada pertumbuhan ekonomi lokal dan nasional.',
                  ].map((m, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 size={14} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Layanan */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-6">
              <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-600 border border-amber-100 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest"><Package size={10} /> Layanan Kami</div>
              <h2 className="text-xl font-black text-slate-900">Solusi Pengiriman TIKI</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: <Truck size={16} />, name: 'Regular Service (REG)', desc: 'Pengiriman standar dengan estimasi 2–7 hari kerja ke seluruh Indonesia.', color: 'bg-slate-100 text-slate-600' },
                  { icon: <Zap size={16} />, name: 'Fastest Service (ONS)', desc: 'Jaminan tiba keesokan harinya untuk kota-kota dengan layanan ONS.', color: 'bg-blue-100 text-blue-600' },
                  { icon: <Package size={16} />, name: 'Economy Service (ECO)', desc: 'Pilihan hemat untuk pengiriman non-urgent dengan tarif lebih terjangkau.', color: 'bg-emerald-100 text-emerald-600' },
                  { icon: <MapPin size={16} />, name: 'Same Day Service (SDS)', desc: 'Pengiriman dalam hari yang sama untuk wilayah lokal Denpasar & sekitarnya.', color: 'bg-amber-100 text-amber-600' },
                ].map(({ icon, name, desc, color }) => (
                  <div key={name} className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className={`p-2 rounded-xl flex-shrink-0 ${color}`}>{icon}</div>
                    <div>
                      <p className="text-sm font-black text-slate-900 mb-1">{name}</p>
                      <p className="text-xs font-medium text-slate-500 leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sejarah */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-6">
              <div className="inline-flex items-center gap-2 bg-purple-50 text-purple-600 border border-purple-100 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest"><History size={10} /> Sejarah Singkat</div>
              <h2 className="text-xl font-black text-slate-900">Perjalanan TIKI</h2>
              <div className="relative">
                <div className="absolute left-5 top-0 bottom-0 w-px bg-slate-200" />
                {[
                  { year: '1970', title: 'Pendirian TIKI', desc: 'TIKI didirikan di Jakarta sebagai perusahaan titipan kilat pertama di Indonesia.' },
                  { year: '1985', title: 'Ekspansi Nasional', desc: 'Jaringan TIKI berkembang ke seluruh Jawa, Bali, dan Sumatera.' },
                  { year: '2000', title: 'Modernisasi Sistem', desc: 'Implementasi sistem tracking digital pertama untuk pelanggan.' },
                  { year: '2015', title: 'Hub Bali Berdiri', desc: 'Pembukaan Hub Denpasar Central sebagai pusat distribusi utama Bali.' },
                  { year: '2026', title: 'Sistem Kurir Terintegrasi', desc: 'Peluncuran sistem manajemen kurir last-mile berbasis real-time untuk seluruh operasional Bali.' },
                ].map(({ year, title, desc }, i) => (
                  <div key={i} className="relative flex items-start gap-6 pb-6">
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 text-[10px] font-black z-10 shadow-md shadow-blue-600/20">{year.slice(2)}</div>
                    <div className="pt-1">
                      <p className="text-[10px] font-black text-blue-600 uppercase tracking-wider">{year}</p>
                      <p className="text-sm font-black text-slate-900 mt-0.5">{title}</p>
                      <p className="text-xs font-medium text-slate-500 mt-1 leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hub Bali */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-6">
              <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-600 border border-emerald-100 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest"><MapPin size={10} /> Hub Bali</div>
              <h2 className="text-xl font-black text-slate-900">Operasional Hub Denpasar Central</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Alamat', value: 'Jl. Teuku Umar No. 101, Dauh Puri Kauh, Kec. Denpasar Barat, Bali 80113' },
                  { label: 'Telepon', value: '(0361) 224678' },
                  { label: 'Email', value: 'support.bali@tiki.id' },
                  { label: 'Jam Operasional', value: 'Senin–Minggu, 07:00–22:00 WITA' },
                  { label: 'Hari Libur', value: 'Tetap Beroperasi' },
                  { label: 'Cabang Aktif', value: '3 Cabang Terintegrasi' },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{label}</p>
                    <p className="text-sm font-bold text-slate-900 leading-relaxed">{value}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </section>
        <StaticFooter />
      </div>
    );
  }

  if (currentPage === 'syarat') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col overflow-x-hidden antialiased selection:bg-blue-200">
        <StaticNavbar />
        {/* Hero */}
        <section className="w-full bg-[#00174F] py-16 px-6 sm:px-8">
          <div className="max-w-4xl mx-auto text-white space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest">
              <ShieldCheck size={11} className="text-blue-300" /> Dokumen Legal
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">Syarat & Ketentuan</h1>
            <p className="text-slate-300 text-sm sm:text-base font-medium leading-relaxed max-w-2xl">Terakhir diperbarui: 1 Januari 2026. Harap baca dengan seksama sebelum menggunakan layanan kami.</p>
          </div>
        </section>

        <section className="py-16 px-6 sm:px-8 w-full">
          <div className="max-w-4xl mx-auto space-y-6">
            {[
              {
                title: '1. Ketentuan Penggunaan Website',
                content: 'Dengan mengakses dan menggunakan website TIKI Denpasar Central ("Website"), Anda setuju untuk terikat oleh syarat dan ketentuan ini. Website ini dioperasikan oleh PT. Citra Van Titipan Kilat (TIKI) khusus untuk operasional Hub Denpasar, Bali. Penggunaan Website ini hanya diperbolehkan untuk keperluan yang sah sesuai dengan peraturan perundang-undangan yang berlaku di Indonesia. Kami berhak memperbarui, mengubah, atau menghapus konten Website ini sewaktu-waktu tanpa pemberitahuan sebelumnya.'
              },
              {
                title: '2. Ketentuan Pengiriman',
                content: 'Semua layanan pengiriman tunduk pada Standar Operasional Prosedur (SOP) TIKI yang berlaku. Pengirim bertanggung jawab penuh atas kebenaran informasi penerima, termasuk nama, alamat, dan nomor telepon. Barang yang dilarang untuk dikirim meliputi: bahan peledak, narkotika dan zat adiktif ilegal, barang curian, uang tunai dalam jumlah besar tanpa asuransi, serta barang-barang lain yang dilarang oleh peraturan perundang-undangan Indonesia. Estimasi waktu pengiriman bersifat tidak mengikat dan dapat berubah sewaktu-waktu akibat kondisi di luar kendali TIKI seperti bencana alam, kebijakan pemerintah, atau gangguan infrastruktur.'
              },
              {
                title: '3. Hak dan Kewajiban Pengguna',
                content: 'Pengguna berhak mendapatkan informasi yang akurat mengenai status pengiriman, tarif layanan, dan lokasi cabang terdekat. Pengguna berhak mengajukan klaim atas kerusakan atau kehilangan paket sesuai prosedur yang berlaku dalam batas waktu 14 hari kalender sejak tanggal estimasi penerimaan. Pengguna berkewajiban memberikan informasi yang benar dan lengkap saat melakukan pengiriman, menjaga kerahasiaan nomor resi pengiriman, serta melaporkan segera apabila terdapat penyalahgunaan layanan atau kecurigaan atas keamanan paket.'
              },
              {
                title: '4. Larangan Penggunaan',
                content: 'Pengguna dilarang keras menggunakan Website atau layanan TIKI untuk tujuan yang melanggar hukum, termasuk namun tidak terbatas pada: penipuan, pemalsuan dokumen, pengiriman barang ilegal, atau tindakan yang merugikan pihak ketiga. Dilarang melakukan akses tidak sah ke sistem informasi TIKI, termasuk upaya peretasan, injeksi kode berbahaya, atau manipulasi data. Pelanggaran terhadap ketentuan ini dapat mengakibatkan pemblokiran akun, pembatalan layanan tanpa pengembalian dana, serta pelaporan kepada pihak berwajib.'
              },
              {
                title: '5. Batas Tanggung Jawab',
                content: 'TIKI bertanggung jawab atas kerusakan atau kehilangan paket yang terbukti disebabkan oleh kelalaian pihak TIKI, dengan batas maksimal ganti rugi sebesar nilai yang tertera pada formulir pengiriman atau sesuai dengan nilai pertanggungan asuransi yang dipilih pengguna. TIKI tidak bertanggung jawab atas kerugian tidak langsung, kerugian akibat force majeure, atau kerugian yang timbul akibat informasi yang tidak akurat yang diberikan oleh pengirim. Untuk paket dengan nilai tinggi, pengguna disarankan menggunakan layanan asuransi pengiriman yang tersedia.'
              },
              {
                title: '6. Ketentuan Perubahan Layanan',
                content: 'TIKI berhak mengubah, menambah, atau menghentikan layanan yang ditawarkan sewaktu-waktu. Perubahan tarif pengiriman akan diumumkan minimal 7 hari kalender sebelum berlaku. Perubahan ketentuan layanan yang bersifat material akan diberitahukan melalui website resmi TIKI dan/atau melalui saluran komunikasi yang tersedia. Penggunaan layanan TIKI setelah perubahan berlaku dianggap sebagai penerimaan atas perubahan tersebut. Untuk pertanyaan lebih lanjut mengenai syarat dan ketentuan ini, silakan hubungi kami melalui support.bali@tiki.id.'
              },
            ].map(({ title, content }) => (
              <div key={title} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
                <h3 className="text-sm font-black text-slate-900">{title}</h3>
                <p className="text-sm font-medium text-slate-600 leading-relaxed">{content}</p>
              </div>
            ))}

            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 text-center space-y-3">
              <p className="text-xs font-black text-blue-700 uppercase tracking-wider">Pertanyaan Mengenai Syarat & Ketentuan?</p>
              <p className="text-sm font-medium text-blue-600">Hubungi tim legal kami di <span className="font-black">legal.bali@tiki.id</span> atau telepon <span className="font-black">(0361) 224678</span></p>
            </div>
          </div>
        </section>
        <StaticFooter />
      </div>
    );
  }

  if (currentPage === 'privasi') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col overflow-x-hidden antialiased selection:bg-blue-200">
        <StaticNavbar />
        {/* Hero */}
        <section className="w-full bg-[#00174F] py-16 px-6 sm:px-8">
          <div className="max-w-4xl mx-auto text-white space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest">
              <Lock size={11} className="text-blue-300" /> Privasi Data
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">Kebijakan Privasi</h1>
            <p className="text-slate-300 text-sm sm:text-base font-medium leading-relaxed max-w-2xl">Terakhir diperbarui: 1 Januari 2026. Kami berkomitmen melindungi privasi dan keamanan data Anda.</p>
          </div>
        </section>

        <section className="py-16 px-6 sm:px-8 w-full">
          <div className="max-w-4xl mx-auto space-y-6">
            {[
              {
                title: '1. Data yang Kami Kumpulkan',
                content: 'Kami mengumpulkan informasi yang Anda berikan secara langsung kepada kami, termasuk: nama lengkap pengirim dan penerima, alamat pengiriman dan penerimaan, nomor telepon, alamat email (jika disediakan), serta detail paket seperti berat, jenis barang, dan nilai barang. Kami juga mengumpulkan data teknis secara otomatis saat Anda mengakses Website kami, seperti alamat IP, jenis browser, sistem operasi, halaman yang dikunjungi, dan durasi kunjungan. Data ini dikumpulkan untuk keperluan operasional, analitik, dan peningkatan layanan.'
              },
              {
                title: '2. Penggunaan Data',
                content: 'Data yang kami kumpulkan digunakan untuk: memproses dan memantau pengiriman paket Anda, mengirimkan notifikasi status pengiriman, menghitung tarif pengiriman yang akurat, meningkatkan kualitas layanan berdasarkan analisis penggunaan, memenuhi kewajiban hukum dan regulasi yang berlaku, serta mencegah penipuan dan penyalahgunaan layanan. Kami tidak akan menjual, menyewakan, atau memperdagangkan data pribadi Anda kepada pihak ketiga untuk tujuan pemasaran tanpa persetujuan eksplisit Anda.'
              },
              {
                title: '3. Penyimpanan Data',
                content: 'Data pribadi Anda disimpan di server yang berlokasi di Indonesia sesuai dengan ketentuan Peraturan Pemerintah No. 71 Tahun 2019 tentang Penyelenggaraan Sistem dan Transaksi Elektronik. Data pengiriman aktif disimpan selama masa layanan berlangsung ditambah 5 tahun setelah pengiriman selesai untuk keperluan audit dan klaim. Data yang tidak lagi diperlukan akan dihapus secara permanen menggunakan metode yang aman sesuai standar industri.'
              },
              {
                title: '4. Keamanan Data',
                content: 'Kami menerapkan langkah-langkah keamanan teknis dan organisasi yang memadai untuk melindungi data Anda dari akses tidak sah, perubahan, pengungkapan, atau penghancuran. Sistem kami menggunakan enkripsi SSL/TLS untuk transmisi data, kontrol akses berbasis peran untuk data internal, serta pemantauan keamanan secara berkelanjutan. Meskipun kami berupaya keras melindungi data Anda, tidak ada sistem keamanan yang 100% sempurna. Anda bertanggung jawab untuk menjaga kerahasiaan nomor resi pengiriman Anda.'
              },
              {
                title: '5. Cookie',
                content: 'Website kami menggunakan cookie untuk meningkatkan pengalaman pengguna. Cookie yang kami gunakan meliputi: cookie esensial untuk fungsi dasar website, cookie analitik untuk memahami cara pengguna berinteraksi dengan website kami, dan cookie preferensi untuk mengingat pengaturan pilihan Anda. Anda dapat mengatur browser Anda untuk menolak cookie, namun hal ini mungkin mempengaruhi fungsionalitas beberapa bagian dari Website kami.'
              },
              {
                title: '6. Hak Pengguna',
                content: 'Sesuai dengan Undang-Undang Perlindungan Data Pribadi (UU PDP) Indonesia, Anda memiliki hak untuk: mengakses data pribadi yang kami simpan tentang Anda, meminta koreksi atas data yang tidak akurat, meminta penghapusan data dalam kondisi tertentu, menolak pemrosesan data untuk tujuan pemasaran langsung, serta mengajukan pengaduan kepada otoritas perlindungan data yang berwenang. Untuk menggunakan hak-hak ini, silakan hubungi kami melalui kontak yang tersedia di bawah ini.'
              },
              {
                title: '7. Hubungi Kami',
                content: 'Jika Anda memiliki pertanyaan, kekhawatiran, atau permintaan terkait Kebijakan Privasi ini, silakan hubungi tim privasi kami melalui: Email: privacy.bali@tiki.id | Telepon: (0361) 224678 | Alamat: Jl. Teuku Umar No. 101, Dauh Puri Kauh, Kec. Denpasar Barat, Bali 80113. Kami berkomitmen untuk merespons pertanyaan Anda dalam waktu 3 hari kerja.'
              },
            ].map(({ title, content }) => (
              <div key={title} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
                <h3 className="text-sm font-black text-slate-900">{title}</h3>
                <p className="text-sm font-medium text-slate-600 leading-relaxed">{content}</p>
              </div>
            ))}

            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 text-center space-y-3">
              <p className="text-xs font-black text-blue-700 uppercase tracking-wider">Pertanyaan Seputar Privasi Data?</p>
              <p className="text-sm font-medium text-blue-600">Hubungi tim privasi kami di <span className="font-black">privacy.bali@tiki.id</span> atau telepon <span className="font-black">(0361) 224678</span></p>
            </div>
          </div>
        </section>
        <StaticFooter />
      </div>
    );
  }

  // =========================================================================
  // RENDER GUEST VIEW (Halaman Depan / Landing Page)
  // =========================================================================
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col overflow-x-hidden antialiased selection:bg-blue-200">

      {/* Hero */}
      <section className="w-full min-h-screen relative bg-[#00174F] flex flex-col">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: `url(${bgHomepage})` }} />
        <div className="absolute inset-0 bg-gradient-to-r from-[#00174F]/95 via-[#00174F]/70 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#00174F]/60 via-transparent to-transparent pointer-events-none" />

        <nav className="w-full max-w-7xl mx-auto px-6 sm:px-8 pt-6 flex items-center justify-between relative z-20">
  {/* Klik logo ini sekarang langsung buka pop-up admin */}
  <img 
    src={logoTiki} 
    alt="Logo TIKI" 
    className="h-9 w-auto object-contain cursor-pointer" 
    onClick={() => setShowAdminLogin(true)} 
  />
</nav>

        <div className="w-full max-w-7xl mx-auto flex-1 flex flex-col justify-center px-6 sm:px-8 pb-20 relative z-20 text-white">
          <div className="max-w-2xl space-y-7">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <MapPin size={11} className="text-blue-300" /> Distribusi Last-Mile · Area Bali
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.04]">
              Kirim Cepat<br />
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
          <div id="tracking-section" className="relative flex bg-white border border-slate-200 p-1 rounded-2xl mb-8 w-full max-w-xs mx-auto shadow-sm">
            <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-slate-900 rounded-xl shadow-md transition-all duration-300 ${heroTab === 'track' ? 'left-1' : 'left-[calc(50%+3px)]'}`} />
            {['track', 'ongkir'].map(tab => (
              <button key={tab} onClick={() => setHeroTab(tab)} className={`relative z-10 flex-1 py-2.5 text-sm font-black rounded-xl transition-colors duration-200 flex items-center justify-center gap-2 ${heroTab === tab ? 'text-white' : 'text-slate-500 hover:text-slate-700'}`}>
                {tab === 'track' ? <><Search size={15} /> Lacak</> : <><CreditCard size={15} /> Tarif</>}
              </button>
            ))}
          </div>

          <div className="bg-white border border-slate-200/70 rounded-3xl p-6 sm:p-10 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.08)] min-h-[440px]">

            {heroTab === 'track' && (
  <div className="w-full">
    {!trackedPackage ? (
      /* ========================================================= */
      /* KONDISI 1: BELUM CARI PAKET (Form Pencarian + Insights)   */
      /* ========================================================= */
      <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
        <div className="md:col-span-3 space-y-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5 mb-1.5">
              <Search className="text-blue-600" size={22} /> Lacak Posisi Paket
            </h2>
            <p className="text-slate-500 text-sm font-medium">
              Masukkan nomor resi untuk memantau status kurir last-mile secara live.
            </p>
          </div>

          <form onSubmit={handleTrackResi} className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1 relative group">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors"
                size={16}
              />
              <input
                type="text"
                placeholder="Nomor resi (Cth: TIKI-DPS-001)"
                className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all uppercase placeholder:normal-case placeholder:font-normal placeholder:text-slate-400"
                value={searchResi}
                onChange={(e) => setSearchResi(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="px-5 py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2"
            >
              Lacak <ArrowRight size={15} />
            </button>
          </form>

        </div>

        <div className="md:col-span-2 bg-[#09090B] text-slate-300 rounded-2xl p-5 border border-slate-800 flex flex-col overflow-hidden relative">
          <div className="flex items-center gap-2 border-b border-slate-800/70 pb-3.5 mb-4">
            <Activity size={14} className="text-cyan-400 animate-pulse" />
            <h4 className="text-[11px] font-black text-white uppercase tracking-wider">
              Live Hub Insights
            </h4>
          </div>
          <div className="space-y-4 flex-1">
            {[
              {
                icon: <ShieldCheck size={13} />,
                title: '99.4% On-Time Delivery',
                desc: 'SLA ketepatan armada kurir area Kuta & Denpasar',
                color: 'text-emerald-400 bg-emerald-500/10',
              },
              {
                icon: <Truck size={13} />,
                title: 'Zonasi Last-Mile Aktif',
                desc: '3 sub-cabang terintegrasi tanpa hambatan transit',
                color: 'text-amber-400 bg-amber-500/10',
              },
              {
                icon: <Clock size={13} />,
                title: '24/7 Digital Monitoring',
                desc: 'Gudang sentral dilengkapi scan manifes otomatis',
                color: 'text-blue-400 bg-blue-500/10',
              },
            ].map(({ icon, title, desc, color }) => (
              <div key={title} className="flex items-start gap-3">
                <div className={`p-2 ${color} rounded-lg flex-shrink-0 mt-0.5`}>{icon}</div>
                <div>
                  <p className="text-white text-xs font-black leading-tight">{title}</p>
                  <p className="text-[10px] text-slate-500 font-medium mt-1 leading-relaxed">
                    {desc}
                  </p>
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
      /* ========================================================= */
      /* KONDISI 2: SUDAH ADA HASIL PENCARIAN (Ketemu / Error)     */
      /* ========================================================= */
      <div className="max-w-xl mx-auto">
        {trackedPackage === 'not_found' ? (
          <div className="flex flex-col items-center justify-center p-10 bg-red-50 border border-red-100 rounded-3xl text-center space-y-3">
            <div className="w-14 h-14 bg-red-100 text-red-500 rounded-2xl flex items-center justify-center">
              <AlertTriangle size={26} />
            </div>
            <h4 className="text-lg font-black text-slate-900">Resi Tidak Ditemukan</h4>
            <p className="text-sm font-medium text-slate-500 max-w-xs">
              Format: <span className="font-black text-slate-700">TIKI-DPS-001</span>
            </p>
            <button
              onClick={() => setTrackedPackage(null)}
              className="mt-2 text-sm font-bold text-red-600 bg-red-100 hover:bg-red-200 px-4 py-2 rounded-xl transition-colors"
            >
              ← Coba Lagi
            </button>
          </div>
        ) : (
          <div className="bg-white border-2 border-slate-100 rounded-3xl overflow-hidden shadow-lg hover:border-blue-100 transition-colors">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                  Nomor Manifes
                </p>
                <h4 className="text-lg font-black text-blue-600 font-mono">
                  {trackedPackage.id || trackedPackage.tracking_number}
                </h4>
              </div>
              <span
                className={`px-3.5 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-wider flex items-center gap-1.5 ${getStatusStyle(
                  trackedPackage.status
                )}`}
              >
                <div
                  className={`w-1.5 h-1.5 rounded-full ${getStatusDot(trackedPackage.status)}`}
                />{' '}
                {trackedPackage.status}
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-100">
                {[
                  {
                    icon: <Package size={16} />,
                    label: 'Asal',
                    value: (trackedPackage.origin || '').replace('Cabang ', ''),
                    textCls: 'text-slate-800',
                  },
                  null,
                  {
                    icon: <MapPin size={16} />,
                    label: 'Tujuan',
                    value: (trackedPackage.destination || '').split(' ').slice(0, 2).join(' '),
                    textCls: 'text-slate-800',
                  },
                ].map((item, i) =>
                  item === null ? (
                    <div key={i} className="flex-1 flex flex-col items-center">
                      <div className="w-full h-px border-t-2 border-dashed border-blue-200 relative">
                        <div
                          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center ${
                            trackedPackage.status === 'Selesai'
                              ? 'bg-emerald-500'
                              : 'bg-blue-500'
                          }`}
                        >
                          <Truck size={10} className="text-white" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div key={i} className="flex flex-col items-center text-center gap-2 flex-1">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center border-2 shadow-sm ${
                          i === 0
                            ? 'bg-white text-slate-500 border-slate-200'
                            : 'bg-blue-50 text-blue-600 border-blue-100'
                        }`}
                      >
                        {item.icon}
                      </div>
                      <div>
                        <p
                          className={`text-[9px] font-black uppercase tracking-wider ${
                            i === 0 ? 'text-slate-400' : 'text-blue-400'
                          }`}
                        >
                          {item.label}
                        </p>
                        <p className={`text-[11px] font-black mt-0.5 ${item.textCls}`}>
                          {item.value}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">
                    Penerima
                  </p>
                  <p className="text-sm font-black text-slate-900">
                    {trackedPackage.customer || trackedPackage.recipient_name}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">
                    Isi Paket
                  </p>
                  <p className="text-sm font-black text-slate-900 truncate">
                    {trackedPackage.item}{' '}
                    <span className="text-slate-400 font-medium text-xs">
                      ({trackedPackage.weight})
                    </span>
                  </p>
                </div>
              </div>

              <div
                className={`flex items-center gap-4 p-4 rounded-2xl border ${
                  trackedPackage.status === 'Selesai'
                    ? 'bg-emerald-50 border-emerald-100'
                    : trackedPackage.status === 'Dalam Perjalanan' || trackedPackage.status === 'on_delivery'
                    ? 'bg-blue-50 border-blue-100'
                    : 'bg-amber-50 border-amber-100'
                }`}
              >
                <div
                  className={`p-2.5 rounded-xl flex-shrink-0 ${
                    trackedPackage.status === 'Selesai'
                      ? 'bg-emerald-100 text-emerald-600'
                      : trackedPackage.status === 'Dalam Perjalanan' || trackedPackage.status === 'on_delivery'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-amber-100 text-amber-600'
                  }`}
                >
                  <Clock size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-0.5">
                    Estimasi Sampai
                  </p>
                  <p
                    className={`text-base font-black ${
                      trackedPackage.status === 'Selesai'
                        ? 'text-emerald-700'
                        : trackedPackage.status === 'Dalam Perjalanan' || trackedPackage.status === 'on_delivery'
                        ? 'text-blue-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {trackedPackage.status === 'Selesai'
                      ? '✓ Paket Telah Terkirim'
                      : trackedPackage.eta && trackedPackage.eta !== 'Menunggu Driver'
                      ? trackedPackage.eta
                      : '1 Hari kerja'}
                  </p>
                </div>
              </div>

              {/* RADAR PETA */}
              {(trackedPackage.status === 'Dalam Perjalanan' || trackedPackage.status === 'on_delivery' || trackedPackage.status === 'Dikirim') && (
  <LiveTracking 
    trackingNumber={trackedPackage.tracking_number || trackedPackage.id} 
    recipientAddress={trackedPackage.recipient_address || trackedPackage.destination} 
  />
)}

              <div className="text-center pt-2">
                <button
                  onClick={() => {
                    setTrackedPackage(null);
                    setSearchResi('');
                  }}
                  className="text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-100 px-5 py-2.5 rounded-xl transition-all inline-flex items-center gap-1.5"
                >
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
              <div id="tarif-section">
                <div className="text-center mb-8">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Kalkulator Tarif</h2>
                  <p className="text-slate-500 text-sm font-medium mt-1.5">Estimasi biaya pengiriman antarcabang Bali.</p>
                </div>
                <form onSubmit={handleCalcOngkir} className="max-w-2xl mx-auto bg-slate-50/70 border border-slate-200/70 p-6 rounded-2xl space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
  {/* Dropdown Kota Asal */}
  <div className="relative">
    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
      <Map size={15} />
    </div>
    <select 
      className="w-full bg-white border border-slate-200 rounded-xl py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all appearance-none cursor-pointer"
      value={ongkirForm.origin}
      onChange={e => setOngkirForm({ ...ongkirForm, origin: e.target.value })}
      required
    >
      <option value="" disabled>— Pilih Kota/Cabang Asal —</option>
      {cities.map(city => (
        <option key={city.city_id} value={city.city_id}>
          {city.type} {city.city_name} ({city.province})
        </option>
      ))}
    </select>
  </div>

  {/* Dropdown Kota Tujuan */}
  <div className="relative">
    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
      <MapPin size={15} />
    </div>
    <select 
      className="w-full bg-white border border-slate-200 rounded-xl py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all appearance-none cursor-pointer"
      value={ongkirForm.dest}
      onChange={e => setOngkirForm({ ...ongkirForm, dest: e.target.value })}
      required
    >
      <option value="" disabled>— Pilih Kota/Cabang Tujuan —</option>
      {cities.map(city => (
        <option key={city.city_id} value={city.city_id}>
          {city.type} {city.city_name} ({city.province})
        </option>
      ))}
    </select>
  </div>
</div>

<div className="flex flex-col sm:flex-row gap-4 mt-4">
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
      <p className="text-xs text-slate-500 font-medium mt-2">Estimasi 5-6 Hari Kerja.</p>
    </div>
    <div className="bg-gradient-to-br from-blue-600 to-blue-800 border-2 border-blue-500 rounded-2xl p-6 shadow-[0_12px_30px_-8px_rgba(37,99,235,0.4)] relative overflow-hidden sm:-translate-y-1">
      <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-950 text-[9px] font-black px-3 py-1.5 rounded-bl-2xl uppercase flex items-center gap-1"><Zap size={11} /> Tercepat</div>
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3"><Clock size={14} className="text-blue-200" /><p className="text-[11px] font-black text-blue-200 uppercase tracking-wider">Fastest Service</p></div>
        <h4 className="text-2xl font-black text-white">Rp {ongkirResult.express.toLocaleString()}</h4>
        <p className="text-xs text-blue-200 font-medium mt-2">Garansi tiba 1-3 Hari Kerja.</p>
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
      <section id="cabang-section" className="py-20 px-6 sm:px-8 w-full bg-white border-t border-slate-200/70">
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
              <div className="flex flex-col gap-3">
  <h3 className="font-bold text-gray-400 mb-1">LAYANAN</h3>
  
  <button 
    onClick={() => scrollToSection('tracking-section', 'track')}
    className="text-gray-300 hover:text-white transition-colors text-left"
  >
    Lacak Paket
  </button>

  <button 
    onClick={() => scrollToSection('tarif-section', 'ongkir')}
    className="text-gray-300 hover:text-white transition-colors text-left"
  >
    Cek Tarif
  </button>

  <button 
    onClick={() => scrollToSection('cabang-section')}
    className="text-gray-300 hover:text-white transition-colors text-left"
  >
    Cabang Terdekat
  </button>
</div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-3">Perusahaan</p>
                <button onClick={() => setCurrentPage('tentang')} className="block text-slate-400 hover:text-white cursor-pointer transition-colors font-medium text-left">Tentang TIKI</button>
                <button onClick={() => setCurrentPage('syarat')} className="block text-slate-400 hover:text-white cursor-pointer transition-colors font-medium text-left">Syarat & Ketentuan</button>
                <button onClick={() => setCurrentPage('privasi')} className="block text-slate-400 hover:text-white cursor-pointer transition-colors font-medium text-left">Kebijakan Privasi</button>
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
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Username</label>
                  <input type="text" placeholder="Masukkan username" className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-slate-400 placeholder:font-normal hover:border-slate-300" value={adminCreds.username} onChange={e => setAdminCreds({ ...adminCreds, username: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Password</label>
                  <input type="password" placeholder="Masukkan password" className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-slate-400 placeholder:font-normal hover:border-slate-300" value={adminCreds.password} onChange={e => setAdminCreds({ ...adminCreds, password: e.target.value })} required />
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-black py-3.5 rounded-xl text-sm tracking-wide transition-all shadow-md shadow-blue-600/20 mt-2">
                  Login ke Hub Bali
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}