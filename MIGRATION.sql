-- Migration script to update transport_entries table schema
-- Run this in your Supabase SQL Editor

-- Step 1: Check if received_payment_date column exists, if not add it
ALTER TABLE public.transport_entries
ADD COLUMN IF NOT EXISTS received_payment_date DATE NULL;

-- Step 2: If you have old payment_date column, migrate data and drop it
-- (Only run this if payment_date exists in your table)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='transport_entries' 
        AND column_name='payment_date'
    ) THEN
        -- Migrate data from payment_date to received_payment_date
        UPDATE public.transport_entries
        SET received_payment_date = payment_date
        WHERE payment_date IS NOT NULL;
        
        -- Drop the old column
        ALTER TABLE public.transport_entries DROP COLUMN payment_date;
    END IF;
END $$;

-- Step 3: Ensure collection_point is INTEGER type
ALTER TABLE public.transport_entries
ALTER COLUMN collection_point TYPE INTEGER USING CASE 
    WHEN collection_point IS NULL THEN 0
    WHEN collection_point::text ~ '^[0-9]+$' THEN collection_point::text::INTEGER
    ELSE 0
END;

-- Step 4: Ensure nullable fields have proper defaults
ALTER TABLE public.transport_entries
ALTER COLUMN holting SET DEFAULT 0,
ALTER COLUMN collection_point SET DEFAULT 0,
ALTER COLUMN collection_point_amount SET DEFAULT 0,
ALTER COLUMN total_rent SET DEFAULT 0;

-- Step 5: Add updated_at column if it doesn't exist
ALTER TABLE public.transport_entries
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Step 6: Create trigger to update updated_at
CREATE OR REPLACE FUNCTION update_transport_entries_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_transport_entries_updated_at ON public.transport_entries;

CREATE TRIGGER update_transport_entries_updated_at
BEFORE UPDATE ON public.transport_entries
FOR EACH ROW
EXECUTE FUNCTION update_transport_entries_updated_at();

-- Step 7: (Optional) Update vehicle_type constraint to support all types
ALTER TABLE public.transport_entries 
DROP CONSTRAINT IF EXISTS transport_entries_vehicle_type_check;

ALTER TABLE public.transport_entries 
ADD CONSTRAINT transport_entries_vehicle_type_check 
CHECK (
  vehicle_type = ANY (
    ARRAY['LPT'::text, 'Pickup'::text, 'Trailer'::text, 'Container'::text, 'Other'::text]
  )
);

-- Step 8: Fix manual_invoices table
-- Create manual_invoices table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.manual_invoices (
  id UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  file_uri TEXT NOT NULL,
  upload_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  CONSTRAINT manual_invoices_pkey PRIMARY KEY (id),
  CONSTRAINT manual_invoices_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Add upload_date column if it doesn't exist (for existing tables)
DO $$ BEGIN
    ALTER TABLE public.manual_invoices ADD COLUMN upload_date DATE NOT NULL DEFAULT CURRENT_DATE;
EXCEPTION
    WHEN duplicate_column THEN RAISE NOTICE 'column upload_date already exists in manual_invoices.';
END $$;

-- Update existing records to have upload_date = created_at if upload_date is NULL
UPDATE public.manual_invoices 
SET upload_date = created_at::DATE 
WHERE upload_date IS NULL;

-- Verify the changes
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'transport_entries'
ORDER BY ordinal_position;

-- Verify manual_invoices table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'manual_invoices'
ORDER BY ordinal_position;

