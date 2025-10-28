import createContextHook from '@nkzw/create-context-hook';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { TransportEntry, ManualInvoice, DashboardStats } from '@/types';
import { supabase } from '@/lib/supabase';
import { useAuth } from './AuthContext';

type DBTransportEntry = {
  id: string;
  user_id: string;
  date: string;
  lr_no: string;
  vehicle_number: string;
  vehicle_type: string;
  from_place: string;
  to_place: string;
  invoice_number: string;
  goods_weight: number;
  rent: number;
  holting: number;
  collection_point: number;
  collection_point_amount: number;
  total_rent: number;
  payment_status: string;
  received_payment_date: string | null;
  created_at: string;
  updated_at: string;
};

type DBManualInvoice = {
  id: string;
  user_id: string;
  name: string;
  file_uri: string;
  upload_date?: string; // Make optional in case column doesn't exist yet
  created_at?: string; // Fallback to created_at if upload_date doesn't exist
};

const mapDBEntryToTransportEntry = (dbEntry: DBTransportEntry): TransportEntry => ({
  id: dbEntry.id,
  date: dbEntry.date,
  lrNo: dbEntry.lr_no || '',
  vehicleNumber: dbEntry.vehicle_number,
  vehicleType: dbEntry.vehicle_type as any,
  fromPlace: dbEntry.from_place,
  toPlace: dbEntry.to_place,
  invoiceNumber: dbEntry.invoice_number,
  goodsWeight: dbEntry.goods_weight,
  rent: dbEntry.rent,
  holting: dbEntry.holting || 0,
  collectionPoint: dbEntry.collection_point?.toString() || '0',
  collectionPointAmount: dbEntry.collection_point_amount || 0,
  totalRent: dbEntry.total_rent || 0,
  paymentStatus: dbEntry.payment_status as any,
  paymentDate: dbEntry.received_payment_date || undefined,
  createdAt: dbEntry.created_at,
});

const mapTransportEntryToDB = (entry: Omit<TransportEntry, 'id' | 'createdAt'>, userId: string) => ({
  user_id: userId,
  date: entry.date,
  lr_no: entry.lrNo,
  vehicle_number: entry.vehicleNumber,
  vehicle_type: entry.vehicleType,
  from_place: entry.fromPlace,
  to_place: entry.toPlace,
  invoice_number: entry.invoiceNumber,
  goods_weight: entry.goodsWeight,
  rent: entry.rent,
  holting: entry.holting || 0,
  collection_point: parseInt(entry.collectionPoint) || 0,
  collection_point_amount: entry.collectionPointAmount || 0,
  total_rent: entry.totalRent || 0,
  payment_status: entry.paymentStatus,
  received_payment_date: entry.paymentDate || null,
});

const mapDBInvoiceToManualInvoice = (dbInvoice: DBManualInvoice): ManualInvoice => ({
  id: dbInvoice.id,
  name: dbInvoice.name,
  fileUri: dbInvoice.file_uri,
  uploadDate: dbInvoice.upload_date || dbInvoice.created_at || new Date().toISOString().split('T')[0],
});

export const [DataProvider, useData] = createContextHook(() => {
  const { user, isAuthenticated } = useAuth();
  const [entries, setEntries] = useState<TransportEntry[]>([]);
  const [invoices, setInvoices] = useState<ManualInvoice[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadData = useCallback(async () => {
    if (!user?.id) {
      setEntries([]);
      setInvoices([]);
      setIsLoading(false);
      return;
    }

    try {
      console.log('Loading data for user:', user.id);
      
      const [entriesResult, invoicesResult] = await Promise.all([
        supabase
          .from('transport_entries')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('manual_invoices')
          .select('id, user_id, name, file_uri, upload_date, created_at')
          .eq('user_id', user.id)
          .order('upload_date', { ascending: false })
          .then(result => {
            // If table or columns don't exist, return empty result
            if (result.error && (result.error.code === '42703' || result.error.code === '42P01')) {
              console.log('Manual invoices table or columns not found, skipping invoices');
              return { data: [], error: null };
            }
            return result;
          })
          .catch(error => {
            console.log('Error loading invoices, skipping:', error.message);
            return { data: [], error: null };
          }),
      ]);

      if (entriesResult.error) {
        console.error('Error loading entries:', entriesResult.error);
      } else {
        console.log('Loaded entries:', entriesResult.data?.length);
        setEntries((entriesResult.data || []).map(mapDBEntryToTransportEntry));
      }

      if (invoicesResult.error) {
        console.log('Manual invoices not available:', invoicesResult.error.message);
        setInvoices([]);
      } else {
        console.log('Loaded invoices:', invoicesResult.data?.length);
        setInvoices((invoicesResult.data || []).map(mapDBInvoiceToManualInvoice));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    } else {
      setEntries([]);
      setInvoices([]);
      setIsLoading(false);
    }
  }, [isAuthenticated, loadData]);

  const addEntry = useCallback(async (entry: Omit<TransportEntry, 'id' | 'createdAt'>) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    console.log('Adding entry:', entry);
    const dbEntry = mapTransportEntryToDB(entry, user.id);
    
    const { data, error } = await supabase
      .from('transport_entries')
      .insert(dbEntry)
      .select()
      .single();

    if (error) {
      console.error('Error adding entry:', error);
      throw error;
    }

    console.log('Entry added:', data);
    const newEntry = mapDBEntryToTransportEntry(data);
    setEntries(prev => [newEntry, ...prev]);
    return newEntry;
  }, [user?.id]);

  const updateEntries = useCallback(async (updatedEntries: TransportEntry[]) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    console.log('Updating entries:', updatedEntries.length);
    
    for (const entry of updatedEntries) {
      const dbEntry = mapTransportEntryToDB(entry, user.id);
      const { error } = await supabase
        .from('transport_entries')
        .update(dbEntry)
        .eq('id', entry.id);

      if (error) {
        console.error('Error updating entry:', error);
        throw error;
      }
    }

    await loadData();
  }, [user?.id, loadData]);

  const deleteEntries = useCallback(async (ids: string[]) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    console.log('Deleting entries:', ids);
    const { error } = await supabase
      .from('transport_entries')
      .delete()
      .in('id', ids);

    if (error) {
      console.error('Error deleting entries:', error);
      throw error;
    }

    console.log('Entries deleted');
    setEntries(prev => prev.filter(e => !ids.includes(e.id)));
  }, [user?.id]);

  const markAsPaid = useCallback(async (ids: string[]) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    console.log('Marking entries as paid:', ids);
    const { error } = await supabase
      .from('transport_entries')
      .update({ 
        payment_status: 'paid',
        payment_date: new Date().toISOString(),
      })
      .in('id', ids);

    if (error) {
      console.error('Error marking as paid:', error);
      throw error;
    }

    console.log('Entries marked as paid');
    await loadData();
  }, [user?.id, loadData]);

  const getDashboardStats = useCallback((): DashboardStats => {
    const totalEntries = entries.length;
    const paidEntries = entries.filter(e => e.paymentStatus === 'paid');
    const unpaidEntries = entries.filter(e => e.paymentStatus === 'unpaid');
    
    const totalRevenue = paidEntries.reduce((sum, e) => sum + e.totalRent, 0);
    const pendingPayments = unpaidEntries.reduce((sum, e) => sum + e.totalRent, 0);
    const paymentRate = totalEntries > 0 ? (paidEntries.length / totalEntries) * 100 : 0;

    return {
      totalEntries,
      totalRevenue,
      pendingPayments,
      paymentRate,
    };
  }, [entries]);

  const getRecentEntries = useCallback((limit: number = 5): TransportEntry[] => {
    return [...entries]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  }, [entries]);

  const addInvoice = useCallback(async (invoice: Omit<ManualInvoice, 'id' | 'uploadDate'>) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    console.log('Adding invoice:', invoice);
    const { data, error } = await supabase
      .from('manual_invoices')
      .insert({
        user_id: user.id,
        name: invoice.name,
        file_uri: invoice.fileUri,
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding invoice:', error);
      throw error;
    }

    console.log('Invoice added:', data);
    const newInvoice = mapDBInvoiceToManualInvoice(data);
    setInvoices(prev => [newInvoice, ...prev]);
    return newInvoice;
  }, [user?.id]);

  const updateInvoice = useCallback(async (id: string, name: string) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    console.log('Updating invoice:', id, name);
    const { error } = await supabase
      .from('manual_invoices')
      .update({ name })
      .eq('id', id);

    if (error) {
      console.error('Error updating invoice:', error);
      throw error;
    }

    console.log('Invoice updated');
    setInvoices(prev => prev.map(inv =>
      inv.id === id ? { ...inv, name } : inv
    ));
  }, [user?.id]);

  const deleteInvoice = useCallback(async (id: string) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    console.log('Deleting invoice:', id);
    const { error } = await supabase
      .from('manual_invoices')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting invoice:', error);
      throw error;
    }

    console.log('Invoice deleted');
    setInvoices(prev => prev.filter(inv => inv.id !== id));
  }, [user?.id]);

  const refreshData = useCallback(async () => {
    console.log('Refreshing data');
    await loadData();
  }, [loadData]);

  return useMemo(() => ({
    entries,
    invoices,
    isLoading,
    addEntry,
    updateEntries,
    deleteEntries,
    markAsPaid,
    getDashboardStats,
    getRecentEntries,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    refreshData,
  }), [entries, invoices, isLoading, addEntry, updateEntries, deleteEntries, markAsPaid, getDashboardStats, getRecentEntries, addInvoice, updateInvoice, deleteInvoice, refreshData]);
});
