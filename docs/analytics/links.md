# Social-links page analytics

Candidate prepared on 2026-11-18 for https://salomon.reinvent-labs.com/links.
This measures the bio page itself, separately from existing Academy referrals.
The implementation is not yet published; historical visits cannot be recovered.

## Google configuration

- Account: Default Account for Firebase, `197686052` (salomondiei08@gmail.com).
- Property: **Salomon Diei | Liens**, `564956230`.
- [Open this property's reports](https://analytics.google.com/analytics/web/#/a197686052p564956230/reports/intelligenthome).
- Reporting timezone: Côte d’Ivoire (UTC); currency: XOF.
- Web stream: Page de liens, `16364102341`.
- Measurement ID: `G-7TX0S9385V`.
- Vercel build variable: `NEXT_PUBLIC_LINKS_GA_ID`, configured for production.
- Enhanced Measurement: disabled and checked in the stream details.
- Event-scoped custom dimension **Lien cliqué**: `link_destination`, saved and verified.

The ID is public configuration, not an API credential. No environment files or
measurement-protocol secrets belong in Git. Missing/invalid configuration keeps
collection disabled. The currently published design does not use this variable.

## Reading the numbers

Select **Salomon Diei | Liens** in Analytics, not Reinvent Labs Academy.
Realtime shows recent visitors after publication and consent. The traffic
acquisition reports show source/medium; page reports show views and active users.
For the seven social destinations, explore event `bio_link_click` with dimension
**Lien cliqué** and metric event count. This counts clicks, not unique people or
confirmed visits to those external services. Processed reports are not immediate.

Use these bio URLs to preserve attribution when apps omit the referrer:

- TikTok: `https://salomon.reinvent-labs.com/links?utm_source=tiktok&utm_medium=social`
- Instagram: `https://salomon.reinvent-labs.com/links?utm_source=instagram&utm_medium=social`
- YouTube: `https://salomon.reinvent-labs.com/links?utm_source=youtube&utm_medium=social`
- LinkedIn: `https://salomon.reinvent-labs.com/links?utm_source=linkedin&utm_medium=social`
- Facebook: `https://salomon.reinvent-labs.com/links?utm_source=facebook&utm_medium=social`

These have not been posted to the user's social profiles. Existing five outbound
Academy campaign URLs and the short-domain redirect are unchanged. Without a
referrer or these tags, traffic may appear as direct/unknown.

## Collection boundary

Only the canonical `/links` page (plus local development) is eligible. No SDK or
vendor request before a durably saved opt-in. Refusal, GPC, DNT, blocked storage,
other routes, fragments and unsupported queries prevent collection. Withdrawal
disables transport, clears this host's GA cookies and reloads the document.

One manual `page_view` uses a canonical queryless location and origin-only
external referrer. Accepted source/medium tags become separate fixed campaign
fields. Other incoming parameters, including advertising click IDs or additional
campaign tags, make the arrival ineligible; this deliberately undercounts those
visits. Ad storage, personalization and Google signals are disabled in the tag.
No Clarity recorder was added to this page.

`bio_link_click` carries only `link_destination`, one of `tiktok`, `instagram`,
`youtube`, `linkedin`, `facebook`, `website`, `email`. No profile URL, address,
phone number or clicked text is sent by this handler. GA still processes normal
browser/device and network information for consented statistics. Counts exclude
visitors who refuse, use privacy signals or block the vendor.

## Verification and remaining release work

- Node 22: all 12 tests passed; lint and production build passed (23 pages).
- Installed Chrome with the real Google SDK and new measurement ID: one canonical
  pageview, TikTok source/medium and all seven fixed click destinations passed.
  Collector endpoints were intercepted; synthetic visits/clicks were not sent to GA.
- No vendor requests in refusal, GPC, DNT, private-route and unsupported-query cases;
  no events after withdrawal. Storage and cross-tab cases also have unit coverage.
- Mobile light/dark at 320/390/480 px: no horizontal overflow, consent buttons at
  least 44 px; the consent notice was visually inspected. Paid-first design retained.
- Local review: http://127.0.0.1:4146/links.
- Browser proof: `/tmp/portfolio-links-analytics-qa-20261118.json` and
  `/tmp/portfolio-links-consent-20261118.png` (local, disposable).

Push and production publication require the user's explicit authorization. After
publication, verify the deployed ID, public route, privacy boundary and one
controlled consented collector receipt/Realtime visit. No live ingestion or
visitor totals for this page have been verified yet. Existing availability
monitor registration remains pending Kuma admin access, as recorded in the
2026-11-18 design release; this is separate from visitor analytics.
