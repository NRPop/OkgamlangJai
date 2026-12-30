# OkgamlangJai - Fitness Tracker
Mobile-friendly static web prototype. Select and arrange exercises, configure sets and equipment weight, run circuits with rest timers, and export/import history. Catalog contains eight sample exercises.

## Data and accounts
- Guest: browser local storage only; never automatically uploaded.
- Cloud Account: authenticated Supabase account, profiles and workout history sync across devices. Existing Guest data may be imported explicitly into a new Cloud account.
- Supabase Row Level Security restricts each account to its own snapshot. The repository contains source and a public publishable key, not user records or privileged credentials.
- Users can sign in with Google OAuth without joining the Supabase team, or continue as a local-only Guest. Google OAuth requests only the default basic authentication scopes: OpenID, email, and profile. No Gmail, Drive, or other Google service access. Email/password verification and recovery remain limited to team email addresses until custom SMTP is configured.
- Keep the tab open for unsynced changes; export a JSON backup before resolving a conflict or closing the tab. Current prototype caps an account snapshot at 4 MiB.

Google G asset: [Google Identity branding guidelines](https://developers.google.com/identity/branding-guidelines).

## v0.8: profile-based exercise recommendations
Each profile can save up to 50 equipment items (type, label, optional total working load in kg), a self-reported training level, muscle priorities, and weak areas with an independent opt-in to prioritize them. An available equipment type is ranked ahead of bodyweight when the exercise is within the selected experience level; bodyweight remains available and harder-than-selected or missing-equipment movements receive clear labels rather than being removed. Primary-muscle matches outrank secondary ones inside each tier. An exercise's difficulty is a **product estimate** based on base variation, stability, technique, and load; it is not a medical assessment or rigid qualification. Beginner does not mean universally safe; higher-level exercisers can still benefit from basics.

New plan rows default to the first matching owned equipment item (use “ใช้ก่อน” to change the preference), with the stored working load; choose a different item or manually edit the kg. Bodyweight base variants never silently receive weights; a manually edited plan stays unchanged after reordering or reconfirming. Equipment labels/loads are profile-specific and stored in the existing account snapshot or Guest browser storage. No database migration or new permissions. Existing v1 data, profiles, and workout history are preserved.

References: [ACSM 2026 resistance training guidelines](https://acsm.org/resistance-training-guidelines-update-2026/), [CDC adult activity](https://www.cdc.gov/physical-activity-basics/adding-adults/what-counts.html), [ACE exercise library](https://www.acefitness.org/resources/everyone/exercise-library/), [ACE beginner resistance workout](https://www.acefitness.org/resources/everyone/blog/3714/beginner-strength-training-workout/), [ACE single-arm row](https://www.acefitness.org/resources/everyone/exercise-library/126/single-arm-row/), [ACE Romanian deadlift](https://www.acefitness.org/resources/everyone/exercise-library/317/romanian-deadlift/). Each sample exercise includes a link and a short original explanation. Custom exercises may specify equipment and difficulty; older custom entries remain unclassified.
