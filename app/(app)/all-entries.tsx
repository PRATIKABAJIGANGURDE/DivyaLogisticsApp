import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Platform } from 'react-native';
import { useState, useMemo } from 'react';
import { CheckSquare, Square, Trash2, DollarSign, Download, FileText, X } from 'lucide-react-native';
import { useData } from '@/contexts/DataContext';
import { PaymentStatus } from '@/types';
import EntryRow from '@/components/EntryRow';
import Colors from '@/constants/colors';
import { generateInvoiceHTML, downloadInvoiceHTML } from '@/utils/pdfGenerator';


export default function AllEntriesScreen() {
  const { entries, deleteEntries, markAsPaid } = useData();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentStatus>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredEntries = useMemo(() => {
    return entries.filter(entry => {
      const matchesStatus = statusFilter === 'all' || entry.paymentStatus === statusFilter;
      const matchesSearch = 
        entry.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.fromPlace.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.toPlace.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesStatus && matchesSearch;
    });
  }, [entries, statusFilter, searchQuery]);

  const toggleSelection = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredEntries.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredEntries.map(e => e.id));
    }
  };

  const handleMarkAsPaid = async () => {
    if (selectedIds.length === 0) return;

    Alert.alert(
      'Mark as Paid',
      `Mark ${selectedIds.length} ${selectedIds.length === 1 ? 'entry' : 'entries'} as paid?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark as Paid',
          onPress: async () => {
            try {
              await markAsPaid(selectedIds);
              Alert.alert('Success', 'Entries marked as paid');
              setSelectedIds([]);
            } catch {
              Alert.alert('Error', 'Failed to update entries');
            }
          },
        },
      ]
    );
  };

  const handleDelete = async () => {
    if (selectedIds.length === 0) return;

    Alert.alert(
      'Delete Entries',
      `Delete ${selectedIds.length} ${selectedIds.length === 1 ? 'entry' : 'entries'}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEntries(selectedIds);
              Alert.alert('Success', 'Entries deleted');
              setSelectedIds([]);
            } catch {
              Alert.alert('Error', 'Failed to delete entries');
            }
          },
        },
      ]
    );
  };

  const generateCSV = async () => {
    if (selectedIds.length === 0) return;

    const selectedEntries = entries.filter(e => selectedIds.includes(e.id));
    
    const headers = ['Date', 'LR No', 'Vehicle No', 'From', 'To', 'Invoice No', 'Weight(kg)', 'Rent', 'Holting', 'Collection Point', 'CPA', 'Total Rent', 'Status'];
    const rows = selectedEntries.map(e => [
      new Date(e.date).toLocaleDateString(),
      e.lrNo,
      e.vehicleNumber,
      e.fromPlace,
      e.toPlace,
      e.invoiceNumber,
      e.goodsWeight,
      e.rent,
      e.holting,
      e.collectionPoint,
      e.collectionPointAmount,
      e.totalRent,
      e.paymentStatus,
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');

    try {
      if (Platform.OS === 'web') {
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `entries_${Date.now()}.csv`;
        a.click();
        Alert.alert('Success', 'CSV downloaded');
      } else {
        Alert.alert('Info', 'CSV export is currently only available on web');
      }
    } catch {
      Alert.alert('Error', 'Failed to export CSV');
    }
  };

  const generatePDF = () => {
    if (selectedIds.length === 0) return;

    try {
      if (Platform.OS === 'web') {
        const selectedEntries = entries.filter(e => selectedIds.includes(e.id));
        const html = generateInvoiceHTML(selectedEntries);
        downloadInvoiceHTML(html, `invoice_${Date.now()}.html`);
        Alert.alert('Success', 'Invoice HTML downloaded. Open in browser and print to PDF.');
      } else {
        Alert.alert('Info', 'PDF export is currently only available on web');
      }
    } catch {
      Alert.alert('Error', 'Failed to generate invoice');
    }
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by vehicle, place, or invoice..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        
        <View style={styles.statusFilters}>
          {(['all', 'paid', 'unpaid'] as const).map(status => (
            <TouchableOpacity
              key={status}
              style={[styles.filterButton, statusFilter === status && styles.filterButtonActive]}
              onPress={() => setStatusFilter(status)}
            >
              <Text style={[styles.filterText, statusFilter === status && styles.filterTextActive]}>
                {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {selectedIds.length > 0 && (
        <View style={styles.actionBar}>
          <TouchableOpacity style={styles.selectAllButton} onPress={toggleSelectAll}>
            {selectedIds.length === filteredEntries.length ? (
              <CheckSquare size={20} color={Colors.primary} />
            ) : (
              <Square size={20} color={Colors.text.secondary} />
            )}
            <Text style={styles.selectAllText}>{selectedIds.length} selected</Text>
          </TouchableOpacity>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.actions}>
            <TouchableOpacity style={styles.actionButton} onPress={handleMarkAsPaid}>
              <DollarSign size={18} color={Colors.success} />
              <Text style={styles.actionText}>Paid</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={generateCSV}>
              <Download size={18} color={Colors.primary} />
              <Text style={styles.actionText}>CSV</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={generatePDF}>
              <FileText size={18} color={Colors.primary} />
              <Text style={styles.actionText}>PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={handleDelete}>
              <Trash2 size={18} color={Colors.danger} />
              <Text style={[styles.actionText, { color: Colors.danger }]}>Delete</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={clearSelection}>
              <X size={18} color={Colors.text.secondary} />
              <Text style={styles.actionText}>Clear</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {filteredEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No entries found</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Add your first entry to get started'}
            </Text>
          </View>
        ) : (
          filteredEntries.map(entry => (
            <EntryRow
              key={entry.id}
              entry={entry}
              isSelected={selectedIds.includes(entry.id)}
              onSelect={toggleSelection}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  filters: {
    padding: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  searchInput: {
    height: 44,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 14,
    backgroundColor: Colors.background,
  },
  statusFilters: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text.secondary,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    padding: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  selectAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 12,
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  selectAllText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text.primary,
  },
  actions: {
    flex: 1,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: Colors.surface,
    marginRight: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text.primary,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text.secondary,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.text.light,
    textAlign: 'center',
  },
});
