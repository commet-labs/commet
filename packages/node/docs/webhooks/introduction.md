---
title: Introduction
description: Receive real-time notifications when events happen in your Commet account.
---

Webhooks let your application receive real-time HTTP notifications when events happen in Commet — like a subscription being activated, a payment failing, or an invoice being created.

## How it works

1. You register an endpoint URL in the Commet dashboard
2. You select which events you want to receive
3. When an event occurs, Commet sends a `POST` request to your URL with the event data

An endpoint receives only the events it lists. New event types are not added to existing endpoints: when Commet adds one, such as `subscription.version_changed`, edit the endpoint to receive it.

An endpoint also receives only the events that exist in its API version: the endpoint's pinned version, otherwise your organization's pin, otherwise the current version (see [API versioning](/docs/api-versioning#webhook-versioning)). Pause events such as `subscription.paused` need `2026-08-27` or later, and `plan_grant.*` events need `2026-07-31` or later. An endpoint pinned to an older version skips them even when it lists them.

## Local development

Use the Commet CLI to forward webhook events to your local server in real time — no tunneling tools needed:

```bash
commet listen localhost:3000/api/webhooks/commet
```

The CLI connects to Commet's event stream and replays every webhook directly to your local URL. You'll see each event, its response status, and timing in the terminal:

```
  ✓ Authenticated (org: Acme Inc)
  ✓ Connected to Commet webhook stream
  ⟶ Forwarding to http://localhost:3000/api/webhooks/commet/
  ⟶ Signing secret: whsec_abc123...

  Ready! Listening for webhook events...

  14:32:01  subscription.activated        →  200 OK    (12ms)
  14:32:05  invoice.created               →  200 OK    (8ms)
```

You can point to any local URL — a custom hostname, a different port, or a specific path:

```bash
commet listen localhost:3000/api/webhooks/commet
commet listen local.myapp.dev:3010/webhooks
commet listen 4000
```

Filter to specific events with `--events`:

```bash
commet listen localhost:3000/api/webhooks/commet --events subscription.activated,payment.failed
```

The signing secret is printed when the session starts. Set it as `COMMET_WEBHOOK_SECRET` in your `.env` to verify signatures locally with the same code you'll use in production.

## Payload structure

Every webhook delivers a JSON payload with this envelope:

```json
{
  "id": "whev_8AzNvGSAZJw0YBOUMTn9vM1V",
  "event": "subscription.activated",
  "timestamp": "2026-03-25T14:30:00.000Z",
  "organizationId": "8f14e45f-ceea-4e7a-9c3d-1c2b3a4d5e6f",
  "mode": "live",
  "apiVersion": "2026-05-25",
  "data": {
    // Event-specific fields
  }
}
```

| Field            | Type   | Description                                                                                                                      |
| ---------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `id`             | string | Unique event id (e.g. `whev_…`). Stable across delivery retries — deduplicate on it. Also sent as the `X-Commet-Event-Id` header |
| `event`          | string | The event type (e.g. `subscription.activated`)                                                                                   |
| `timestamp`      | string | ISO 8601 datetime when the event was emitted                                                                                     |
| `organizationId` | string | Your organization ID                                                                                                             |
| `mode`           | string | `"live"` or `"sandbox"` — which environment triggered the event                                                                  |
| `apiVersion`     | string | The API version used to shape this payload (e.g. `2026-05-25`). See [API Versioning](/docs/api-versioning)                       |
| `data`           | object | Event-specific payload — see individual event pages below                                                                        |

The same event is retried with the **same `id`** when your endpoint doesn't respond with a `2xx`, so store processed ids and skip duplicates.

## Handling webhooks

Receive events by exposing an HTTP endpoint. The Node.js SDK ships a dedicated Next.js handler that verifies signatures and routes events automatically; in other languages, verify the payload and dispatch on `event`.

### Node.js

```typescript title="app/api/webhooks/commet/route.ts"
import { Webhooks } from "@commet/next"

export const POST = Webhooks({
  webhookSecret: process.env.COMMET_WEBHOOK_SECRET!,

  onSubscriptionActivated: async (payload) => {
    await db.update(users)
      .set({ isPaid: true })
      .where(eq(users.id, payload.data.customerId))
  },

  onSubscriptionCanceled: async (payload) => {
    await db.update(users)
      .set({ isPaid: false })
      .where(eq(users.id, payload.data.customerId))
  },

  onPayload: async (payload) => {
    console.log(`Received: ${payload.event}`)
  },
})
```

### Python

```python
import os
from flask import Flask, request, Response
from commet import Commet

app = Flask(__name__)
commet = Commet(api_key=os.environ['COMMET_API_KEY'])

@app.post('/api/webhooks/commet')
def handle_webhook():
    payload = commet.webhooks.verify_and_parse(
        raw_body=request.get_data(as_text=True),
        signature=request.headers.get('x-commet-signature'),
        secret=os.environ['COMMET_WEBHOOK_SECRET'],
    )

    if payload is None:
        return Response('Invalid signature', status=401)

    if payload['event'] == 'subscription.activated':
        # Grant access
        pass
    elif payload['event'] == 'subscription.canceled':
        # Revoke access
        pass

    return Response('OK', status=200)
```

### Go

```go
import (
    "io"
    "net/http"
    "os"

    "github.com/commet-labs/commet-go/v9"
)

client, _ := commet.New(os.Getenv("COMMET_API_KEY"))

http.HandleFunc("/api/webhooks/commet", func(w http.ResponseWriter, r *http.Request) {
    body, _ := io.ReadAll(r.Body)

    payload, err := client.Webhooks.VerifyAndParse(
        string(body),
        r.Header.Get("X-Commet-Signature"),
        os.Getenv("COMMET_WEBHOOK_SECRET"),
    )
    if err != nil {
        http.Error(w, "Invalid signature", http.StatusUnauthorized)
        return
    }

    switch payload["event"] {
    case "subscription.activated":
        // Grant access
    case "subscription.canceled":
        // Revoke access
    }

    w.WriteHeader(http.StatusOK)
})
```

### Java

```java
import co.commet.Commet;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
public class CommetWebhookController {

    private final Commet commet = Commet.builder()
        .apiKey(System.getenv("COMMET_API_KEY"))
        .build();

    @PostMapping("/api/webhooks/commet")
    public ResponseEntity<String> handle(
        @RequestBody String rawBody,
        @RequestHeader("X-Commet-Signature") String signature
    ) {
        Map<String, Object> payload = commet.webhooks().verifyAndParse(
            rawBody,
            signature,
            System.getenv("COMMET_WEBHOOK_SECRET")
        );

        if (payload == null) {
            return ResponseEntity.status(401).body("Invalid signature");
        }

        String event = (String) payload.get("event");
        switch (event) {
            case "subscription.activated" -> { /* Grant access */ }
            case "subscription.canceled" -> { /* Revoke access */ }
        }

        return ResponseEntity.ok("OK");
    }
}
```

### PHP

```php
use Commet\Commet;

$commet = new Commet(apiKey: getenv('COMMET_API_KEY'));

$rawBody = file_get_contents('php://input');
$signature = $_SERVER['HTTP_X_COMMET_SIGNATURE'] ?? null;

$payload = $commet->webhooks->verifyAndParse(
    $rawBody,
    $signature,
    getenv('COMMET_WEBHOOK_SECRET'),
);

if ($payload === null) {
    http_response_code(401);
    exit('Invalid signature');
}

match ($payload['event']) {
    'subscription.activated' => null, // Grant access
    'subscription.canceled' => null,  // Revoke access
    default => null,
};

http_response_code(200);
echo 'OK';
```

## Verifying signatures manually

If you're not using `@commet/next`, verify the HMAC-SHA256 signature yourself with the SDK:

### Node.js

```typescript
import { Commet } from "@commet/node"

const commet = new Commet({ apiKey: process.env.COMMET_API_KEY! })

export async function POST(request: Request) {
  const rawBody = await request.text()
  const signature = request.headers.get("x-commet-signature")

  const payload = commet.webhooks.verifyAndParse({
    rawBody,
    signature,
    secret: process.env.COMMET_WEBHOOK_SECRET!,
  })

  if (!payload) {
    return new Response("Invalid signature", { status: 403 })
  }

  switch (payload.event) {
    case "subscription.activated":
      // Grant access
      break
    case "subscription.canceled":
      // Revoke access
      break
  }

  return new Response("OK", { status: 200 })
}
```

### Python

```python
import os
from flask import Flask, request, Response
from commet import Commet

app = Flask(__name__)
commet = Commet(api_key=os.environ['COMMET_API_KEY'])

@app.post('/webhooks/commet')
def commet_webhook():
    raw_body = request.get_data(as_text=True)
    signature = request.headers.get('x-commet-signature')

    payload = commet.webhooks.verify_and_parse(
        raw_body=raw_body,
        signature=signature,
        secret=os.environ['COMMET_WEBHOOK_SECRET'],
    )

    if payload is None:
        return Response('Invalid signature', status=403)

    if payload['event'] == 'subscription.activated':
        # Grant access
        pass
    elif payload['event'] == 'subscription.canceled':
        # Revoke access
        pass

    return Response('OK', status=200)
```

### Go

```go
import (
    "io"
    "net/http"
    "os"

    "github.com/commet-labs/commet-go/v9"
)

client, _ := commet.New(os.Getenv("COMMET_API_KEY"))

http.HandleFunc("/webhooks/commet", func(w http.ResponseWriter, r *http.Request) {
    body, _ := io.ReadAll(r.Body)
    signature := r.Header.Get("X-Commet-Signature")

    payload, err := client.Webhooks.VerifyAndParse(
        string(body),
        signature,
        os.Getenv("COMMET_WEBHOOK_SECRET"),
    )
    if err != nil {
        http.Error(w, "Invalid signature", http.StatusForbidden)
        return
    }

    switch payload["event"] {
    case "subscription.activated":
        // Grant access
    case "subscription.canceled":
        // Revoke access
    }

    w.WriteHeader(http.StatusOK)
    w.Write([]byte("OK"))
})
```

### Java

```java
import co.commet.Commet;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
public class WebhookController {

    private final Commet commet = Commet.builder()
        .apiKey(System.getenv("COMMET_API_KEY"))
        .build();

    @PostMapping("/webhooks/commet")
    public ResponseEntity<String> handle(
        @RequestBody String rawBody,
        @RequestHeader("X-Commet-Signature") String signature
    ) {
        Map<String, Object> payload = commet.webhooks().verifyAndParse(
            rawBody,
            signature,
            System.getenv("COMMET_WEBHOOK_SECRET")
        );

        if (payload == null) {
            return ResponseEntity.status(403).body("Invalid signature");
        }

        String event = (String) payload.get("event");
        switch (event) {
            case "subscription.activated" -> { /* Grant access */ }
            case "subscription.canceled" -> { /* Revoke access */ }
        }

        return ResponseEntity.ok("OK");
    }
}
```

### PHP

```php
use Commet\Commet;

$commet = new Commet(apiKey: getenv('COMMET_API_KEY'));

$rawBody = file_get_contents('php://input');
$signature = $_SERVER['HTTP_X_COMMET_SIGNATURE'] ?? null;

$payload = $commet->webhooks->verifyAndParse(
    $rawBody,
    $signature,
    getenv('COMMET_WEBHOOK_SECRET'),
);

if ($payload === null) {
    http_response_code(403);
    echo 'Invalid signature';
    exit;
}

match ($payload['event']) {
    'subscription.activated' => null, // Grant access
    'subscription.canceled' => null,  // Revoke access
    default => null,
};

http_response_code(200);
echo 'OK';
```

## Headers

Commet sends these headers with every webhook request:

| Header               | Description                                    |
| -------------------- | ---------------------------------------------- |
| `X-Commet-Signature` | HMAC-SHA256 hex signature of the raw body      |
| `X-Commet-Event`     | The event type (e.g. `subscription.activated`) |
| `X-Commet-Timestamp` | ISO 8601 datetime when the event was emitted   |
| `Content-Type`       | `application/json`                             |

## Retry policy

If your endpoint returns a non-2xx status or times out (10 seconds), Commet retries with exponential backoff capped at 1 hour. The initial delivery counts as the first attempt, followed by up to 7 retries — 8 attempts in total over a window of roughly 4 hours:

| Retry     | Delay after previous attempt |
| --------- | ---------------------------- |
| 1st retry | 1 minute                     |
| 2nd retry | 5 minutes                    |
| 3rd retry | 15 minutes                   |
| 4th retry | 30 minutes                   |
| 5th retry | 1 hour                       |
| 6th retry | 1 hour                       |
| 7th retry | 1 hour                       |

After 8 failed attempts (the initial delivery plus 7 retries), the delivery is marked as failed and we email your organization's notification recipient with the endpoint URL, event type, and the last response we received (HTTP status or error code).

## Auto-disable for broken endpoints

Commet disables an endpoint when its three most recent deliveries with a final outcome all failed after their 8 attempts, even if newer deliveries are still retrying. A successful delivery among those three, including a test event, keeps the endpoint active. You get one email when the endpoint is disabled, with a link to it.

Deliveries still retrying when the endpoint is disabled are stopped: Commet doesn't call your receiver again for them or send their failure emails.

Once you've fixed the issue on your receiver, re-enable the endpoint in **Settings → Webhooks**: choose **Re-enable** in the endpoint's menu, or **Re-enable endpoint** in its detail. The next delivery that fails all its attempts disables it again unless a success lands first. Events that arrived while the endpoint was disabled are not replayed automatically — contact support if you need to backfill any missed events.

You can monitor delivery status, inspect payloads, and retry individual deliveries from the dashboard at any time.

## Subscription status lifecycle

Most `subscription.*` webhooks include a `status` field. These are the valid values and which ones grant access to your product:

| Status            | Grants access?     | Meaning                                                                                                                                     |
| ----------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `draft`           | No                 | Internal setup state before any event is fired                                                                                              |
| `pending_payment` | **No**             | Subscription created, waiting for the first charge to confirm                                                                               |
| `trialing`        | **Yes**            | Trial active, with or without a payment method; no charge yet                                                                               |
| `active`          | **Yes**            | Paid and current                                                                                                                            |
| `past_due`        | Yes (grace period) | A renewal charge failed; dunning retries in progress — usage and seats keep working, new purchases are blocked                              |
| `paused`          | No                 | The subscription is paused, right away or from the end of its period; billing stops until it resumes. Exposed from API version `2026-08-27` |
| `canceled`        | No                 | Terminal — the cancellation executed at period end, dunning exhausted its retries, or a trial without a payment method ended without a card |

Typical flow:

```
draft → pending_payment → trialing → active ⇄ past_due
                  │                   ↑ │        │
                  └───────────────────┘ ↓        ↓
                                         canceled

active ⇄ paused
```

- Without a trial, `pending_payment` goes straight to `active` when the first charge confirms; with one, it goes to `trialing`. A [trial without a payment method](/docs/trial-periods#start-a-trial-without-a-payment-method) starts in `trialing` with no checkout.
- `trialing → active` happens when the trial converts — and also when it expires: trial expiry activates the subscription and regular billing begins. A trial without a payment method that ends without a card moves to the plan group's default plan (`subscription.plan_changed`) or is canceled.
- `active ⇄ past_due`: a failed renewal starts dunning; a recovered payment returns the subscription to `active`.
- `active ⇄ paused`: a pause takes effect with `subscription.paused` and revokes access; `subscription.resumed` restores it. `subscription.pause_scheduled`, `subscription.pause_updated` and `subscription.pause_revoked` track a pause before it starts, and `subscription.resume_failed` reports a resume whose charge failed.
- `canceled` is reached when a scheduled cancellation executes at period end or when dunning exhausts its retries. When the plan group has a [default plan](/docs/plan-groups#default-plan-and-signup-trial), a canceled paid plan or exhausted dunning moves the subscription to that plan instead: you receive `subscription.plan_changed` with `cancelReason`, not `subscription.canceled`. A subscription canceled by dunning returns to `active`, with `subscription.reactivated`, if the customer pays its recovery link.

Rule of thumb: gate access on `active`, `trialing` or `past_due` (`past_due` keeps access during dunning; `paused` does not). Rely on `subscription.activated` to turn access on, `subscription.canceled` and `subscription.paused` to turn it off, and `subscription.plan_changed` to update the plan a customer lands on.
