# OkgamlangJai - Fitness Tracker
Mobile-friendly static web prototype. Select and arrange exercises, configure sets and equipment weight, run circuits with rest timers, and export/import history. Catalog contains eight sample exercises.

## Data and accounts
- Guest: browser local storage only; never automatically uploaded.
- Cloud Account: authenticated Supabase account, profiles and workout history sync across devices. Existing Guest data may be imported explicitly into a new Cloud account.
- Supabase Row Level Security restricts each account to its own snapshot. The repository contains source and a public publishable key, not user records or privileged credentials.
- Users can sign in with Google OAuth without joining the Supabase team, or continue as a local-only Guest. Google OAuth requests only the default basic authentication scopes: OpenID, email, and profile. No Gmail, Drive, or other Google service access. Email/password verification and recovery remain limited to team email addresses until custom SMTP is configured.
- Keep the tab open for unsynced changes; export a JSON backup before resolving a conflict or closing the tab. Current prototype caps an account snapshot at 4 MiB.

Google G asset: [Google Identity branding guidelines](https://developers.google.com/identity/branding-guidelines).
