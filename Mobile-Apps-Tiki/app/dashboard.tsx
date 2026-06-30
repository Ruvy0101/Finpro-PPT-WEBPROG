import axios from 'axios';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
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
  accentLight: '#E0F2FE'
};

function PackageCard({ item, onPress }: { item: any; onPress: () => void }) {
  const isDelivered = item.status === 'delivered';
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.cardTop}>
        <View style={styles.resiBox}>
          <Text style={styles.resiLabel}>RESI PENGIRIMAN</Text>
          <Text style={styles.resiValue}>{item.tracking_number}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: isDelivered ? '#D1FAE5' : '#FEF3C7' }]}>
          <Text style={[styles.badgeText, { color: isDelivered ? C.success : C.warning }]}>
            {isDelivered ? '✅ Selesai' : '⏳ Pending'}
          </Text>
        </View>
      </View>
      
      <View style={styles.divider} />
      
      <View style={styles.cardBody}>
        <View style={styles.iconBox}><Text style={{ fontSize: 20 }}>📍</Text></View>
        <View style={styles.recipientInfo}>
          <Text style={styles.recipientName}>{item.recipient_name}</Text>
          <Text style={styles.recipientAddress} numberOfLines={2}>{item.recipient_address}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function DashboardScreen() {
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      if (!token) { router.replace('/'); return; }

      const response = await axios.get(`${BASE_URL}/api/courier/packages`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const rawData = response.data.data || response.data || [];
      const safeData = rawData.map((item: any) => ({
        id: item.id || item.ID,
        tracking_number: item.tracking_number || item.TrackingNumber || 'Resi Tidak Terbaca',
        recipient_name: item.recipient_name || item.RecipientName || 'Nama Tidak Terbaca',
        recipient_address: item.recipient_address || item.RecipientAddress || 'Alamat Tidak Terbaca',
        status: item.status || item.Status || 'pending'
      }));

      setPackages(safeData);
    } catch (error) {
      console.log('Gagal fetch:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync('userToken');
    router.replace('/');
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={C.tikiBlue} /></View>;
  }

  const total = packages.length;
  const delivered = packages.filter((p) => p.status === 'delivered').length;
  const pending = total - delivered;
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bgBase} />
      
      {/* ── HEADER ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.dateText}>{today}</Text>
          <Text style={styles.greetingText}>Tugas Hari Ini 🎯</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      </View>

      {/* ── STATS GRID (Lebih Ramai) ── */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { borderTopColor: C.tikiBlue }]}>
          <Text style={styles.statIcon}>📦</Text>
          <Text style={styles.statNum}>{total}</Text>
          <Text style={styles.statLabel}>Total Paket</Text>
        </View>
        <View style={[styles.statCard, { borderTopColor: C.warning }]}>
          <Text style={styles.statIcon}>🏃</Text>
          <Text style={styles.statNum}>{pending}</Text>
          <Text style={styles.statLabel}>Tertunda</Text>
        </View>
        <View style={[styles.statCard, { borderTopColor: C.success }]}>
          <Text style={styles.statIcon}>✨</Text>
          <Text style={styles.statNum}>{delivered}</Text>
          <Text style={styles.statLabel}>Terkirim</Text>
        </View>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Daftar Pengiriman</Text>
      </View>

      <FlatList
        data={packages}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        renderItem={({ item }) => (
          <PackageCard
            item={item}
            onPress={() => {
              router.push({ pathname: '/package/[id]', params: { id: String(item.id) } });
            }}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={{ fontSize: 50, marginBottom: 10 }}>🎉</Text>
            <Text style={styles.emptyTitle}>Semua Selesai!</Text>
            <Text style={styles.emptySub}>Tidak ada paket tersisa untuk diantar hari ini.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: C.bgBase },
  safeArea: { flex: 1, backgroundColor: C.bgBase },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 10 },
  dateText: { fontSize: 13, color: C.textMuted, fontWeight: '600', marginBottom: 4 },
  greetingText: { fontSize: 24, fontWeight: '900', color: C.textDark },
  logoutBtn: { backgroundColor: '#FEE2E2', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  logoutText: { color: '#EF4444', fontWeight: '700', fontSize: 12 },
  statsGrid: { flexDirection: 'row', paddingHorizontal: 20, gap: 12, marginBottom: 20 },
  statCard: { flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 16, borderTopWidth: 4, shadowColor: C.textMuted, shadowOpacity: 0.05, shadowOffset: { width: 0, height: 4 }, shadowRadius: 10, elevation: 3 },
  statIcon: { fontSize: 20, marginBottom: 8 },
  statNum: { fontSize: 22, fontWeight: '900', color: C.textDark, marginBottom: 2 },
  statLabel: { fontSize: 11, color: C.textMuted, fontWeight: '600' },
  listHeader: { paddingHorizontal: 24, marginBottom: 12 },
  listTitle: { fontSize: 16, fontWeight: '800', color: C.textDark },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  card: { backgroundColor: C.card, borderRadius: 20, padding: 20, shadowColor: C.textMuted, shadowOpacity: 0.08, shadowOffset: { width: 0, height: 6 }, shadowRadius: 12, elevation: 4 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  resiBox: { flex: 1 },
  resiLabel: { fontSize: 10, color: C.textMuted, fontWeight: '800', marginBottom: 4 },
  resiValue: { fontSize: 16, fontWeight: '900', color: C.tikiBlue, letterSpacing: 0.5 },
  badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  badgeText: { fontSize: 11, fontWeight: '800' },
  divider: { height: 1, backgroundColor: C.border, marginVertical: 16 },
  cardBody: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.accentLight, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  recipientInfo: { flex: 1 },
  recipientName: { fontSize: 16, fontWeight: '800', color: C.textDark, marginBottom: 4 },
  recipientAddress: { fontSize: 13, color: C.textMuted, lineHeight: 18 },
  emptyContainer: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: C.textDark, marginBottom: 8 },
  emptySub: { fontSize: 14, color: C.textMuted, textAlign: 'center', paddingHorizontal: 40 },
});