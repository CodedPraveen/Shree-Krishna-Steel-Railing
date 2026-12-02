# Security and privacy

- Normalize Indian mobile numbers before comparison; never trust client-supplied role or partner ID.
- Rate-limit OTP requests by mobile, IP/device signal, and time window; cap verification attempts, expire challenges, consume them once, and add abuse monitoring. Never store or log plaintext OTPs.
- Authorize every route/server action and scope partner queries by authenticated partner ID.
- Validate all fields, reject duplicate customer mobiles transactionally, and protect against CSRF/session misuse using framework mechanisms.
- Store secrets only in environment/secret management. Restrict Supabase storage uploads by role and content type; use size limits and safe filenames.
- Audit every status change, approval, and bonus payment with actor, time, old value, and new value. Protect audit records from ordinary edits.
- Minimize KYC: store only the check result and last four digits of an ID unless a document photo is truly needed; encrypt/restrict any necessary photo and define retention/deletion.
- Provide privacy notice and purpose limitation for mobile, address, KYC, and customer data. Collect consent where required and give an owner-managed deletion/correction process.
- For India, confirm applicable DPDP Act obligations, notices, consent/legitimate-use basis, processor contracts, retention, breach response, and cross-border hosting with qualified counsel before production.
