---
title: Custom Domains
description: Serve checkout, payment links and the Customer Portal from branded subdomains you control.
---

Custom domains replace `commet.co` in hosted checkout, payment link and Customer Portal links. Configure them in your live organization under **Settings → Domains**. Custom domains are not available in sandbox.

Commet supports separate domains for each surface:

- **Checkout**, such as `checkout.example.com`. It also serves your payment links at `checkout.example.com/pay/<token>`.
- **Customer Portal**, such as `billing.example.com`.

## Add and verify a domain

1. Choose the surface and add a subdomain you own.
2. Add every DNS record shown by Commet at your DNS provider. This is normally one CNAME and one ownership TXT record.
3. Return to the dashboard and verify the domain.
4. Wait for DNS propagation if verification remains pending.

The hostname becomes active only after verification. Existing hosted links remain valid; newly generated links use the verified custom domain for that surface.

Payment links use the checkout domain as soon as it is active, including links created before it, in the API `url` and in the dashboard. Their `commet.co/pay/<token>` address keeps working without a redirect.

If the hostname is already registered to another Vercel account, Commet also shows a `vc-domain-verify` TXT record. Add that extra record before retrying verification.

Use a dedicated subdomain rather than a root domain already serving your application. Removing a domain returns future hosted links and every payment link to the default Commet domain. Payment links already shared under the removed domain stop opening there, while their `commet.co/pay/<token>` address keeps working.

Custom-domain management is currently a dashboard workflow. Your application continues to request checkout, payment link and portal URLs through the same SDK operations.
