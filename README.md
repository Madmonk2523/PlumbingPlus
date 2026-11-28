# Pipes Plus Long Island

Responsive plumbing and heating redesign. The existing `pipesplus.vercel.app` project is the review destination; no custom domain assignment is included.

- Mobile tap-to-call goes to (516) 732-0980. The request form captures phone, town or ZIP, service, and a short note. Email is optional.
- The form keeps the existing email delivery configuration. If no dedicated `LEAD_RECEIVER_EMAIL` is configured, the existing default recipient is Chase. Confirm an approved destination and an actual delivered test request with that recipient before sending business traffic to this form. No real email is sent in tests.
- `utm_source`, `utm_medium`, and `utm_campaign` can be included in links and are forwarded with the inquiry. No cookies, tracking scripts, or campaign launch are included. Phone clicks are not attributed.
- Review build is noindex until the intended public host is confirmed. Do not move the existing business domain or change its Google profile without approval.
- The illustration photo is by [Yudi Ding on Pexels](https://www.pexels.com/photo/close-up-of-plumber-working-with-copper-pipe-39885416/); it does not depict the Pipes Plus team.

Local: `npm ci` then `npm start`. The Vercel endpoint and local Express server share the same handler.
