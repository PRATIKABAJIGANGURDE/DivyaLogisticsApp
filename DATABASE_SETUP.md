# Database Setup Guide

Your mobile app is now configured to use your existing Supabase database. Follow these steps to complete the connection.

## Step 1: Environment Variables

Create a `.env` file in the root directory of your project with your Supabase credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Where to find these values:**
1. Go to your Supabase project dashboard
2. Click on "Settings" → "API"
3. Copy the "Project URL" and "anon public" key

## Step 2: Run Database Migration

**IMPORTANT:** Before using the app, you need to run the migration script to update your database schema.

1. Open your Supabase dashboard
2. Go to SQL Editor
3. Run the contents of `MIGRATION.sql` file
4. This will add the missing `received_payment_date` column and other required updates

### What the migration does:
- ✅ Adds `received_payment_date` column (or migrates from `payment_date`)
- ✅ Ensures `collection_point` is INTEGER type
- ✅ Adds `updated_at` column with auto-update trigger
- ✅ Sets proper defaults for nullable numeric fields
- ✅ Updates vehicle_type constraint to support all types

## Step 3: Database Schema Alignment

I've updated the app to match your database schema:

### Changes Made:

1. **Field Name Updates:**
   - `payment_date` → `received_payment_date` ✅
   - `collection_point` is now `integer` (not text) ✅
   - Added `updated_at` field support ✅

2. **Data Mapping:**
   - The app automatically converts between:
     - Database format (snake_case): `vehicle_number`, `from_place`, etc.
     - App format (camelCase): `vehicleNumber`, `fromPlace`, etc.

3. **Field Type Handling:**
   - `collection_point`: Database stores as integer, app handles as string
   - `holting`, `total_rent`, `collection_point_amount`: Now supports null → defaults to 0
   - `lr_no`: Supports null values

## Step 4: Database Requirements

Your database schema has been aligned. The app expects:

### `transport_entries` table:
- ✅ All required fields match
- ✅ Payment status constraint (`paid`/`unpaid`) ✅
- ✅ Vehicle type constraint (`LPT`/`Pickup`) 
- ⚠️ **Note**: App also uses `Trailer`, `Container`, `Other` vehicle types - you may want to update the constraint

### `profiles` table:
- ✅ Supports display names for users
- ✅ Linked to `auth.users`

## Step 5: Manual Invoices Table (Already Handled)

The migration script handles the `manual_invoices` table setup. If it doesn't exist yet, create it:

Your database constraint only allows `LPT` and `Pickup`, but the app also supports:
- `Trailer`
- `Container`
- `Other`

**To allow these, run this in your Supabase SQL editor:**

```sql
ALTER TABLE public.transport_entries 
DROP CONSTRAINT transport_entries_vehicle_type_check;

ALTER TABLE public.transport_entries 
ADD CONSTRAINT transport_entries_vehicle_type_check 
CHECK (
  vehicle_type = ANY (
    ARRAY['LPT'::text, 'Pickup'::text, 'Trailer'::text, 'Container'::text, 'Other'::text]
  )
);
```

## Step 6: Testing the Connection

If you want to keep the manual invoice upload feature, create this table:

```sql
CREATE TABLE public.manual_invoices (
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
```

## Step 6: Testing the Connection

1. Start your development server:
   ```bash
   npm start
   # or
   bun dev
   ```

2. Try logging in with a user account from your database

3. Create a test transport entry

4. Verify it appears in your Supabase dashboard

## Troubleshooting

### Issue: "Invalid API key"
- Check your `.env` file has correct values
- Restart the dev server after changing `.env`
- Make sure you're using the "anon" key, not the service role key

### Issue: "Table doesn't exist"
- Verify table names are exactly `transport_entries` and `profiles` (with underscores)
- Check that you're using the correct schema (usually `public`)

### Issue: "Column doesn't exist"
- Run the schema update SQL above
- Make sure `received_payment_date` is used instead of `payment_date`

## Features Enabled

With this setup, your mobile app can:

✅ **Sync with Web Database**: Same data across web and mobile  
✅ **User Authentication**: Login/logout with Supabase Auth  
✅ **Transport Entries**: Create, view, update, delete entries  
✅ **Payment Tracking**: Mark entries as paid/unpaid  
✅ **Invoice Generation**: Create invoices from unpaid entries  
✅ **Real-time Updates**: Changes sync across devices  

## Security Notes

- The app uses Row Level Security (RLS) through `user_id` foreign keys
- Only authenticated users can access their own data
- The anon key is safe to use in mobile apps (it respects RLS policies)

## Next Steps

1. ✅ Run the `MIGRATION.sql` script in Supabase SQL Editor
2. ✅ Create `.env` file with your credentials
3. ✅ Restart the development server (`npm start -- --clear`)
4. ✅ Test login functionality
5. ✅ Create a test entry
6. ✅ Verify data appears in Supabase dashboard

Your app is now ready to use with your existing database! 🎉

