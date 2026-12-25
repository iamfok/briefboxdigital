# Briefbox Digital website (Next.js)

Ekta repo te 3 ta jinis:

| Kothay | Ki |
|---|---|
| `briefboxdigital.com` | Public website (home, services, pricing, blog, pages, contact). Ager site er moto hubohu, ekhon dynamic. |
| `/admin` | Admin panel: website er shob edit, media, inbox, history, users, ar Automations (products, clients, payments). Nijer email + password login, GitHub lagbe na. |
| `/portal` | Client portal: sign up, Company info, My automations (protiti automation er Settings, Dashboard, Subscription). |

Database chara-o site chole (built-in content dekhay). Database connect korle admin theke edit kora jay.

---

## 1. Deploy (Cloudflare, domain already Cloudflare e ache)

1. Ei folder er shob kichu GitHub repo te upload koro (purono `build.js`, `vercel.json`, `admin/`, `dist/` muche dao).
2. Cloudflare dashboard → **Workers & Pages → Create → Import a repository** → repo select koro.
3. Settings:
   - Project name: `briefboxdigital` (wrangler.jsonc er `name` er sathe mil thakte hobe)
   - Build command: `npx opennextjs-cloudflare build`
   - Deploy command: `npx opennextjs-cloudflare deploy`
4. **Deploy**. 2-4 minute por `briefboxdigital.<tomar-account>.workers.dev` e site chalu.
5. Worker → **Settings → Domains & Routes → Add → Custom domain** → `briefboxdigital.com` (ar chaile `www.briefboxdigital.com`).
   Domain e jodi age Vercel er DNS record (A/CNAME) thake, Cloudflare DNS theke oita delete korte hobe, na hole add hobe na.

Ekhon theke GitHub e jei change push korba, Cloudflare nije abar deploy korbe.

> Cloudflare Workers **free plan** e ekta request e 10ms CPU limit ar 3 MB size limit ache. Next.js site e majhe majhe "Error 1102" dite pare. Business site er jonno **Workers Paid ($5/month)** nite bolbo. Size limit e deploy fail korle-o oitai solution.

### Vercel e rakhte chaile
Vercel → Add New Project → repo import → Deploy. Kono setting lagbe na. Database er jonno nicher "Vercel theke" part dekho.

---

## 2. Database (pore, ekbar)

1. Cloudflare → **Storage & Databases → D1 → Create** → naam `briefbox` → Create. **Database ID** copy koro.
2. GitHub e `wrangler.jsonc` kholo. Shesher 3 ta database line er shuru theke `//` muche dao, `PASTE-DATABASE-ID-HERE` er jaygay ID boshao. Commit.
3. Deploy shesh hole `briefboxdigital.com/admin` kholo → **owner account banao** (naam, email, password).
   Database connect korar sathe sathei eta koro: owner na thaka porjonto je keu ei page khulle account banate parbe.
   Chaile Worker → Settings → Variables e `ADMIN_SETUP_CODE` boshao, tahole setup e oi code lagbe.

Table gulo nije toiri hoy, kono SQL chalate hobe na.

**Vercel theke:** D1 create koro, tarpor Vercel → Settings → Environment Variables:
`CF_ACCOUNT_ID`, `CF_D1_DATABASE_ID`, `CF_API_TOKEN` (Cloudflare API token, permission: D1 Edit). Redeploy.

---

## 3. Admin panel e ki ki ache

- **Dashboard**: SEO health (title/description length), launch checklist, recent changes.
- **Inbox**: contact page er message ar booking request. Formspree endpoint thakle email-o ashe.
- **Homepage, Header & Footer, SEO & Branding, Page Texts**: ager admin er moto.
- **Services, Pricing, Pages, Blog, FAQs**: list, search, new, duplicate, delete, reorder.
- **Media Library**: image upload (max 1.5 MB), `/media/...` address, Cover field theke choose.
- **Tracking & Booking**: GTM, GA4, Google Ads, Meta Pixel, custom script (cookie consent er por load hoy), Google Calendar link, Formspree.
- **History**: protiti save er version (section e last 40 ta), ek click e restore.
- **Users & Access**: admin add/disable/delete, role, password reset, nijer password change.
  - Super Admin: shob kichu
  - Editor: content, media, inbox
  - Viewer: shudhu dekhte pare
- **Automations** (shudhu Super Admin): Overview, Clients, Payments, Products, Billing settings, n8n connection.

Save & publish korle live site e kichu second er moddhe change dekha jay.

## 4. Automations (products)
Protiti automation ekta **product**. Client portal e product choose kore, tar form puron kore, plan kine. Tumi approve korle n8n e workflow toiri hoy.

**Notun automation jog kora (code chara):**
1. n8n e workflow ta ekbar banao, naam e `(template)` rakho, ar off rakho.
2. Ekta **Code node** banao, naam dao `Client Settings`. Bhitore `const S = {};` likho. Workflow er baki node gula client er value `S` theke porbe (`S.li_token`, `S.client_id`, `S.company_name`, `S.tables.posts`).
3. Admin → Automations → **Products → Add product**.
   - **Details:** naam, icon, template workflow ID. Product e 2-3 ta workflow thakle shob ID space diye dao. Tarpor **Check template** chapo.
   - **Client form:** client ki ki dibe (text, secret/token, dropdown, on/off, list).
   - **Data and dashboard:** kon data table banabe ar dashboard e ki dekhabe.
   - **Plans:** dam, meyad, mashik limit.
   - "Shown to clients" on koro.
4. Approve korle template copy hoy client er value shoho, protiti Webhook node notun address pay, ar data table toiri hoy.

**Lead Engine** age thekei product hishebe ache. Tar form ar dashboard alada, bodlano hoyni.

**n8n connection:** n8n URL `https://n8n.velsario.com` ar API key dao, tarpor **Save and test**. Same page e daily expiry check er URL ar `X-Cron-Key` ache: n8n e Schedule Trigger (protidin) → HTTP Request (GET, header `X-Cron-Key`).

**Purono workflow jog kora:** client er page e automation khulo → "Link existing workflow" → workflow select → Link. Tarpor Subscription tab e "Paid until" date dao.

## 5. Email (order confirmation, invoice, receipt)

Client plan choose korle tar kache **order confirmation + invoice** email jay, payment details pathale "we are checking", tumi Mark paid korle **receipt**, approve korle "automation approved", sign up korle welcome. Tumi copy pao: new order, payment to check, sign-up.

Admin → Automations → **Billing settings** → niche **Emails to clients**:

**Resend (recommended, free 3,000/month):**
1. resend.com e account → **Domains → Add domain** → `briefboxdigital.com` → je DNS record dey, Cloudflare DNS e add koro → Verify.
2. **API Keys → Create** → key copy.
3. Admin e: Send emails with = Resend, From = `Briefbox Digital <billing@briefboxdigital.com>`, Reply-to = `hello@briefboxdigital.com`, Your email for copies = tomar email, API key paste → **Save** → **Send test email**.

**Ba nijer n8n diye:** n8n e Webhook (POST) → Gmail/SMTP node (To = `{{$json.body.to}}`, Subject = `{{$json.body.subject}}`, HTML = `{{$json.body.html}}`). Webhook er Production URL admin e boshao.

Niche "Recent emails" e protiti email sent/failed dekha jay. Email fail korleo order/payment thik moto save hoy.

Client portal e **Invoices** page ache: protiti invoice/receipt khule **Print or save PDF** kora jay.

## 5b. AI HR Automation (built-in, n8n lage na)

Eta ekta **product** (Admin → Products e "AI HR Automation" naam e auto toiri hoy). Approve korle n8n workflow banay na, shob kaj website er bhitorei hoy.

**Setup (ekbar):**
1. Admin → Products → **AI HR Automation** → **Plans** add koro (dam, meyad, ar *limit = koto jon employee*). "Shown to clients" on koro.
2. Admin → Connection → **AI (Gemini)**: Google AI Studio theke API key → paste → **Save and test**. Key na dileo chole, tokhon CV keyword diye score hoy.
3. Email (section 5) set thakte hobe, karon candidate ar employee der email jay.
4. Daily cron (section 4 er expiry URL) HR o chalay: interview reminder, birthday/anniversary, notice shesh hole exit, payday er 3 din age payroll draft, HR digest. Shudhu HR chalate: `/api/cron/hr` (same `X-Cron-Key`).

**Client er flow:** portal → Add an automation → AI HR Automation → plan → payment → tumi approve → **HR dashboard** tab khule jay.
- **Settings:** company, departments, workweek, holidays, leave types, salary components, tax, late rule, payday, onboarding/offboarding checklist.
- **Recruitment:** job post → careers page e apply → AI CV score → shortlist → interview (email + reminder) → offer letter (candidate link e accept) → hire = employee.
- **Employees:** profile, documents, notes, probation confirm, invite to employee portal, exit (notice → final settlement, experience letter).
- **Attendance:** shudhu exception mark koro (absent/late/half); baki shob present. Leave, holiday, weekend nije boshe.
- **Leave:** employee apply → manager/HR approve → balance auto.
- **Payroll:** month select → attendance theke salary auto → bonus/deduction → Approve = payslip email + bank sheet CSV.
- **Policies & notices, Reports** (CSV export).

**Links:**
- Employee portal: `/team` (invite email theke password set kore login).
- Careers page: `/careers#/<client_id>` (client er company code).

**n8n e pathate chaile:** client er Settings e webhook URL dile protiti event (applicant, employee, leave, payroll, notice, attendance) shekhane POST hoy.


### HR v2: employee app, candidate sourcing, appointment letter

**Employee app** (`/team`, phone-first, installable):
- HR Settings → **Attendance app** → "Employees check in on the app". Add the office/branch location ("Use my current location" while standing in the office) and, if you want, the office Wi-Fi IP.
- **Check in at office** only works inside the office radius (and on the office IP, if that check is on). **Field visit / Branch visit** work from anywhere, but need a note and the location is saved.
- Check-out is always allowed; if it happens outside the office, HR sees it in red.
- Late is marked automatically (office start + late minutes). A work day with no check-in counts as absent from the day the app was switched on.
- Leave: full day or half day, balance shown on screen.
- Profile: details, documents, appointment letter, bank, password.

**Putting it on Play Store / App Store** (one app for every client company):
1. Go to pwabuilder.com and enter `https://briefboxdigital.com/team`, then Package.
2. **Android:** in the options turn **Location delegation** on and set package name `com.briefboxdigital.team`. Download the package. Upload the `.aab` to Play Console (developer account $25, one time). Copy the SHA-256 shown in Play Console → App integrity and paste it in Admin → Connection → "Employee app on Play Store".
3. **iPhone:** download the iOS package from PWABuilder. You need a Mac with Xcode and an Apple Developer account ($99/year). Add a location permission line (NSLocationWhenInUseUsageDescription) in Info.plist, then upload. Apple sometimes rejects plain website apps, so test it on TestFlight first.
4. Until the apps are live, employees can open `/team` in Chrome/Safari → "Add to Home screen". It works the same way.

**Recruitment** (on the job page, 4 tabs):
- **Post the job:** AI writes LinkedIn, Facebook and Bdjobs posts. Facebook can post straight to the page (page ID + token in HR Settings → Job posting). LinkedIn uses a share button. Bdjobs has no API, so you copy/paste the text. Webhook event `job.published` goes to n8n.
- **Find candidates:** searches public LinkedIn profiles ("Open to work" first) and Facebook posts with a Serper.dev key (Admin → Connection). AI ranks them. Each person has a ready "Copy message" and a status (Contacted, Replied, CV received). There are 4 searches per job per day; "Search again every morning" runs it automatically.
- **Import CVs:** upload many CVs (PDF/Word/photo) from Bdjobs, Facebook, email and so on. AI reads the name, email and phone, gives a score and shortlists. Every candidate gets an email: shortlisted, or received (an automatic "not selected" is optional).
- **Hire:** after the interview HR clicks Hire → designation, department, joining date, salary, manager. The employee profile is created and the **appointment letter** is emailed with an app setup link. Template: Settings → Letters.


### HR v3: teams, company app link + branding, test mode, demo data

**Teams:** HR → **Teams**. Every department is a team. Choose a team lead. The lead sees "My team" in the app (who is in today) and approves the team's leave (leave requests go to the lead too). Each team card shows today's present/late/absent/on leave, this month's attendance %, waiting leave, open jobs and net pay. "Team report" shows the reports page for that team only (with CSV download). Attendance, Leave and Reports have a team filter at the top.

**Each client company has its own app link:** `briefboxdigital.com/team/<company code>` (for example `/team/retro`).
- Login works only for that company's employees. A session from one company cannot open another company's link.
- Every company's data is kept separate by company inside the database (every query is limited to the company).
- Invite, leave, payslip and appointment emails all use this link. Old `/team` links redirect to the company link automatically.

**Branding:** HR Settings → **Branding**: app name, colour and logo (square PNG, under 200 KB).
- The employee app, login page, phone home-screen icon/name, careers page and emails all show only the company's brand. Briefbox is not mentioned anywhere.
- Later, to use your own domain (e.g. `hr.retro.com`): add that domain to the Worker in Cloudflare and point it at `/team/retro`.

**Test mode (emails not sent):** Admin → Automations → Billing settings → Emails → Mode = **Test mode**. It is on by default after this update.
- No email goes out. Every email waits in the **Outbox** (admin sees all of them, HR sees its own in Settings → Outbox).
- Open an email and click its buttons (Set password, Accept offer…) to test everything by hand.
- Set Mode = Live when you go live.

**Testing without email:**
- Employee profile → **Set app password**: HR sets the password and gives it to the employee directly.
- HR Settings → **Try it with demo data** → "Add demo data". This adds 8 demo employees in 4 teams (with leads), this month's attendance, today's check-ins, leave requests and a job with applicants. Every demo employee's password is `demo1234`. "Remove demo data" deletes it all in one click (real data is not touched).


### HR v4: leave rules, teams, payroll report, recruitment on autopilot

**Leave**
- The yearly leave (e.g. Annual 14) is fully available from the first day, and is deducted as leave is taken. To prorate in the joining year, tick Settings → Leave types → "In the joining year…".
- **Alternate leave:** 1 day earned for every weekend or holiday worked (half a day for a half day).
- **Roster leave:** earned when an employee came on time on N work days in a row (default 10) in the previous month. It counts only after probation, and only from the month the company started recording attendance. Turn the rule on in Settings; choose which teams get it on the Teams page.

**Teams:** up to 3 leads per team.

**Employee profile:** photo, blood group, NID and LinkedIn. The employee can fill these in from the app **once**; after that only HR can change them (HR can use "Allow one more edit").

**Payroll**
- "Approve payroll" only saves the payroll; no email goes to employees.
- "Send report" emails the whole payroll (team totals plus everyone) only to the people in Settings → Payroll → "Payroll report goes to".
- Employees press "Ask for payslip" in the app; HR is notified and sends that one payslip with "Send payslip".

**Recruitment on autopilot** (Settings → Recruitment on autopilot)
1. HR posts the job and JD.
2. CVs come in by email (n8n HR 3 watches Gmail), a Google Drive folder (HR 3), or are dropped in Recruitment → "Drop CVs for any position". Each CV goes to the best-matching open position automatically, then is screened and scored.
3. Shortlisted candidates automatically get the first free interview slot (days/times from Settings) and an email invite.
4. At 7 PM on the interview day HR gets an email with three buttons per candidate: **Next round** (next slot booked and emailed), **Selected: hire** (designation, joining date and salary → the employee is created and gets the appointment letter, the app link and a link to upload the joining documents), **Not selected** (polite email).
5. On hire, the **new joiner checklist** (laptop, ID card…) goes to HR and the Accounts email, and is added as tasks.
6. The new joiner uploads the signed joining letter, NID, photo and certificates from the link → they land in the employee profile.
7. LinkedIn: n8n HR 4 uses Apify (`harvestapi~linkedin-profile-search`) to find matching people (open to work first) every morning → Job → Find candidates.

**Automation key:** HR Settings → Automation key gives the Address and Key (header `X-HR-Key`) the n8n workflows use: `GET …/jobs`, `POST …/cv`, `POST …/prospects`.
**Evening cron:** `/api/cron/hr-evening` (HR 1 Daily Runner calls it at 7 PM).

## 6. SEO, alt text, speed

- **Alt text:** Media Library te protiti image er niche "Alt text" likho (Enter/bahire click korle save). Cover field er pashe **Cover alt** field ache; khali thakle Media Library er alt, tarpor page heading use hoy. Blog body te image dite **Copy HTML** chapo, alt soho ashe.
- Upload korle image nije 1920px e choto hoy ar WebP hoy (8 MB porjonto upload kora jay).
- Built-in image gula WebP e (80-90% choto), cover image e size deya, tai page jump kore na.
- Protiti page er nijer social preview image (cover), sitemap e asol last-update date, Service schema te dam (AggregateOffer).
- **Built-in content load:** code e content bodlale (jemon notun package), admin e age save kora version database e thake. Admin → **History** → "Built-in content" theke section ta load koro. Purono version History te theke jay.
- Cloudflare dashboard (optional, aro fast): **Speed → Optimization** e Early Hints ar HTTP/3 on. Workers **Paid plan ($5)** nile CPU limit er "1102" error ar hoy na.

## 7. Security
- Security headers (CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy) `next.config.mjs` e.
- `/admin`, `/portal`, `/api` noindex ar no-store.
- Password PBKDF2 diye hash. Session cookie HttpOnly, Secure, SameSite, signed.
- Ek email e 5 bar bhul password dile 15 minute lock.
- Onno site theke form submit block (Origin check).
- Client der WhatsApp/CRM token ar n8n API key database e encrypted.
- Contact form e honeypot ar rate limit (ek IP theke ghontay 20 ta).
- Chaile Cloudflare Access diye `/admin*` shudhu tomar email e lock koro (free).

## 8. Folder
```
app/            pages (Next.js App Router), /api, /media, sitemap.xml, robots.txt
components/     website er HTML blocks (site.jsx, views.jsx)
content/        built-in content (database na thakle eta dekhay)
lib/            database, content, login, Lead Engine (le/), HR (hr/), API
public/assets/  logo, style.css, app.js (cookie banner, tracking, forms, hero animation), cover images
public/panel/   admin, portal, HR dashboard (hr.js), employee portal (team.js), careers (careers.js)
```
Local e chalate: `npm install` → `npm run dev` → http://localhost:3000

## HR v5 — face attendance, branches, manual attendance, Android app

**Face attendance** (Settings → Attendance app → Face attendance, on by default)
- First time, the employee taps *Set up face* in the app; the phone takes a photo and turns the face into 128 numbers (face-api, loaded from cdn.jsdelivr.net, ~7 MB once, then cached).
- HR checks the photo on the employee's profile → *Approve face* / *Reset face*.
- Every check-in: location first, then a selfie. The server compares the numbers with the saved face (difference above 0.5 = refused). The selfie, match %, GPS, distance and branch are saved. Selfies are deleted after 90 days.

**Manual attendance**: button in the app, reason required, must still be inside the office/branch. Counts as absent until HR (Attendance → Check-ins) or the team lead (app → My team) approves. HR gets an email.

**Branches**: Settings → Attendance app → Branches and offices (name, lat/lng, distance; default 30 m). Employees → Edit → Branch. An employee with a branch can check in only within that branch's distance.

**One place to track**: Attendance → *Check-ins (photos & map)* — per day, filter by team/branch, selfie, Face ✓ / Manual, time, distance, GPS accuracy, Google Maps link, approve/decline. Overview → Needs attention lists faces and manual attendance waiting.

**App address `hr.briefboxdigital.com`** (do this before building the APK)
1. Cloudflare → Workers & Pages → the briefboxdigital Worker → Settings → Domains & Routes → Add → Custom domain → `hr.briefboxdigital.com`.
2. Open `https://hr.briefboxdigital.com` once: the employee sign-in page should show.
3. Admin → Automations → Connection → Employee app → App address = `hr.briefboxdigital.com` → Save.
Now each company's link is `hr.briefboxdigital.com/<company code>`, emails use it, and old `/team/...` links move there (employees sign in once more). Any host starting with `hr.` shows the app (rules in `next.config.mjs`).

**Android APK** (after the app address works): pwabuilder.com → `https://hr.briefboxdigital.com` → Package for stores → Android → package id e.g. `com.briefboxdigital.team`, *Location delegation* on → download. The zip has the `.apk` (send link to install) and `.aab` (for Google Play) plus `signing.keystore` + `signing-key-info.txt` (keep safe forever). Copy the SHA-256 fingerprint into Admin → Connection → Android app, so the app opens without the browser bar.

## HR v6 — final attendance rules, organogram, role dashboards, machines

**In and out work the same way.** Face (only inside the employee's branch), Field (anywhere, note required, no face), or Manual (reason; counts after HR or the team lead approves). Mixing is fine: face in + manual out, field in + face out.
- Office hours + **grace time** (Settings → Company): late after start + grace. Check-out before office end shows "Left early" in red. Weekends and holidays are never late/early.
- **Late request:** app → Attendance → Late days → Ask to excuse. HR/lead approves → that day is not late.
- **Salary cut for late** (Settings → Payroll): none, by days (X late days = Y days' salary), or by hour (day pay ÷ office hours × late time).

**Face:** no photo is kept for daily attendance; only the face numbers are compared. Setup takes 3 shots (straight, left, right); one setup photo is kept so HR can approve it. Each check-in asks for one blink (stops photos of a face). Clear matches are remembered (last 5) so a beard, glasses, hijab or a tired face still match. A fully covered face (niqab/mask) cannot be matched: use Manual.

**Organogram** (HR → Organogram): tree of who reports to whom, top roles (CEO, CFO, CMO…) with holders, each department's head and which top role it comes under, levels (Executive … CEO, editable), and an inline "reports to / level" table.
**Teams:** rename and delete. **Branches:** add, edit, delete, assign.

**Dashboards by login:** employee (own day), team lead (team today + approvals), management = top-role holders or Director level and up (Company tab: today by branch and team, month late/absent, payroll, jobs). HR uses the portal.

**Attendance machines** (Settings → Attendance machines): add the machine's serial number. On a ZKTeco machine: Comm → Cloud Server (ADMS) → server `hr.briefboxdigital.com`, port 443 (HTTPS) or 80. Give each employee their machine number (Employees → Edit → Attendance machine ID). First punch = in, last = out. Other systems: `POST /api/hr-hook/<code>/punch` with `X-HR-Key`, body `{"punches":[{"id":"17","time":"2026-12-05 09:58"}]}`.
If an older machine only speaks plain HTTP: Cloudflare → SSL/TLS → Edge Certificates → turn off "Always Use HTTPS" for that host, or use a newer firmware.

**Client portal:** clients no longer add automations themselves (only their first one at sign-up); "Our services" opens the website, and you add new automations from Admin → Clients. Calmer colours; panel files are cached by the browser for faster loads.

## HR BOX v7 — fresh start, new employee app, brand colours, agreements, bot protection

- **Fresh start (runs once on deploy):** all HR BOX data from testing is removed: employees, attendance, leave, payroll, jobs, files, HR settings and HR subscriptions (with their invoices). Client logins and Lead Engine stay. It runs one time only (`hr_fresh_2026_12` in config). Demo data is gone from the product.
- **Attendance logic:** new companies use app check-in by default. A past work day with no check-in counts as **absent**; nothing becomes present by itself.
- **Employee app redesign** (`public/panel/app.css`): Home (greeting, Attendance card that checks you in/out in one tap, Leave card, this month, leave left, notices, upcoming leave), Attendance (month strip, today’s in/out with the face button, Field/Manual, calendar with dots, in-and-out list, worked hours), Leave (Apply / Late apply, balances, history), More, Notices, and a notifications bell.
- **Brand:** two colours (main + second) and one logo upload that becomes two versions (clear background for light screens, white for dark).
- **Agreements:** clients accept the client agreement before their account is created (older accounts accept once on next sign-in). Employees accept the privacy notice (attendance, location at check-in, face data) before using the app. Full texts: `/legal/client`, `/legal/employee` (`lib/legal.js`; raise `version` to ask again). Have a lawyer review the text.
- **Bot protection:** hidden trap field + minimum time on sign-up, sign-in, employee sign-in and job applications; sign-in limits per email and per network; optional Cloudflare Turnstile (Admin → Connection → Bot protection).

## Website v8 — light mode, Bangla, taka prices

- **Light / dark:** the ☀️/🌙 button in the header switches the public website. First visit follows the visitor's phone or laptop setting; after that their choice is remembered. Light mode uses the dark-text logos (`/assets/logo-h-dark.png`, `/assets/logo-dark.png`). If you upload your own logo, add `head_dark` / `full_dark` to the logo settings for light mode.
- **Bangla:** every public page has a Bangla copy at `/bn/...` (`/bn`, `/bn/services/...`, `/bn/pricing`, `/bn/contact`, `/bn/about`). The header button `বাংলা` / `EN` switches language. Google gets `hreflang` links and the sitemap lists both. Blog posts and the legal pages stay in English (a short note says so).
  - Edit the Bangla text in **Admin → বাংলা (Bangla)**: site texts (menu, homepage, page headings, FAQs), services & packages, pages. An empty box shows the English text. Built-in Bangla text is in `content/bn.json`.
- **Two prices on every package:** Admin → Pricing has `price` / `per` (US dollars) and `price_bd` / `per_bd` (taka), plus `from_bd` on each service. Visitors in Bangladesh (Cloudflare country BD) and the Bangla site see ৳ first; everyone else sees $. The `৳ BDT / $ USD` switch on the pricing page lets a visitor change it (remembered in the `bb_cur` cookie).
  - If the pricing intro or meta description in Admin → Page Texts still says "Prices are in US dollars", update that line.
- HR BOX app: the Submit buttons in the Field / Manual / Late popups were blank (brand colour only reached the page, not the popups). Fixed in `public/panel/team.js`.

## Website v9 — new design, blog editor, pricing tabs

- **Design:** calm, minimal agency look in light and dark. Home hero has drawings of the four services instead of long text; inner pages start with a short heading (no small label above it).
- **Menu:** the top menu shows Services, AI Products and Pricing. Blog, About and Contact are in the footer (and in the phone menu). The footer's Services column hides the AI product links. Language button shows `BN` / `EN`.
- **Pricing:** four tabs (AI Automation with the AI products, Digital Marketing, Content, Web Development). The ৳/$ switch sits at the top right. Payment terms moved to the bottom of the page. Links like `/pricing#ai-lead-qualifier` open the right tab.
- **Service pages:** short intro, features, steps, packages on the page itself, and the long text folded into "More about …".
- **Blog editor (Admin → Blog posts → body):** toolbar for headings, bold/italic/underline, text size, capital/small letters, alignment, lists, links, buttons, images (from the Media Library or upload, with size, position, caption, link), tables (add/remove rows and columns, images inside cells), highlighted box, divider, and an HTML view. The same editor is used for Pages and Bangla pages.
- **Cover image:** the cover field has an Upload button and a preview. Any size works: the site crops it to fit (16:8 on posts, 16:10 on cards).

## Website v10 — creative home page

- Home hero is a night-sky band (dark in both modes) with an orbit of the service names, a glass "free growth plan" form (saves to Admin → Inbox as "Growth plan request"), and four stat cards over its bottom edge.
- New sections: "Two ways to work with us" (services vs ready-made AI products) and service cards with pen-sketch drawings.
- All new texts are in Admin → Homepage (`label`, `form_*`, `stats`, `path_*`, `paths`, `*_label`) and in Admin → বাংলা for Bangla.

## Website v11 — new home hero

- The hero is your design: headline with the hand-drawn underline (draws itself), and on the right the glowing AI box with four live cards (automation flow, ROAS bars, content posts, browser with a clicking cursor). Lines carry little pulses into the box. Images are in `/public/assets/hero/`.
- Everything moves gently and stops for visitors who turn on "reduce motion".

## Website v12 — live chat, notifications, bot protection, new client portal look

- **Live chat:** website er dan pashe niche button. AI assistant (Cloudflare Workers AI, binding `AI`, key lage na; Gemini key thakle Gemini) nijei answer dey. On/off ar extra tottho: **Admin → Live chat → AI assistant**. Nije answer dile AI oi chat e 30 min chup thake. Answer din **Admin → Live chat** theke, ba Telegram e alert er reply diye.
- **Notifications:** **Admin → Notifications** e Telegram bot connect korun. Booking, message ar chat er alert ashbe. Email copy er jonno Billing settings e email sending on korte hobe.
- **Bot protection:** `middleware.js` scanner ar scraper block kore (Google, AI assistant, link preview allowed). Spam form Inbox e "Spam" hishebe thake, alert jay na. Turnstile key **Admin → n8n connection** e diben.
- **hello@ mail:** Cloudflare → Email → Email Routing e `hello@` address ta nijer inbox e forward korte hobe.
