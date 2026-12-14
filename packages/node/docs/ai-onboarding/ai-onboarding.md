---
title: AI Onboarding
description: "Set up Commet with one prompt: your agent gets sandbox credentials, models your pricing with you and wires a working checkout."
---

Paste one line into Claude Code, Codex, Cursor or any coding agent:

```text
Add Commet billing to my app: commet.co/SKILL.md
```

`commet.co/SKILL.md` is the `commet-setup` skill. Your agent follows it from an empty folder or an existing app to a sandbox checkout your own code creates:

1. It reads your project and stops before touching anything if you already bill with another provider.
2. It gets sandbox credentials (see below).
3. It installs the Commet SDK for your language and follows your framework's quickstart.
4. It reads your pricing, shows you the plans it understood and waits for your OK before creating them in your sandbox.
5. It wires the first checkout, verifies it, and hands you the checkout URL with a test card.

Nothing happens in live: moving to live is your decision, from the dashboard.

## Credentials

- **From your dashboard.** The **Set up with AI** bar in the sidebar copies the same prompt with a new sandbox API key for your organization. Your agent writes it to your environment file.
- **Without an account.** With no key, your agent runs `npx commet@latest init`, which creates a Commet organization with no account, writes its sandbox key and prints a claim link. Open the link, sign in or sign up, and the organization is yours. If the link expires, run `npx commet@latest init` again in the same project to get a new one.

Outside Node, an agent can create the same organization with the API and keep only the sandbox key:

```bash
curl -X POST https://commet.co/api/v1/provision \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: 3f5ebf70-8afd-4fc0-ae6e-6eaf0f647c91" \
  -d '{"name":"Acme"}'
```

The response holds a sandbox key, a live key and the claim link. Repeating the same UUID and body returns the same result; reusing it with another body fails. `name` is optional, up to 36 characters. This endpoint is not part of the versioned [API reference](/docs/api-versioning): it takes no API key or `Commet-Version` header and only creates the organization.

## Connect the MCP server

Use the hosted endpoint:

```json
{
  "mcpServers": {
    "commet": {
      "url": "https://commet.co/mcp"
    }
  }
}
```

OAuth fixes an interactive connection to the organization selected in the browser. An `x-api-key` connection is fixed to the key's organization. Always confirm whether that organization is sandbox or live before a write.

The MCP server generates one `api_*` tool per current OpenAPI operation and also exposes documentation search. See [MCP Server](/docs/mcp-server) for client-specific configuration.

## Give the agent the right documentation

Use the smallest source that answers the task:

1. `node_modules/@commet/node/docs/README.md` for the API that matches the installed SDK version.
2. [Documentation index](/docs/llms.txt) to discover the right curated concept or business rule.
3. Append `.md` to a page URL for focused Markdown, such as `https://commet.co/docs/how-does-billing-work.md`.
4. [Full documentation](/docs/llms-full.txt) only when the task genuinely needs the complete curated corpus.
5. [OpenAPI](https://commet.co/openapi.json) and generated API Reference for the exact current platform contract.

Installed SDK docs are version-matched. The curated Documentation explains how dashboard and API work together. The Knowledge Base defines business rules. API Reference and Webhooks define the current generated contracts.

Prepare an existing repository with a managed, reversible block in `AGENTS.md`:

```bash
commet agents setup
commet agents setup --check --output agent
```

Then validate the local integration without changing files, contacting Commet, or printing secret values:

```bash
commet doctor --output agent
```

`@commet/next`, `@commet/ai-sdk`, and `@commet/better-auth` keep their integration-specific guidance in their package READMEs and share the Node SDK contract above.

## Install billing skills

```bash
npx skills add commet-labs/skills
```

Skills provide task-specific instructions for first-time setup (`commet-setup`, the skill behind the prompt above), SDK integration, billing behavior, webhooks, CLI workflows, and AI billing. Universal pricing and subscription knowledge is available from the standalone packages listed in [Commet Skills](/docs/commet-skill).

## Use a safe implementation loop

1. Ask the agent to identify the billing model and the customer-visible outcome.
2. Configure or inspect the catalog in sandbox.
3. Implement one canonical flow with stable customer IDs and idempotency keys.
4. Confirm asynchronous outcomes from signed webhooks, not redirects.
5. Advance the Test Clock and verify renewal, failure, and recovery.
6. Review every intended live mutation before changing credentials.

Start with [Choose a Billing Model](/docs/choose-a-billing-model) and the runnable [Examples](/docs/examples).
