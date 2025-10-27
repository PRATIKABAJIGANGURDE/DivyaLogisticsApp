import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useState } from 'react';
import { Truck, DollarSign, AlertCircle, TrendingUp } from 'lucide-react-native';
import { useData } from '@/contexts/DataContext';
import { formatCurrency, formatDate } from '@/utils/validation';
import Colors from '@/constants/colors';

export default function DashboardScreen() {
  const { getDashboardStats, getRecentEntries } = useData();
  const [refreshing, setRefreshing] = useState<boolean>(false);
  
  const stats = getDashboardStats();
  const recentEntries = getRecentEntries();

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.subtitle}>Last updated: {formatDate(new Date().toISOString())}</Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={[styles.statCard, styles.primaryCard]}>
          <View style={styles.statIcon}>
            <Truck size={24} color={Colors.primary} />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statLabel}>Total Entries</Text>
            <Text style={styles.statValue}>{stats.totalEntries}</Text>
            <Text style={styles.statSubtext}>Transport records</Text>
          </View>
        </View>

        <View style={[styles.statCard, styles.successCard]}>
          <View style={styles.statIcon}>
            <DollarSign size={24} color={Colors.success} />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statLabel}>Total Revenue</Text>
            <Text style={styles.statValue}>{formatCurrency(stats.totalRevenue)}</Text>
            <Text style={styles.statSubtext}>From paid entries</Text>
          </View>
        </View>

        <View style={[styles.statCard, styles.warningCard]}>
          <View style={styles.statIcon}>
            <AlertCircle size={24} color={Colors.warning} />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statLabel}>Pending Payments</Text>
            <Text style={styles.statValue}>{formatCurrency(stats.pendingPayments)}</Text>
            <Text style={styles.statSubtext}>{stats.totalEntries - Math.round(stats.totalEntries * stats.paymentRate / 100)} unpaid entries</Text>
          </View>
        </View>

        <View style={[styles.statCard, styles.infoCard]}>
          <View style={styles.statIcon}>
            <TrendingUp size={24} color={Colors.success} />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statLabel}>Payment Rate</Text>
            <Text style={styles.statValue}>{stats.paymentRate.toFixed(0)}%</Text>
            <Text style={styles.statSubtext}>{Math.round(stats.totalEntries * stats.paymentRate / 100)} of {stats.totalEntries} paid</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Entries</Text>
        {recentEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <Truck size={48} color={Colors.text.light} />
            <Text style={styles.emptyText}>No entries yet</Text>
            <Text style={styles.emptySubtext}>Add your first transport entry to get started</Text>
          </View>
        ) : (
          <View style={styles.entriesList}>
            {recentEntries.map((entry) => (
              <View key={entry.id} style={styles.entryCard}>
                <View style={styles.entryHeader}>
                  <View style={styles.entryIcon}>
                    <Truck size={20} color={Colors.primary} />
                  </View>
                  <View style={styles.entryInfo}>
                    <Text style={styles.entryVehicle}>{entry.vehicleNumber}</Text>
                    <Text style={styles.entryRoute}>{entry.fromPlace} → {entry.toPlace}</Text>
                  </View>
                  <View style={styles.entryRight}>
                    <Text style={styles.entryAmount}>{formatCurrency(entry.totalRent)}</Text>
                    <View style={[styles.statusBadge, entry.paymentStatus === 'paid' ? styles.statusPaid : styles.statusUnpaid]}>
                      <Text style={[styles.statusText, entry.paymentStatus === 'paid' ? styles.statusTextPaid : styles.statusTextUnpaid]}>
                        {entry.paymentStatus}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  statsGrid: {
    gap: 16,
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  primaryCard: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  successCard: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
  },
  warningCard: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.warning,
  },
  infoCard: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  statSubtext: {
    fontSize: 12,
    color: Colors.text.light,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text.primary,
    marginBottom: 16,
  },
  emptyState: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 48,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text.secondary,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.text.light,
    textAlign: 'center',
  },
  entriesList: {
    gap: 12,
  },
  entryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  entryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryInfo: {
    flex: 1,
  },
  entryVehicle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  entryRoute: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  entryRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  entryAmount: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.text.primary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusPaid: {
    backgroundColor: '#DCFCE7',
  },
  statusUnpaid: {
    backgroundColor: '#FEF3C7',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600' as const,
    textTransform: 'capitalize' as const,
  },
  statusTextPaid: {
    color: '#15803D',
  },
  statusTextUnpaid: {
    color: '#B45309',
  },
});
