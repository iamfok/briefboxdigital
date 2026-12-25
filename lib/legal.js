// Agreements people accept in the app. Change the text → raise its version, and everyone is asked again.
// This is a sensible starting text, not legal advice: have a lawyer in Bangladesh review it before you rely on it.
export const LEGAL = {
  client: {
    version: 1, title: 'Client agreement and data processing terms',
    summary: [
      'You are responsible for your account, your users and the information you add.',
      'Your company owns its employee and business data. Briefbox Digital processes it only to run the service for you.',
      'You must tell your employees what is collected (attendance, location at check-in, face data) and why, and get their agreement where the law requires it.',
      'Fees are paid in advance per plan; the service can be paused if a payment is missed.',
      'We keep data secure and separate for each company, and delete it when you close your account (backups clear within 30 days).',
    ],
    body: `
<h2>1. Who we are</h2><p>Briefbox Digital (“we”, “us”) provides the client portal at briefboxdigital.com and the automations offered there, including HR BOX (the HR system and employee app) and Lead Engine. “You” means the company that creates the account and the people it lets use it.</p>
<h2>2. Your account</h2><p>Keep your password private and give access only to people who should have it. You are responsible for what is done in your account. Tell us at once if you think someone else has used it.</p>
<h2>3. Your data</h2><p>Information you or your employees add (employee records, attendance, leave, payroll, candidates, leads, files) belongs to your company. You are the controller of that personal data. We act as your processor: we use it only to provide, secure and support the service, and never sell it or use it to advertise.</p>
<h2>4. Your duties to your employees and candidates</h2><p>Before using face attendance, location check-in or attendance machines, you must inform your employees what is collected and why, give them the employee notice shown in the app, and get their agreement where the law requires it. Offer a reasonable alternative (such as manual attendance approved by HR) to anyone who cannot use face check-in. Only collect what you need, and keep salary, ID and health details private to the people who need them.</p>
<h2>5. What the system collects</h2><p>Attendance times; the phone’s location at the moment of check-in and check-out (not continuous tracking); face data stored as numbers used to match a face, plus one setup photo for HR to confirm the person (no daily photos are stored); device and network details used for security; and the details you or your employees enter.</p>
<h2>6. Security</h2><p>Each company’s data is kept separate. Passwords are hashed, secrets are encrypted, connections use HTTPS, and access is limited to signed-in users of your company and, for support, to our staff. No system is perfectly secure; if we learn of a breach that affects your data we will tell you without undue delay.</p>
<h2>7. Fees</h2><p>Plans are paid in advance. If a payment is late we may pause the automation after a short grace period. Fees already paid are not refunded unless we agree otherwise in writing.</p>
<h2>8. Acceptable use</h2><p>Do not use the service for anything unlawful, to collect data you have no right to, to send spam, or to attack, overload or copy the service.</p>
<h2>9. Keeping and deleting data</h2><p>We keep your data while your account is active. When you close it or ask us to, we delete it from the live system within 30 days, and it disappears from backups after that. You can ask for an export before closing.</p>
<h2>10. Liability</h2><p>We work to keep the service available and correct, but provide it “as is”. You remain responsible for decisions on pay, attendance and employment. Our total liability is limited to the fees you paid in the three months before the claim, except where the law does not allow this limit.</p>
<h2>11. Changes and ending</h2><p>We may update these terms; if the change matters, we will ask you to accept the new version. Either side may end the service with notice; we may suspend an account that breaks these terms.</p>
<h2>12. Law</h2><p>These terms are governed by the laws of Bangladesh. Contact: hello@briefboxdigital.com.</p>`,
  },
  employee: {
    version: 1, title: 'Employee privacy notice and consent',
    summary: [
      'Your employer uses this app for attendance, leave, payslips and HR.',
      'When you check in or out, the app records the time and your phone’s location at that moment. It does not track you at other times.',
      'Face check-in compares your face with the face you set up. Only face data (numbers) and one setup photo are kept; no daily photos.',
      'Your HR team and your managers can see your attendance, leave and the details you add. Your data is not sold.',
      'If you cannot or do not want to use face check-in, ask HR about manual attendance.',
    ],
    body: `
<h2>Who decides how your data is used</h2><p>Your employer (the company that invited you) decides how this app is used and is responsible for your data. Briefbox Digital runs the app for your employer and follows its instructions.</p>
<h2>What is collected</h2><ul><li>Your profile: name, contact details, job, team, branch, and what you or HR add (such as NID, blood group, bank details, documents).</li>
<li>Attendance: check-in and check-out times, how you checked in (face, field visit, manual, attendance machine), and any note or reason you write.</li>
<li>Location: your phone’s location and accuracy at the moment you check in or out, and the network address. The app does not record your location at any other time.</li>
<li>Face: when you set up face attendance, the app turns your face into a set of numbers and keeps one setup photo so HR can confirm it is you. Each check-in only compares your face with these numbers; no daily photo is stored.</li>
<li>Leave, payslips, policy acknowledgements and requests you send.</li></ul>
<h2>Why</h2><p>To record attendance correctly, stop someone checking in for another person, calculate leave and pay, and run HR.</p>
<h2>Who can see it</h2><p>Your company’s HR team, your managers and team leads (for your team’s attendance and requests), and management for company summaries. Briefbox Digital staff only for support or security. Your data is not sold or used for advertising.</p>
<h2>How long it is kept</h2><p>While you work for the company, and afterwards for as long as your employer must keep records by law. Face data is deleted when HR resets it or your account is removed.</p>
<h2>Your choices and rights</h2><p>You can see your own records in the app, ask HR to correct mistakes, and ask what is held about you. Face check-in is a choice your employer offers: if you do not agree to it, tell HR and use manual attendance, which HR approves. You can ask HR to reset your face data at any time.</p>
<h2>Questions</h2><p>Ask your HR team first. You can also contact hello@briefboxdigital.com.</p>`,
  },
};
export const legalOut = k => { const d = Object.hasOwn(LEGAL, String(k)) ? LEGAL[k] : null; return d ? { key: k, version: d.version, title: d.title, summary: d.summary, body: d.body } : null; };
