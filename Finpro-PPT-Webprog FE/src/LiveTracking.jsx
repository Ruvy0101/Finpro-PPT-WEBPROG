// LiveTracking.jsx
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix icon default Leaflet agar muncul
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

const ikonKurirBergerak = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2972/2972185.png', 
  iconSize: [45, 45],
  iconAnchor: [22, 45],
  popupAnchor: [0, -45]
});

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && !isNaN(center[0]) && !isNaN(center[1])) {
      map.setView(center, map.getZoom(), { animate: true, pan: { duration: 1 } });
    }
  }, [center, map]);
  return null;
}

export default function LiveTracking({ trackingNumber, recipientAddress }) {
  const [koordinatKurir, setKoordinatKurir] = useState({ lat: -8.670458, lng: 115.212629 });
  const [koordinatTujuan, setKoordinatTujuan] = useState(null);
  const [ruteJalan, setRuteJalan] = useState([]);
  const [statusKoneksi, setStatusKoneksi] = useState('📡 Menghubungkan...');
  const [isKurirLive, setIsKurirLive] = useState(false);
  const [errorLog, setErrorLog] = useState('');

  // EFFECT 1: Geocoding Alamat Tujuan
  useEffect(() => {
    const konversiAlamat = async () => {
      if (!recipientAddress) return;

      try {
        // 1. Bersihkan kata-kata yang bikin satelit OSM pusing
        let alamatBersih = recipientAddress
          .replace(/Gang\s[a-zA-Z0-9]+/gi, '')
          .replace(/RT\s*\d+\/?RW\s*\d+/gi, '')
          .replace(/No\.?\s*\d+[A-Za-z]?/gi, '')
          .replace(/Banjar\s[a-zA-Z0-9]+/gi, '')
          .trim();

        // 2. Buat skenario pencarian (Dari paling spesifik, ke paling umum)
        const arrayAlamat = alamatBersih.split(',').map(item => item.trim());
        let skenarioPencarian = [
          `${alamatBersih}, Bali, Indonesia` // Skenario A: Cari full text
        ];

        if (arrayAlamat.length > 1) {
            // Skenario B: Cari nama Desa/Kecamatannya saja (Jika ada koma)
            skenarioPencarian.push(`${arrayAlamat[arrayAlamat.length - 1]}, Bali, Indonesia`);
        } else {
            // Skenario C: Ambil 2 kata terakhir dari alamat (Cth: "Panjer Denpasar")
            const kata = alamatBersih.split(' ');
            if (kata.length >= 2) {
                skenarioPencarian.push(`${kata[kata.length - 2]} ${kata[kata.length - 1]}, Bali, Indonesia`);
            }
        }

        let titikDitemukan = null;

        // 3. Eksekusi pencarian bertahap! 
        for (let query of skenarioPencarian) {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
          );
          const data = await response.json();
          
          if (data && data.length > 0) {
            titikDitemukan = {
              lat: parseFloat(data[0].lat),
              lng: parseFloat(data[0].lon)
            };
            console.log(`📍 Nominatim SUKSES melacak di skenario: "${query}"`);
            break; // Berhenti mencari jika sudah ketemu!
          }
        }

        // 4. Update peta dengan hasil akhir
        if (titikDitemukan) {
          setKoordinatTujuan(titikDitemukan);
        } else {
          console.log("🔴 Alamat trlalu spesifik/pelosok. Menggunakan Titik Default.");
          // Beri sedikit pergeseran angka (0.01) agar titik tidak 100% numpuk dengan kurir
          setKoordinatTujuan({ lat: -8.660000, lng: 115.220000 });
        }

      } catch (err) {
        console.error("Geocoding Error:", err);
        setKoordinatTujuan({ lat: -8.660000, lng: 115.220000 });
      }
    };

    konversiAlamat();
  }, [recipientAddress]);

  // EFFECT 2: Jaringan WebSocket
  useEffect(() => {
    if (!trackingNumber) return;
    const ws = new WebSocket(`ws://192.168.100.44:8080/ws/track/${trackingNumber}`);

    ws.onopen = () => setStatusKoneksi('🟢 RADAR AKTIF: MENUNGGU KURIR MOVING...');
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.lat !== undefined && data.lng !== undefined) {
          // --- JIKA TERBALIK, TUKAR DATA.LAT DAN DATA.LNG DI SINI ---
          setKoordinatKurir({ lat: data.lat, lng: data.lng });
          setIsKurirLive(true);
          setStatusKoneksi('🟢 LIVE: PERGERAKAN KURIR TERDETEKSI');
        }
      } catch (err) {
        console.error("Gagal baca WS data:", err);
      }
    };

    ws.onerror = () => setStatusKoneksi('🔴 KONEKSI RADAR TERPUTUS');
    return () => ws.close();
  }, [trackingNumber]);

  // EFFECT 3: Menarik Rute Jalan Raya (OSRM)
 useEffect(() => {
    const fetchRute = async () => {
      // HAPUS syarat isKurirLive. Rute tetap ditarik walau kurir belum jalan!
      if (!koordinatKurir || !koordinatTujuan) return;

      try {
        const start = `${koordinatKurir.lng},${koordinatKurir.lat}`;
        const end = `${koordinatTujuan.lng},${koordinatTujuan.lat}`;

        // Jangan eksekusi jika koordinat sama persis (jarak 0)
        if (start === end) return;

        const resp = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${start};${end}?overview=full&geometries=geojson`
        );
        const data = await resp.json();

        // Cek jika rute diblokir / OSRM menolak
        if (data.code !== 'Ok') {
            console.warn("⚠️ OSRM Gagal Bikin Jalan:", data.message);
            return;
        }

        if (data.routes && data.routes.length > 0) {
          const coords = data.routes[0].geometry.coordinates;
          // OSRM membalas [Lng, Lat], Leaflet butuh [Lat, Lng]
          const formatLeaflet = coords.map((c) => [c[1], c[0]]);
          setRuteJalan(formatLeaflet);
        }
      } catch (err) {
        console.error("Gagal load rute biru:", err);
      }
    };

    fetchRute();
  }, [koordinatKurir, koordinatTujuan]);

  const posisiKamera = isKurirLive 
    ? [koordinatKurir.lat, koordinatKurir.lng] 
    : (koordinatTujuan ? [koordinatTujuan.lat, koordinatTujuan.lng] : [-8.670458, 115.212629]);

  return (
    <div className="mt-4 bg-slate-50 rounded-2xl p-4 border border-slate-200">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-black text-blue-600 tracking-wide uppercase">
          {statusKoneksi}
        </span>
      </div>

      {/* Box Peta */}
      <div className="w-full h-64 rounded-xl overflow-hidden shadow-inner border border-slate-200 bg-slate-100 relative z-0">
        <MapContainer center={posisiKamera} zoom={14} style={{ height: '100%', width: '100%' }} zoomControl={false}>
          <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapUpdater center={posisiKamera} />

          {ruteJalan.length > 0 && <Polyline positions={ruteJalan} color="#2563eb" weight={5} opacity={0.8} />}
          {isKurirLive && (
            <Marker position={[koordinatKurir.lat, koordinatKurir.lng]} icon={ikonKurirBergerak}>
              <Popup>Posisi Kurir</Popup>
            </Marker>
          )}
          {koordinatTujuan && (
            <Marker position={[koordinatTujuan.lat, koordinatTujuan.lng]}>
              <Popup>Lokasi Tujuan: {recipientAddress}</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>


    </div>
  );
}