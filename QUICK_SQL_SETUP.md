# Quick SQL Setup - Copy & Paste This

## Step 1: Go to Supabase SQL Editor

1. Open: https://supabase.com/dashboard/project/gykzpzsrbjxszvrqzozz/sql/new
2. Copy the SQL below
3. Paste into the SQL editor
4. Click **Run**

## Step 2: Copy This Complete SQL

```sql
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
  SELECT COUNT(*) INTO v_total_entries
  FROM transport_entries
  WHERE user_id = p_user_id;

  SELECT COUNT(*) INTO v_paid_count
  FROM transport_entries
  WHERE user_id = p_user_id AND payment_status = 'paid';

  SELECT COALESCE(SUM(total_rent), 0) INTO v_total_revenue
  FROM transport_entries
  WHERE user_id = p_user_id AND payment_status = 'paid';

  SELECT COALESCE(SUM(total_rent), 0) INTO v_pending_payments
  FROM transport_entries
  WHERE user_id = p_user_id AND payment_status = 'unpaid';

  IF v_total_entries > 0 THEN
    v_payment_rate := (v_paid_count::DECIMAL / v_total_entries::DECIMAL) * 100;
  ELSE
    v_payment_rate := 0;
  END IF;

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
```

## Step 3: Enable Email Auth

1. Go to: https://supabase.com/dashboard/project/gykzpzsrbjxszvrqzozz/auth/providers
2. Make sure **Email** is enabled
3. Enable **Confirm email** if you want email verification (optional for testing)

## Step 4: Test Your App

Run your app and try:
- ✅ Sign up with email/password
- ✅ Login with email/password
- ✅ Login with OTP
- ✅ Add a transport entry
- ✅ View dashboard
- ✅ Mark entries as paid
- ✅ Export to CSV/PDF
- ✅ Upload manual invoice

---

## ✨ That's it! Your database is ready.

Your app is fully configured and connected to:
- URL: `https://gykzpzsrbjxszvrqzozz.supabase.co`
- All environment variables are already set in `.env`
- Authentication with email/password and OTP is ready
- Database tables with Row Level Security are created
- All features are implemented and ready to use

## Quick Test Command

```bash
# Start the app
npm start
# or
bun start

# Then scan the QR code with Expo Go app on your phone
# Or press 'w' to open in web browser
```

**Note**: CSV/PDF export currently works best on web. Mobile export will show an info message.

## Need Help?

Check `SUPABASE_SETUP.md` for detailed documentation and troubleshooting.
