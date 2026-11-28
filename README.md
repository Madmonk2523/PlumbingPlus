# Pipes Plus Long Island

Responsive plumbing and heating redesign. The existing `pipesplus.vercel.app` project is the review destination; no custom domain assignment is included.

- Mobile tap-to-call goes to (516) 732-0980. The request form captures phone, town or ZIP, service, and a short note. Email is optional.
- The public review form runs locally and never submits. The API also refuses requests unless `LEAD_FORM_ENABLED=true` and valid sender/receiver variables are supplied. To go live, confirm the recipient, set the intended environment, change the form mode at launch, then verify a real approved test. There is no personal-inbox fallback.
- `utm_source`, `utm_medium`, and `utm_campaign` can be included in links and are forwarded with the inquiry. No cookies, tracking scripts, or campaign launch are included. Phone clicks are not attributed.
- Review build is noindex until the intended public host is confirmed. Do not move the existing business domain or change its Google profile without approval.
- The photographs are by [Anıl Karakaya](https://www.pexels.com/photo/plumber-installs-pipe-fittings-6419128/) and [cottonbro studio](https://www.pexels.com/photo/a-person-holding-brown-doorknob-7220892/) on Pexels. They do not depict the Pipes Plus team.

Local: `npm ci` then `npm start`. The Vercel endpoint and local Express server share the same handler.
