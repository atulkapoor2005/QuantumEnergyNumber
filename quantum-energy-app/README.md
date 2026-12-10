# Quantum Healing Hub — Personal Energy Blueprint 2026

A Next.js 15 application scaffold for Vercel, with Supabase persistence, a handbook-derived energy-number calculation engine, PDF report generation, Resend email delivery, and an administrator lead dashboard.

## Included
- Responsive lead-capture web application (`/`).
- Birthday-table lookup for 1921–2030, gender-specific values and number-5 profile mapping.
- Four personal directions and archetype summaries for the nine profile numbers.
- 2026 Success/Flying Star interpretation, colour, keyword and focus prompts.
- PDF report attachment emailed to the user.
- Supabase `leads` and `energy_reports` tables, plus private report storage bucket.
- Admin dashboard (`/admin`) with latest 500 registrations and CSV export.

## 1. Create Supabase project
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Copy the Project URL, anon key and service-role key from Project Settings → API.
4. Keep the service-role key server-side only. Never add it to a `NEXT_PUBLIC_` variable.

## 2. Configure email
1. Create a Resend account and verify a sending domain.
2. Create an API key.
3. Use a sender address on that verified domain for `REPORT_FROM_EMAIL`.

## 3. Local setup
```bash
cp .env.example .env.local
npm install
npm run dev
```
Set all values in `.env.local`, including a long random `ADMIN_DASHBOARD_KEY` and `NEXT_PUBLIC_APP_URL`.

## 4. Deploy to Vercel
1. Push this folder to a private GitHub repository.
2. Import the repository in Vercel.
3. Add every variable from `.env.example` plus `ADMIN_DASHBOARD_KEY` in Vercel Project Settings → Environment Variables.
4. Deploy. Set `NEXT_PUBLIC_APP_URL` to the production URL and redeploy if changed.
5. Test a lead submission with a controlled email address; verify the row in Supabase, private PDF object in Storage, and delivered email.

## 5. Admin dashboard
Open `/admin`, enter the `ADMIN_DASHBOARD_KEY`, and load leads. The API checks the key server-side and returns only the latest 500 lead rows. Do not share this key. For a larger production team, replace this simple shared-key gate with Supabase Auth, role-based access and audit logging before inviting multiple administrators.

## Privacy and production checklist
- Publish a privacy notice and data-retention policy before collecting real personal information.
- Confirm lawful basis/consent wording and implement withdrawal/deletion requests.
- Restrict the Supabase service-role key to server-only deployment secrets.
- Configure rate limiting, bot protection, input validation, monitoring and backups.
- Use a dedicated verified email domain and monitor bounce/complaint events.
- Review the source handbook's commercial reproduction/licensing terms.
- Validate the flagged date-table anomalies in `SOURCE_NOTES.md` before public launch.

## Source and interpretive disclaimer
The number/date mapping and profile directions are implemented from the supplied 2026 handbook. A few apparent source typos in the birthday table have been normalized and documented in `SOURCE_NOTES.md`. The report is educational/traditional Feng Shui content, not medical, financial or professional advice. It is not affiliated with or endorsed by Marie Diamond or Mindvalley.
