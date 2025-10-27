-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create transport_entries table
CREATE TABLE IF NOT EXISTS transport_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  lr_no VARCHAR(4) NOT NULL,
  vehicle_number VARCHAR(50) NOT NULL,
  vehicle_type VARCHAR(50) NOT NULL,
  from_place VARCHAR(255) NOT NULL,
  to_place VARCHAR(255) NOT NULL,
  invoice_number VARCHAR(255) NOT NULL,
  goods_weight DECIMAL(10, 2) NOT NULL,
  rent DECIMAL(10, 2) NOT NULL,
  holting DECIMAL(10, 2) DEFAULT 0,
  collection_point VARCHAR(255) NOT NULL,
  collection_point_amount DECIMAL(10, 2) NOT NULL,
  total_rent DECIMAL(10, 2) NOT NULL,
  payment_status VARCHAR(20) NOT NULL CHECK (payment_status IN ('paid', 'unpaid')),
  payment_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create manual_invoices table
CREATE TABLE IF NOT EXISTS manual_invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  file_uri TEXT NOT NULL,
  upload_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_transport_entries_user_id ON transport_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_transport_entries_date ON transport_entries(date);
CREATE INDEX IF NOT EXISTS idx_transport_entries_payment_status ON transport_entries(payment_status);
CREATE INDEX IF NOT EXISTS idx_transport_entries_created_at ON transport_entries(created_at);
CREATE INDEX IF NOT EXISTS idx_manual_invoices_user_id ON manual_invoices(user_id);
CREATE INDEX IF NOT EXISTS idx_manual_invoices_upload_date ON manual_invoices(upload_date);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_transport_entries_updated_at ON transport_entries;
CREATE TRIGGER update_transport_entries_updated_at
  BEFORE UPDATE ON transport_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_manual_invoices_updated_at ON manual_invoices;
CREATE TRIGGER update_manual_invoices_updated_at
  BEFORE UPDATE ON manual_invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE transport_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE manual_invoices ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own transport entries" ON transport_entries;
DROP POLICY IF EXISTS "Users can insert their own transport entries" ON transport_entries;
DROP POLICY IF EXISTS "Users can update their own transport entries" ON transport_entries;
DROP POLICY IF EXISTS "Users can delete their own transport entries" ON transport_entries;
DROP POLICY IF EXISTS "Users can view their own manual invoices" ON manual_invoices;
DROP POLICY IF EXISTS "Users can insert their own manual invoices" ON manual_invoices;
DROP POLICY IF EXISTS "Users can update their own manual invoices" ON manual_invoices;
DROP POLICY IF EXISTS "Users can delete their own manual invoices" ON manual_invoices;

-- Create RLS policies for transport_entries
CREATE POLICY "Users can view their own transport entries"
  ON transport_entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own transport entries"
  ON transport_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own transport entries"
  ON transport_entries FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own transport entries"
  ON transport_entries FOR DELETE
  USING (auth.uid() = user_id);

-- Create RLS policies for manual_invoices
CREATE POLICY "Users can view their own manual invoices"
  ON manual_invoices FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own manual invoices"
  ON manual_invoices FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own manual invoices"
  ON manual_invoices FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own manual invoices"
  ON manual_invoices FOR DELETE
  USING (auth.uid() = user_id);

-- Create a function to get dashboard stats for a user
CREATE OR REPLACE FUNCTION get_dashboard_stats(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
  v_total_entries INTEGER;
  v_total_revenue DECIMAL(10, 2);
  v_pending_payments DECIMAL(10, 2);
  v_payment_rate DECIMAL(5, 2);
  v_paid_count INTEGER;
BEGIN
  -- Get total entries
  SELECT COUNT(*) INTO v_total_entries
  FROM transport_entries
  WHERE user_id = p_user_id;

  -- Get paid entries count
  SELECT COUNT(*) INTO v_paid_count
  FROM transport_entries
  WHERE user_id = p_user_id AND payment_status = 'paid';

  -- Get total revenue (sum of paid entries)
  SELECT COALESCE(SUM(total_rent), 0) INTO v_total_revenue
  FROM transport_entries
  WHERE user_id = p_user_id AND payment_status = 'paid';

  -- Get pending payments (sum of unpaid entries)
  SELECT COALESCE(SUM(total_rent), 0) INTO v_pending_payments
  FROM transport_entries
  WHERE user_id = p_user_id AND payment_status = 'unpaid';

  -- Calculate payment rate
  IF v_total_entries > 0 THEN
    v_payment_rate := (v_paid_count::DECIMAL / v_total_entries::DECIMAL) * 100;
  ELSE
    v_payment_rate := 0;
  END IF;

  -- Return JSON object
  RETURN json_build_object(
    'totalEntries', v_total_entries,
    'totalRevenue', v_total_revenue,
    'pendingPayments', v_pending_payments,
    'paymentRate', v_payment_rate
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION get_dashboard_stats(UUID) TO authenticated;

-- Insert sample data (optional - for testing)
-- You can uncomment this if you want to test with sample data
/*
INSERT INTO transport_entries (
  user_id, date, lr_no, vehicle_number, vehicle_type,
  from_place, to_place, invoice_number, goods_weight,
  rent, holting, collection_point, collection_point_amount,
  total_rent, payment_status
) VALUES (
  auth.uid(),
  NOW(),
  '0001',
  'MH-15-AB-1234',
  'LPT',
  'Mumbai',
  'Pune',
  'INV-001',
  1000,
  5000,
  500,
  'Pune Warehouse',
  1000,
  6500,
  'unpaid'
);
*/
