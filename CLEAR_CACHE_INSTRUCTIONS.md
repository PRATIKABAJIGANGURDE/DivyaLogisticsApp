# Clear Cache and Reload New Database Credentials

Follow these steps to ensure your app connects to the NEW database:

## Step 1: Stop the Development Server
- Press `Ctrl + C` in the terminal to stop the current server

## Step 2: Verify .env File
Create or update your `.env` file in the root directory (same level as package.json):

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-new-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-new-anon-key
```

⚠️ **Important:** 
- Remove any old `.env.local` or `.env.development` files
- Only use `.env` in the root directory
- No quotes around the values

## Step 3: Clear All Caches
Run these commands in order:

### Option A: Using npm
```bash
# Clear Metro bundler cache
npm start -- --clear

# Or manually clear
rm -rf node_modules/.cache
rm -rf .expo
```

### Option B: Complete clean restart
```bash
# Kill any running processes
taskkill /F /IM node.exe

# Clear caches
rmdir /s /q .expo
rmdir /s /q node_modules\.cache

# Restart
npm start -- --clear
```

## Step 4: Clear App Data on Your Device

### For Android Emulator/Device:
1. Settings → Apps → Your App → Storage
2. Clear Cache AND Clear Data
3. Or uninstall and reinstall the app

### For iOS Simulator/Device:
1. Settings → General → iPhone Storage → Your App
2. Delete App
3. Reinstall

## Step 5: Rebuild and Restart
```bash
# Start with cleared cache
npm start -- --clear

# Scan the QR code again or press 'a' for Android, 'i' for iOS
```

## Step 6: Verify Connection
When you log in, you should see in the console:
```
Loading data for user: [your-user-id]
Loaded entries: [number from NEW database]
```

If it still shows old data:
1. ❌ Check the .env file has correct values
2. ❌ Close ALL terminals and restart
3. ❌ On mobile: Completely uninstall and reinstall the app
4. ❌ Restart your computer (sometimes needed)

## Troubleshooting

### Still seeing old data?
The issue is likely:
1. **Metro cache** - Run `npm start -- --clear`
2. **App cache on device** - Uninstall and reinstall
3. **Cached credentials in AsyncStorage** - Clear app data on device
4. **Old session cookies** - Completely uninstall app

### Check if new credentials are loaded:
Add a console log in `lib/supabase.ts` temporarily:
```typescript
console.log('Supabase URL:', process.env.EXPO_PUBLIC_SUPABASE_URL);
console.log('Supabase Key:', process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20) + '...');
```

### If using Expo Go app:
Expo Go can cache environment variables. Try:
1. Log out of Expo Go
2. Clear Expo Go's cache
3. Scan QR code again

### If using development build:
Rebuild the app completely:
```bash
eas build --profile development --platform android
# or
eas build --profile development --platform ios
```

## Quick Test
After restarting, check the Supabase URL in your browser:
- Go to your Supabase dashboard
- Copy the Project URL
- In terminal, type: `echo %EXPO_PUBLIC_SUPABASE_URL%` (Windows) or `echo $EXPO_PUBLIC_SUPABASE_URL` (Mac/Linux)
- They should match!

