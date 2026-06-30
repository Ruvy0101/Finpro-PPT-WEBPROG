import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const BASE_URL = 'http://192.168.100.44:8080';

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const C = {
  tikiBlue: '#0055A5',
  bgBase: '#F4F7FB',
  card: '#FFFFFF',
  textDark: '#1E293B',
  textMuted: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  warning: '#F59E0B',
};

export default function PackageDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [packageData, setPackageData] = useState<any>(null);
  const [fetching, setFetching] = useState(true);
  const [currentStatus, setCurrentStatus] = useState('pending');
  const [loading, setLoading] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isTracking, setIsTracking] = useState(false);

  const trackingInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetchPackageDetail();
  }, [id]);

  const fetchPackageDetail = async () => {
    try {
      setFetching(true);
      const token = await SecureStore.getItemAsync('userToken');
      if (!token) { router.replace('/'); return; }

      const response = await axios.get(`${BASE_URL}/api/courier/packages/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const raw = response.data.data || response.data;
      const safeData = {
        tracking_number: raw.tracking_number || raw.TrackingNumber || '-',
        recipient_name: raw.recipient_name || raw.RecipientName || '-',
        recipient_address: raw.recipient_address || raw.RecipientAddress || '-',
        status: (raw.status || raw.Status || 'pending').toLowerCase(),
      };

      setPackageData(safeData);
      setCurrentStatus(safeData.status);
    } catch (error) {
      console.log('Gagal fetch detail paket:', error);
      Alert.alert('Gagal', 'Tidak bisa memuat detail paket. Coba lagi.');
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    return () => {
      if (trackingInterval.current) clearInterval(trackingInterval.current);
    };
  }, []);

  const sendCurrentLocation = async () => {
    try {
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const token = await SecureStore.getItemAsync('userToken');

      await axios.put(`${BASE_URL}/api/courier/location`, {
        tracking_number: packageData?.tracking_number,
        lat: loc.coords.latitude,
        lng: loc.coords.longitude
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log(`📡 GPS Terkirim`);
    } catch (error) {
      console.log('Gagal mengirim live GPS:', error);
    }
  };

  const handleOpenMapsAndTrack = async () => {
    if (!packageData?.recipient_address || packageData.recipient_address === '-') return;

    if (!isTracking) {
      setIsTracking(true);
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status === 'granted') {
        Alert.alert('Live Tracking Aktif 📡', 'Sinyal mulai dikirim. Tekan tombol sekali lagi untuk rute Maps.');
        sendCurrentLocation();
        trackingInterval.current = setInterval(() => sendCurrentLocation(), 10000);
      } else {
        setIsTracking(false);
      }
    } else {
      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(packageData.recipient_address)}`;
      Linking.openURL(mapsUrl).catch(() => Alert.alert('Error', 'Gagal membuka Google Maps.'));
    }
  };

  const handleCompleteDelivery = async () => {
    try {
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      if (cameraPermission.status !== 'granted') return;

      const photoResult = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.5,
      });

      if (photoResult.canceled) return;
      setPhotoUri(photoResult.assets[0].uri);
      setLoading(true);

      const currentLocation = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const token = await SecureStore.getItemAsync('userToken');

      await axios.put(`${BASE_URL}/api/courier/packages/${id}/status`, {
        status: 'delivered',
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (trackingInterval.current) clearInterval(trackingInterval.current);
      setIsTracking(false);

      Alert.alert('Berhasil!', 'Paket terkirim!');
      setCurrentStatus('delivered');

    } catch (error: any) {
      console.log(error);
      Alert.alert('Gagal', 'Terjadi kesalahan saat menyimpan data.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <SafeAreaView style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={C.tikiBlue} />
      </SafeAreaView>
    );
  }

  const isDelivered = currentStatus === 'delivered';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bgBase} />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>⬅️</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rincian Pengiriman</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* ── KARTU RESI UTAMA (Tampil Beda & Menonjol) ── */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <Text style={styles.heroLabel}>NOMOR RESI TIKI</Text>
            <View style={[styles.statusBadge, { backgroundColor: isDelivered ? '#D1FAE5' : '#FEF3C7' }]}>
              <Text style={[styles.statusText, { color: isDelivered ? C.success : C.warning }]}>
                {isDelivered ? 'Terkirim' : 'Pending'}
              </Text>
            </View>
          </View>
          <Text style={styles.heroResi}>{packageData?.tracking_number}</Text>
        </View>

        {/* ── KARTU INFO PENERIMA ── */}
        <Text style={styles.sectionTitle}>Tujuan Pengiriman</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.iconCircle}><Text>👤</Text></View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Nama Penerima</Text>
              <Text style={styles.infoValue}>{packageData?.recipient_name}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <View style={[styles.iconCircle, { backgroundColor: '#FEE2E2' }]}><Text>🏠</Text></View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Alamat Lengkap</Text>
              <Text style={styles.infoValue}>{packageData?.recipient_address}</Text>
            </View>
          </View>
        </View>

        {/* ── PREVIEW FOTO ── */}
        {photoUri && (
          <View style={styles.photoCard}>
            <Text style={styles.photoLabel}>📸 BUKTI PENGIRIMAN</Text>
            <Image source={{ uri: photoUri }} style={styles.photoImage} resizeMode="cover" />
          </View>
        )}

        {/* ── TOMBOL AKSI ── */}
        {!isDelivered ? (
          <View style={styles.actionContainer}>
            <TouchableOpacity
              style={[styles.btnAction, styles.btnMaps, isTracking && { backgroundColor: '#F97316' }]}
              onPress={handleOpenMapsAndTrack}
              disabled={loading}
            >
              <Text style={styles.btnIcon}>{isTracking ? '📡' : '🗺️'}</Text>
              <Text style={styles.btnText}>
                {isTracking ? 'TRACKING AKTIF - BUKA MAPS' : 'PETUNJUK ARAH JALAN'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnAction, styles.btnConfirm]}
              onPress={handleCompleteDelivery}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#FFF" /> : (
                <>
                  <Text style={styles.btnIcon}>📸</Text>
                  <Text style={styles.btnText}>AMBIL BUKTI & SELESAIKAN</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.successBox}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🎉</Text>
            <Text style={styles.successTitle}>Kerja Bagus!</Text>
            <Text style={styles.successSub}>Paket ini sudah berhasil diantarkan ke tujuan.</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bgBase },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  backBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', shadowColor: C.textMuted, shadowOpacity: 0.1, shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, elevation: 2 },
  backIcon: { fontSize: 18 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: C.textDark },
  scrollContent: { padding: 20, paddingBottom: 40 },
  heroCard: { backgroundColor: C.tikiBlue, borderRadius: 24, padding: 24, marginBottom: 24, shadowColor: C.tikiBlue, shadowOpacity: 0.3, shadowOffset: { width: 0, height: 8 }, shadowRadius: 16, elevation: 8 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  heroLabel: { fontSize: 11, fontWeight: '800', color: '#E0F2FE', letterSpacing: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 11, fontWeight: '800' },
  heroResi: { fontSize: 26, fontWeight: '900', color: '#FFFFFF', letterSpacing: 1 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: C.textDark, marginBottom: 12, marginLeft: 4 },
  infoCard: { backgroundColor: C.card, borderRadius: 24, padding: 20, marginBottom: 24, shadowColor: C.textMuted, shadowOpacity: 0.06, shadowOffset: { width: 0, height: 4 }, shadowRadius: 12, elevation: 3 },
  infoRow: { flexDirection: 'row', alignItems: 'center' },
  iconCircle: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 12, color: C.textMuted, fontWeight: '600', marginBottom: 4 },
  infoValue: { fontSize: 15, fontWeight: '800', color: C.textDark, lineHeight: 22 },
  divider: { height: 1, backgroundColor: C.border, marginVertical: 16 },
  photoCard: { backgroundColor: C.card, borderRadius: 24, padding: 16, marginBottom: 24 },
  photoLabel: { fontSize: 12, fontWeight: '800', color: C.textDark, marginBottom: 12, marginLeft: 8 },
  photoImage: { width: '100%', height: 220, borderRadius: 16 },
  actionContainer: { gap: 12 },
  btnAction: { height: 60, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, shadowOpacity: 0.2, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, elevation: 5 },
  btnMaps: { backgroundColor: C.tikiBlue, shadowColor: C.tikiBlue },
  btnConfirm: { backgroundColor: C.success, shadowColor: C.success },
  btnIcon: { fontSize: 20 },
  btnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900', letterSpacing: 0.5 },
  successBox: { backgroundColor: '#F0FDF4', borderRadius: 24, padding: 32, alignItems: 'center', borderWidth: 2, borderColor: '#BBF7D0', marginTop: 10 },
  successTitle: { fontSize: 22, fontWeight: '900', color: '#166534', marginBottom: 8 },
  successSub: { fontSize: 14, color: '#15803D', textAlign: 'center', fontWeight: '500' },
});