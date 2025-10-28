import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { useState, useMemo } from 'react';
import { Trash2, DollarSign, X, Calendar, Truck, MapPin, Package, Receipt, CheckSquare, Square } from 'lucide-react-native';
import { useData } from '@/contexts/DataContext';
import { PaymentStatus, TransportEntry } from '@/types';
import Colors from '@/constants/colors';


export default function AllEntriesScreen() {
  const { entries, deleteEntries, markAsPaid } = useData();
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentStatus>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEntry, setSelectedEntry] = useState<TransportEntry | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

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

  const handleEntryPress = (entry: TransportEntry) => {
    if (isSelectionMode) {
      toggleSelection(entry.id);
    } else {
      setSelectedEntry(entry);
      setShowDetailsModal(true);
    }
  };

  const toggleSelection = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const unpaidEntries = filteredEntries.filter(e => e.paymentStatus === 'unpaid');
    if (selectedIds.length === unpaidEntries.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(unpaidEntries.map(e => e.id));
    }
  };

  const handleBulkMarkAsPaid = async () => {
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
              setIsSelectionMode(false);
            } catch {
              Alert.alert('Error', 'Failed to update entries');
            }
          },
        },
      ]
    );
  };

  const exitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedIds([]);
  };

  const handleMarkAsPaid = async (entry: TransportEntry) => {
    Alert.alert(
      'Mark as Paid',
      `Mark this entry as paid?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark as Paid',
          onPress: async () => {
            try {
              await markAsPaid([entry.id]);
              Alert.alert('Success', 'Entry marked as paid');
              setShowDetailsModal(false);
            } catch {
              Alert.alert('Error', 'Failed to update entry');
            }
          },
        },
      ]
    );
  };

  const handleDelete = async (entry: TransportEntry) => {
    Alert.alert(
      'Delete Entry',
      `Delete this entry? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEntries([entry.id]);
              Alert.alert('Success', 'Entry deleted');
              setShowDetailsModal(false);
            } catch {
              Alert.alert('Error', 'Failed to delete entry');
            }
          },
        },
      ]
    );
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
        
        <View style={styles.filtersRow}>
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

          {!isSelectionMode && (
            <TouchableOpacity
              style={styles.markPaidButton}
              onPress={() => setIsSelectionMode(true)}
            >
              <DollarSign size={18} color="#FFFFFF" />
              <Text style={styles.markPaidButtonText}>Mark Paid</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {isSelectionMode && (
        <View style={styles.selectionBar}>
          <TouchableOpacity style={styles.selectAllButton} onPress={toggleSelectAll}>
            {selectedIds.length === filteredEntries.filter(e => e.paymentStatus === 'unpaid').length ? (
              <CheckSquare size={20} color={Colors.primary} />
            ) : (
              <Square size={20} color={Colors.text.secondary} />
            )}
            <Text style={styles.selectAllText}>
              {selectedIds.length === filteredEntries.filter(e => e.paymentStatus === 'unpaid').length
                ? 'Deselect All'
                : 'Select All Unpaid'}
            </Text>
          </TouchableOpacity>

          <View style={styles.selectionActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.markPaidActionButton]}
              onPress={handleBulkMarkAsPaid}
              disabled={selectedIds.length === 0}
            >
              <DollarSign size={18} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>
                Mark Paid ({selectedIds.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.cancelButton]}
              onPress={exitSelectionMode}
            >
              <X size={18} color={Colors.text.secondary} />
              <Text style={[styles.actionButtonText, { color: Colors.text.secondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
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
            <TouchableOpacity
              key={entry.id}
              style={[
                styles.entryCard,
                isSelectionMode && selectedIds.includes(entry.id) && styles.entryCardSelected
              ]}
              onPress={() => handleEntryPress(entry)}
            >
              <View style={styles.entryHeader}>
                <View style={styles.entryHeaderLeft}>
                  {isSelectionMode && entry.paymentStatus === 'unpaid' && (
                    <View style={styles.checkbox}>
                      {selectedIds.includes(entry.id) ? (
                        <CheckSquare size={20} color={Colors.primary} />
                      ) : (
                        <Square size={20} color={Colors.text.secondary} />
                      )}
                    </View>
                  )}
                  <Text style={styles.vehicleNumber}>{entry.vehicleNumber}</Text>
                </View>
                <View style={[
                  styles.statusBadge,
                  entry.paymentStatus === 'paid' ? styles.statusPaid : styles.statusUnpaid
                ]}>
                  <Text style={[
                    styles.statusText,
                    entry.paymentStatus === 'paid' ? styles.statusTextPaid : styles.statusTextUnpaid
                  ]}>
                    {entry.paymentStatus.charAt(0).toUpperCase() + entry.paymentStatus.slice(1)}
                  </Text>
                </View>
              </View>
              
              <View style={styles.entryDetails}>
                <Text style={styles.route}>
                  {entry.fromPlace} → {entry.toPlace}
                </Text>
                <Text style={styles.date}>
                  {new Date(entry.date).toLocaleDateString('en-IN')}
                </Text>
              </View>
              
              <View style={styles.entryFooter}>
                <Text style={styles.amount}>₹{entry.totalRent.toFixed(2)}</Text>
                <Text style={styles.lrNo}>LR: {entry.lrNo || 'N/A'}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Entry Details Modal */}
      <Modal
        visible={showDetailsModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDetailsModal(false)}
      >
        {selectedEntry && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Entry Details</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowDetailsModal(false)}
              >
                <X size={24} color={Colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Basic Information</Text>
                
                <View style={styles.detailRow}>
                  <Calendar size={20} color={Colors.text.secondary} />
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>Date</Text>
                    <Text style={styles.detailValue}>
                      {new Date(selectedEntry.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Truck size={20} color={Colors.text.secondary} />
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>Vehicle Number</Text>
                    <Text style={styles.detailValue}>{selectedEntry.vehicleNumber}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Receipt size={20} color={Colors.text.secondary} />
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>LR Number</Text>
                    <Text style={styles.detailValue}>{selectedEntry.lrNo || 'Not provided'}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Route Information</Text>
                
                <View style={styles.detailRow}>
                  <MapPin size={20} color={Colors.text.secondary} />
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>From</Text>
                    <Text style={styles.detailValue}>{selectedEntry.fromPlace}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <MapPin size={20} color={Colors.text.secondary} />
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>To</Text>
                    <Text style={styles.detailValue}>{selectedEntry.toPlace}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Package size={20} color={Colors.text.secondary} />
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>Weight (Kg)</Text>
                    <Text style={styles.detailValue}>{selectedEntry.goodsWeight?.toLocaleString('en-IN') || '0'}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Financial Details</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Base Rent</Text>
                  <Text style={styles.detailValue}>₹{selectedEntry.rent.toFixed(2)}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Collection Point</Text>
                  <Text style={styles.detailValue}>{selectedEntry.collectionPoint || '0'}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Collection Amount</Text>
                  <Text style={styles.detailValue}>₹{(selectedEntry.collectionPointAmount || 0).toFixed(2)}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Holting</Text>
                  <Text style={styles.detailValue}>₹{(selectedEntry.holting || 0).toFixed(2)}</Text>
                </View>

                <View style={[styles.detailRow, styles.totalRow]}>
                  <Text style={styles.totalLabel}>Total Rent</Text>
                  <Text style={styles.totalValue}>₹{selectedEntry.totalRent.toFixed(2)}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Payment Status</Text>
                  <View style={[
                    styles.statusBadge,
                    selectedEntry.paymentStatus === 'paid' ? styles.statusPaid : styles.statusUnpaid
                  ]}>
                    <Text style={[
                      styles.statusText,
                      selectedEntry.paymentStatus === 'paid' ? styles.statusTextPaid : styles.statusTextUnpaid
                    ]}>
                      {selectedEntry.paymentStatus.charAt(0).toUpperCase() + selectedEntry.paymentStatus.slice(1)}
                    </Text>
                  </View>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              {selectedEntry.paymentStatus === 'unpaid' && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.paidButton]}
                  onPress={() => handleMarkAsPaid(selectedEntry)}
                >
                  <DollarSign size={20} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>Mark as Paid</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDelete(selectedEntry)}
              >
                <Trash2 size={20} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Delete Entry</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Modal>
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
  },
  searchInput: {
    height: 40,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
  },
  filtersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  statusFilters: {
    flexDirection: 'row',
    gap: 8,
    flex: 1,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: 60,
  },
  filterButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  markPaidButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.success,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    minWidth: 100,
  },
  markPaidButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  selectionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.primary + '10',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  selectAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  selectAllText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text.primary,
  },
  selectionActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 4,
  },
  markPaidActionButton: {
    backgroundColor: Colors.success,
  },
  cancelButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#FFFFFF',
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
    justifyContent: 'center',
    paddingVertical: 64,
    gap: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text.secondary,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.text.light,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  entryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  vehicleNumber: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text.primary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPaid: {
    backgroundColor: Colors.success + '20',
  },
  statusUnpaid: {
    backgroundColor: Colors.warning + '20',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  statusTextPaid: {
    color: Colors.success,
  },
  statusTextUnpaid: {
    color: Colors.warning,
  },
  entryDetails: {
    marginBottom: 8,
  },
  route: {
    fontSize: 16,
    color: Colors.text.primary,
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  entryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amount: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  lrNo: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.text.primary,
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  detailSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text.primary,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  detailInfo: {
    flex: 1,
    marginLeft: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: Colors.text.primary,
  },
  totalRow: {
    backgroundColor: Colors.primary + '10',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text.primary,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  paidButton: {
    backgroundColor: Colors.success,
  },
  deleteButton: {
    backgroundColor: Colors.danger,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  entryCardSelected: {
    borderColor: Colors.primary,
    borderWidth: 2,
    backgroundColor: Colors.primary + '05',
  },
  entryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    padding: 2,
  },
});
