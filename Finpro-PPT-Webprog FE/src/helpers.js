// helpers.js

// === Konfigurasi locale & timezone aplikasi ===
// Satu sumber kebenaran untuk seluruh format tanggal/waktu di aplikasi (Dashboard,
// Aktivitas Sistem, History Pengiriman, dst) supaya selalu konsisten WIB / Asia-Jakarta,
// terlepas dari timezone perangkat/browser user.
const APP_TIMEZONE = 'Asia/Jakarta';
const APP_LOCALE = 'id-ID';

export const initialCouriersBali = [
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

export const generateHistory = () => [
  { id: 'TIKI-DPS-003', customer: 'Joko Anwar', customerPhone: '08561234567', item: 'Suku Cadang Motor', origin: 'Cabang Gatot Subroto', destination: 'Jl. Nangka Selatan No. 45, Denpasar', weight: '5.0 Kg', courierId: 2, courierName: 'Imron', courierZone: 'Gatsu', dateCreated: '2026-06-08T08:00:00', dateProcessed: '2026-06-08T09:15:00', dateAssigned: '2026-06-08T10:00:00', dateDelivering: '2026-06-09T08:30:00', dateCompleted: '2026-06-09T14:22:00', status: 'Selesai', courierNote: 'Diserahkan kepada penerima langsung. Kondisi paket baik.', podImageUrl: 'https://placehold.co/800x500/dcfce7/16a34a?text=✓+Bukti+Pengiriman+TIKI' },
  { id: 'TIKI-DPS-H01', customer: 'Kadek Suardika', customerPhone: '08129876543', item: 'Buku & Alat Tulis', origin: 'Cabang Renon', destination: 'Jl. Kamboja No. 12, Sanur', weight: '2.0 Kg', courierId: 4, courierName: 'Kursis', courierZone: 'Sanur', dateCreated: '2026-06-08T07:30:00', dateProcessed: '2026-06-08T08:45:00', dateAssigned: '2026-06-08T09:30:00', dateDelivering: '2026-06-08T10:00:00', dateCompleted: '2026-06-08T13:47:00', status: 'Selesai', courierNote: 'Diterima oleh istri penerima. Tanda tangan tersedia.', podImageUrl: 'https://placehold.co/800x500/dbeafe/2563eb?text=✓+Bukti+Pengiriman+TIKI' },
];

export const getStatusStyle = (status) => {
  if (status === 'Selesai') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (status === 'Dalam Perjalanan') return 'bg-blue-50 text-blue-700 border-blue-200';
  if (status === 'DEX (Antar Ulang)') return 'bg-red-50 text-red-700 border-red-200';
  if (status === 'Self Pickup') return 'bg-purple-50 text-purple-700 border-purple-200';
  return 'bg-amber-50 text-amber-700 border-amber-200';
};

export const getStatusDot = (status) => {
  if (status === 'Selesai') return 'bg-emerald-500';
  if (status === 'Dalam Perjalanan') return 'bg-blue-500 animate-pulse';
  if (status === 'DEX (Antar Ulang)') return 'bg-red-500';
  if (status === 'Self Pickup') return 'bg-purple-500';
  return 'bg-amber-400 animate-pulse';
};

export const fmtDate = (iso) => {
  if (!iso) return '—';
  // Contoh hasil: "1 Jul 2026"
  return new Date(iso).toLocaleDateString(APP_LOCALE, { day: 'numeric', month: 'short', year: 'numeric', timeZone: APP_TIMEZONE });
};

export const fmtFullDate = (iso) => {
  if (!iso) return '—';
  // Contoh hasil: "Rabu, 1 Juli 2026" (dipakai di Header Dashboard)
  return new Date(iso).toLocaleDateString(APP_LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: APP_TIMEZONE });
};

export const fmtTime = (iso) => {
  if (!iso) return '—';
  // Contoh hasil: "14.35 WIB"
  return new Date(iso).toLocaleTimeString(APP_LOCALE, { hour: '2-digit', minute: '2-digit', timeZone: APP_TIMEZONE }) + ' WIB';
};

export const fmtDateTime = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(APP_LOCALE, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: APP_TIMEZONE });
};

// Mengubah Date apapun jadi "kunci kalender" YYYY-MM-DD berdasarkan timezone Asia/Jakarta.
// Dipakai supaya filter Hari Ini/Minggu Ini/Bulan Ini selalu ngikutin kalender WIB,
// bukan timezone perangkat/browser user.
const jakartaDateKey = (input) => {
  const d = new Date(input);
  if (isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat('en-CA', { timeZone: APP_TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
};

export const isToday = (iso) => {
  const key = jakartaDateKey(iso);
  return key !== null && key === jakartaDateKey(new Date());
};

export const isThisWeek = (iso) => {
  const key = jakartaDateKey(iso);
  if (!key) return false;
  const todayKey = jakartaDateKey(new Date());
  // Bangun tanggal awal minggu (Minggu) berdasarkan kalender Asia/Jakarta hari ini
  const [ty, tm, td] = todayKey.split('-').map(Number);
  const todayLocalMidnight = new Date(ty, tm - 1, td);
  const startOfWeek = new Date(todayLocalMidnight);
  startOfWeek.setDate(todayLocalMidnight.getDate() - todayLocalMidnight.getDay());
  const startKey = `${startOfWeek.getFullYear()}-${String(startOfWeek.getMonth() + 1).padStart(2, '0')}-${String(startOfWeek.getDate()).padStart(2, '0')}`;
  return key >= startKey && key <= todayKey;
};

export const isThisMonth = (iso) => {
  const key = jakartaDateKey(iso);
  if (!key) return false;
  const todayKey = jakartaDateKey(new Date());
  return key.slice(0, 7) === todayKey.slice(0, 7); // bandingkan "YYYY-MM"
};