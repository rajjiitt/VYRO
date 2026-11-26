# VYRO — Stage 2: Authentication

A responsive VYRO starter with Supabase email/password authentication, email confirmation flow, password reset, persistent sessions, profile creation, dark/light mode and a dashboard preview.

## 1. Open the correct folder

Extract the ZIP. In VS Code choose **File → Open Folder** and open `VYRO-Stage-2-Authentication` (the folder containing `package.json`).

## 2. Install dependencies

Open **Terminal → New Terminal** in VS Code and run:

```bash
npm install
```

## 3. Add your Supabase credentials

1. In the project root, make a copy of `.env.example`.
2. Rename the copy to `.env` (not `.env.txt`).
3. In Supabase, copy your **Project URL** and **Publishable key** (or legacy `anon` key).
4. Paste them into `.env`:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

Never put your `service_role` or secret key in a Vite/browser app. Do not share your `.env` file publicly.

## 4. Run the Stage 2 SQL

Your earlier Stage 1 schema may already have created `profiles`. Now open `supabase/stage-2-auth.sql`, copy all its contents, then in Supabase open **SQL Editor → New query**, paste and click **Run**. This adds the profile creation trigger and the profile access policies needed by Stage 2. It is safe to re-run.

## 5. Check email confirmation

In Supabase open **Authentication → Sign In / Providers → Email** and keep **Confirm email** enabled. In **Authentication → URL Configuration**, set your Site URL to your local development URL while testing:

`http://localhost:5173`

If you later deploy VYRO, add the deployed domain to the allowed Redirect URLs and update the Site URL as appropriate.

## 6. Start VYRO

```bash
npm run dev
```

Open the local URL Vite prints (normally `http://localhost:5173`).

## What works in this stage

- Sign up with name, email and password
- Email confirmation message flow
- Sign in and persistent Supabase session
- Forgot-password email
- Sign out
- Per-user profile row created by a database trigger
- Responsive dark/light interface

The dashboard's sample tasks are still local demo data. Cloud task syncing, password recovery callback screens, and the other VYRO modules are later stages. A green “Connected” label indicates an authenticated session, not task sync.

## Troubleshooting

- **Supabase not configured:** confirm `.env` is in the same folder as `package.json`; restart `npm run dev` after editing it.
- **Email not arriving:** check spam and Supabase Authentication email settings. Hosted Supabase projects may have email delivery limits until custom SMTP is configured.
- **Invalid login credentials:** confirm the email address and password, and verify the email if confirmation is enabled.
- **Profile table error:** run `supabase/stage-2-auth.sql` in the correct Supabase project.
