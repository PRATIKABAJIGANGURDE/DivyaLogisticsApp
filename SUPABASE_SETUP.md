# Supabase Setup Guide for Divya Logistics

This guide explains how to set up Supabase for the Divya Logistics transport management app.

## Prerequisites

- Supabase account (already set up)
- Supabase project URL: `https://gykzpzsrbjxszvrqzozz.supabase.co`
- Supabase anon key: Already configured in `.env`

## Step 1: Run SQL Schema

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project: `gykzpzsrbjxszvrqzozz`
3. Navigate to **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy the entire contents of `supabase-schema.sql` file
6. Paste it into the SQL editor
7. Click **Run** to execute the schema

This will create:
- ✅ `transport_entries` table for storing all transport records
- ✅ `manual_invoices` table for uploaded invoice PDFs
- ✅ Indexes for optimized queries
- ✅ Row Level Security (RLS) policies to ensure users only see their own data
- ✅ Triggers for automatic timestamp updates
- ✅ Dashboard stats function for quick analytics

## Step 2: Configure Authentication

### Enable Email/Password Authentication

1. In Supabase Dashboard, go to **Authentication** > **Providers**
2. Find **Email** provider
3. Make sure it's **Enabled**
4. Configure email templates (optional):
   - Go to **Authentication** > **Email Templates**
   - Customize confirmation and OTP email templates if needed

### Enable Email OTP (Magic Link)

1. In **Authentication** > **Providers**
2. Scroll down to **Email** settings
3. Ensure **Enable email confirmations** is toggled ON
4. Save changes

### Configure Email Settings (Optional but Recommended)

For production use, configure SMTP settings:
1. Go to **Project Settings** > **Authentication**
2. Scroll to **SMTP Settings**
3. Configure your email provider (Gmail, SendGrid, AWS SES, etc.)
4. Test the connection

**Note:** If you don't configure SMTP, Supabase will use their built-in email service (limited to 3 emails per hour for free tier).

## Step 3: Verify Environment Variables

Your `.env` file should already contain:

```env
EXPO_PUBLIC_SUPABASE_URL=https://gykzpzsrbjxszvrqzozz.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd5a3pwenNyYmp4c3p2cnF6b3p6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1Njg0ODcsImV4cCI6MjA3NzE0NDQ4N30.dyOTvLcwOwQTj_IcwVOGWG3RVoOvZgf3z04446xDy-U
```

✅ Already configured - no changes needed!

## Step 4: Test the Setup

### Test Authentication

1. Start the app: `npm start` or `bun start`
2. Go to the **Login** screen
3. Try creating a new account with email/password
4. Try logging in with the created account
5. Try the **Login with OTP** option

### Test Database Operations

1. After logging in, go to **Add Entry**
2. Fill in the transport details
3. Save the entry
4. Check **Dashboard** - you should see the new entry in Recent Entries
5. Go to **All Entries** - the entry should appear there
6. Try marking it as paid
7. Try exporting to CSV/PDF
8. Try deleting an entry

### Test Manual Invoices

1. Go to **Manual Invoices**
2. Upload a PDF file
3. Try renaming the invoice
4. Try deleting an invoice

## Database Schema Overview

### `transport_entries` Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key (auto-generated) |
| user_id | UUID | Foreign key to auth.users |
| date | TIMESTAMP | Transport date |
| lr_no | VARCHAR(4) | LR Number (max 4 characters) |
| vehicle_number | VARCHAR(50) | Vehicle registration number |
| vehicle_type | VARCHAR(50) | Type of vehicle (LPT, Pickup, etc.) |
| from_place | VARCHAR(255) | Source location |
| to_place | VARCHAR(255) | Destination location |
| invoice_number | VARCHAR(255) | Invoice reference number |
| goods_weight | DECIMAL | Weight in kg |
| rent | DECIMAL | Base rent amount |
| holting | DECIMAL | Holting charges (default 0) |
| collection_point | VARCHAR(255) | Collection point name |
| collection_point_amount | DECIMAL | Collection point charges |
| total_rent | DECIMAL | Total calculated rent |
| payment_status | VARCHAR(20) | 'paid' or 'unpaid' |
| payment_date | TIMESTAMP | Date when marked as paid |
| created_at | TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | Last update time |

### `manual_invoices` Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key (auto-generated) |
| user_id | UUID | Foreign key to auth.users |
| name | VARCHAR(255) | Invoice file name |
| file_uri | TEXT | File location/URI |
| upload_date | TIMESTAMP | Upload timestamp |
| created_at | TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | Last update time |

## Security Features

### Row Level Security (RLS)

All tables have RLS enabled with policies that ensure:
- ✅ Users can only view their own data
- ✅ Users can only insert/update/delete their own records
- ✅ No user can access another user's data
- ✅ All operations require authentication

### Authentication Methods

The app supports three authentication methods:

1. **Email + Password**: Traditional authentication
   - Min 6 characters password
   - Email validation

2. **Email OTP**: Passwordless authentication
   - 6-digit code sent to email
   - Code expires after 60 seconds (configurable in Supabase)

3. **Sign Up**: New user registration
   - May require email confirmation (configurable)

## API Endpoints Used by the App

All database operations go through Supabase client:

### Entries
- `GET /transport_entries` - Fetch all user entries
- `POST /transport_entries` - Create new entry
- `PATCH /transport_entries` - Update entry (bulk mark as paid)
- `DELETE /transport_entries` - Delete entries

### Invoices
- `GET /manual_invoices` - Fetch all user invoices
- `POST /manual_invoices` - Upload new invoice
- `PATCH /manual_invoices` - Update invoice name
- `DELETE /manual_invoices` - Delete invoice

### Auth
- `POST /auth/signup` - Create account
- `POST /auth/signin` - Login with password
- `POST /auth/otp` - Send OTP
- `POST /auth/verify` - Verify OTP
- `POST /auth/signout` - Logout

## Troubleshooting

### Issue: Email confirmation required but emails not received
**Solution**: 
- Check spam folder
- Verify SMTP settings in Supabase
- For testing, disable email confirmations in Auth settings

### Issue: "Row Level Security policy violation"
**Solution**: 
- Make sure you're logged in
- Verify RLS policies are correctly set up
- Check that user_id matches authenticated user

### Issue: Can't insert data
**Solution**:
- Verify all required fields are provided
- Check field constraints (e.g., lr_no max 4 chars)
- Ensure payment_status is either 'paid' or 'unpaid'

### Issue: Slow queries
**Solution**:
- Indexes are already created in the schema
- For large datasets, consider adding composite indexes
- Use Supabase Dashboard > Database > Performance Insights

## Production Checklist

Before deploying to production:

- [ ] Configure custom SMTP for reliable email delivery
- [ ] Set up email templates with your branding
- [ ] Enable email confirmations for new signups
- [ ] Configure password reset flow
- [ ] Set up database backups in Supabase Dashboard
- [ ] Review and test all RLS policies
- [ ] Add monitoring/logging (Supabase has built-in logs)
- [ ] Consider implementing rate limiting
- [ ] Set up proper error handling and user notifications
- [ ] Test on both web and mobile platforms

## Additional Features to Consider

1. **Storage**: Use Supabase Storage for invoice file uploads instead of just URIs
2. **Realtime**: Enable realtime subscriptions to sync data across devices
3. **Edge Functions**: Add serverless functions for complex business logic
4. **Webhooks**: Set up webhooks for external integrations
5. **Analytics**: Use Supabase Analytics for usage tracking

## Support

- Supabase Docs: https://supabase.com/docs
- Supabase Discord: https://discord.supabase.com
- Project Dashboard: https://supabase.com/dashboard/project/gykzpzsrbjxszvrqzozz

---

**Setup completed!** 🎉 Your Divya Logistics app is now ready to use with Supabase backend.
