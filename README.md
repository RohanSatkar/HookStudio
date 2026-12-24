# HookStudio for Vercel

The React website runs independently with its own email and password screens. Vercel serves the web files. Supabase provides authentication and PostgreSQL. This edition supersedes the hosting and identity details in the original PRD. The earlier hosted deployment and data remain separate.

## 1. Get a website link on Windows
1. Extract the ZIP fully. Open the folder containing package.json and vercel.json.
2. Install Node.js LTS from https://nodejs.org if you do not have it. Use Node 22 or 24.
3. Open Deploy-Windows.cmd. It runs the Vercel CLI, opens account login and starts a production deployment after you confirm. Your hosting account is separate from visitor accounts. Alternatively open a terminal in this folder and run these two commands.

    npx --yes vercel@latest login
    npx --yes vercel@latest --prod

4. Select your own account. For a first upload choose a new project, select a name such as hookstudio-rohan, accept the current directory ./ and keep the build settings. The project includes vercel.json. Use the production domain shown in the Vercel dashboard. Confirm access in a private window.
5. Without the cloud settings below the public lessons, scripts, storyboard, downloads and #Demo work locally in a visitor's browser. Real accounts, backups, workshop publishing and live administration need the next section.

## 2. Turn on email registration and the admin panel
1. Create a new project at https://supabase.com/dashboard. Choose a database password and save it privately. Never put it in this website.
2. Open SQL Editor, choose New query, paste the entire contents of supabase/setup.sql and run it. This creates private data tables and the access-controlled database function. Use a fresh project.
3. In Authentication enable Email and password sign-up and keep Confirm email enabled. In URL Configuration set Site URL to your production HTTPS address and allow the exact same address ending in /. For public confirmation emails configure your own SMTP service. The default service restricts recipients. See https://supabase.com/docs/guides/auth/auth-smtp.
4. Copy the Project URL and publishable key from your Supabase project's Connect or API settings. In Vercel, open the project, Settings, Environment Variables. Add these to Production.

    SUPABASE_URL = https://your-project-ref.supabase.co
    SUPABASE_PUBLISHABLE_KEY = your key beginning sb_publishable_

   These two settings are visible to browsers. Never enter a secret or service-role key. If you later connect a custom domain, set SITE_URL to the full HTTPS address and update the allowed URLs in Supabase.
5. In Vercel open Deployments and redeploy the current production build after saving variables. The values are used during the build.
6. Under Account choose Sign up, verify the email, then Sign in. For an initial owner test without SMTP, the project owner can create their own confirmed account in Supabase Authentication > Users > Add user. Use a unique password.
7. In Supabase Authentication > Users find your own confirmed user ID. In supabase/owner.sql replace YOUR-USER-UUID with that ID. Run the resulting query in SQL Editor. Confirm your ID appears. Never assign an unknown ID. Sign out and sign back in. Open the production address with /#Admin appended.
8. Test a second account. It must not see live admin controls. Save a sample backup, restore it and publish a test workshop as owner. Delete test content after review. Share /#Demo for the sample management panel.

## 3. Handoff
- Share the new production domain. Existing browser storage, previous backups, login identities, workshop records and search listings do not migrate automatically. Export important work before switching. Keep the original site online until you verify the replacement.
- Visit /sitemap.xml to check the production URL. Verify the new address separately in Google Search Console.
- For development run npm ci, npm test, npm run build and npx serve dist. Use npm run build after changing settings. Tests exercise logic and PostgreSQL with simulated identities. Live auth and email delivery need the production checks above.
- src/Workspace.jsx contains sign-in, admin and data operations. src/main.jsx contains learning and creation tools. supabase/setup.sql enforces permissions in PostgreSQL. No owner credentials ship in the project.
