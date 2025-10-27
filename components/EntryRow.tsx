import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Square, CheckSquare } from 'lucide-react-native';
import { TransportEntry } from '@/types';
import { formatCurrency, formatDate } from '@/utils/validation';
import Colors from '@/constants/colors';

interface EntryRowProps {
  entry: TransportEntry;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export default function EntryRow({ entry, isSelected, onSelect }: EntryRowProps) {
  return (
    <TouchableOpacity 
      style={[styles.row, isSelected && styles.rowSelected]} 
      onPress={() => onSelect(entry.id)}
      activeOpacity={0.7}
    >
      <View style={styles.checkbox}>
        {isSelected ? (
          <CheckSquare size={24} color={Colors.primary} />
        ) : (
          <Square size={24} color={Colors.text.light} />
        )}
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.vehicle}>{entry.vehicleNumber}</Text>
          <Text style={styles.amount}>{formatCurrency(entry.totalRent)}</Text>
        </View>
        
        <View style={styles.details}>
          <Text style={styles.detailText}>{formatDate(entry.date)}</Text>
          <Text style={styles.detailText}>•</Text>
          <Text style={styles.detailText}>{entry.fromPlace} → {entry.toPlace}</Text>
        </View>
        
        <View style={styles.footer}>
          <Text style={styles.invoice}>Invoice: {entry.invoiceNumber}</Text>
          <View style={[styles.statusBadge, entry.paymentStatus === 'paid' ? styles.statusPaid : styles.statusUnpaid]}>
            <Text style={[styles.statusText, entry.paymentStatus === 'paid' ? styles.statusTextPaid : styles.statusTextUnpaid]}>
              {entry.paymentStatus}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  rowSelected: {
    borderWidth: 2,
    borderColor: Colors.primary,
    backgroundColor: '#EFF6FF',
  },
  checkbox: {
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vehicle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.text.primary,
  },
  amount: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  details: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  detailText: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  invoice: {
    fontSize: 12,
    color: Colors.text.light,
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
