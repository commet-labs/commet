---
title: MCP Server
description: Connect Cursor, Claude Code or Claude Desktop to the Commet MCP server and manage billing with a tool for every API operation.
---

## What is an MCP Server?

MCP is an open protocol that standardizes how applications provide context to LLMs. Among other benefits, it provides LLMs tools to act on your behalf.

## What can Commet's MCP Server do?

Commet's MCP server gives your AI agent native access to the full Commet platform through a single integration. You can manage all aspects of your billing infrastructure using natural language.

- **Organization** — See the live or sandbox organization fixed to the connection
- **Commet API** — Use every operation in the current public OpenAPI document
- **Docs** — Search the live Commet documentation

As an example, you could use this to create a full billing setup, manage plans and features, inspect customer subscriptions, or review invoices and usage data.

## Prerequisites

The MCP endpoint is the same for sandbox and live data:

```
https://commet.co/mcp
```

OAuth opens Commet in the browser and asks you to choose one organization for the connection. The connection stays fixed to that organization even if you later switch organizations in the dashboard; reconnect to choose another one. API key authentication uses the exact sandbox or live organization that created the key. OAuth currently exposes the same API tools to owners, admins, and members.

To use it, you'll need to:

- [Create a Commet account](https://commet.co)
- Have an MCP-compatible client (Cursor, Claude Code, Claude Desktop, etc.)

> **Note**
>
> Browser-based clients can use OAuth with no API key. If your client runs in CI, on a server, or anywhere browser login is not possible, pass a Commet API key in the `x-api-key` header.

> **Warning**
>
> Switch to a sandbox organization when experimenting or setting up billing for the first time. Operations on a live organization affect real customers immediately.

## How to use the MCP Server

Choose your preferred client below.

### Cursor

Open the command palette and choose "Cursor Settings" > "MCP" > "Add new global MCP server".

```json
{
  "mcpServers": {
    "commet": {
      "url": "https://commet.co/mcp"
    }
  }
}
```

### Claude Code

```bash
claude mcp add --transport http commet https://commet.co/mcp
```

### Claude Desktop

Open Claude Desktop settings > "Developer" tab > "Edit Config".

```json
{
  "mcpServers": {
    "commet": {
      "url": "https://commet.co/mcp"
    }
  }
}
```

### Codex

```bash
codex mcp add commet --url https://commet.co/mcp
```

The command opens the browser for OAuth authentication. Once complete, verify with:

```bash
codex mcp list
```

### Copilot

Add the following to your VS Code `settings.json`:

```json
{
  "mcp": {
    "servers": {
      "commet": {
        "type": "http",
        "url": "https://commet.co/mcp"
      }
    }
  }
}
```

### Gemini

Add the following to `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "commet": {
      "httpUrl": "https://commet.co/mcp"
    }
  }
}
```

### OpenCode

Add the following to `opencode.json`:

```json
{
  "mcp": {
    "commet": {
      "type": "remote",
      "url": "https://commet.co/mcp"
    }
  }
}
```

### Windsurf

```json
{
  "mcpServers": {
    "commet": {
      "serverUrl": "https://commet.co/mcp"
    }
  }
}
```

### API key authentication

For clients that cannot open browser login, add an `x-api-key` header:

```bash
claude mcp add --transport http commet https://commet.co/mcp --header "x-api-key: ck_xxxxxxxxx"
```

For JSON-based clients:

```json
{
  "mcpServers": {
    "commet": {
      "url": "https://commet.co/mcp",
      "headers": {
        "x-api-key": "ck_xxxxxxxxx"
      }
    }
  }
}
```

API-key sessions authenticate as the user who created the key and use the exact organization that created the key. A sandbox key can only act on its sandbox organization; a live key can only act on its live organization. Create the key from a sandbox organization when experimenting.

## Available Tools

The MCP server exposes one generated tool for every operation in the current Commet OpenAPI document. The generated names use `api_` plus the operation ID in snake case:

```text
list-plans   → api_list_plans
create-plan  → api_create_plan
track-usage  → api_track_usage
```

Each generated tool groups its input the same way:

- `path` for URL parameters
- `query` for filters, cursors, and pagination
- `body` for the endpoint's exact OpenAPI request body
- `idempotencyKey` for optional POST, PUT, and PATCH idempotency

Generated tools always execute the latest API version published by Commet. They do not read or change an older API version pinned for the organization's SDKs.

The payout tools (`api_add_payout_bank_account`, `api_request_payout`, and `api_complete_payout_verification`) appear only in sessions connected to a live organization.

Tools that change a plan's prices, features or credit and balance rules publish a new current version of the plan. New buyers get it; existing subscriptions stay on their version until you move them with `api_change_subscription_version` or `api_create_plan_move`.

The following Commet-specific tools remain available:

| Tool                       | Description                                                                                                                                                                                                                                     |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `get_current_organization` | Get the organization used by API tools                                                                                                                                                                                                          |
| `search_docs`              | Search the live Commet documentation by semantic query                                                                                                                                                                                          |
| `submit_feedback`          | Report to the Commet team something in Commet that does not work. The agent calls it on its own when a tool fails, answers something it was not asked for, contradicts the documentation, or lacks a capability. It returns only a confirmation |

`https://commet.co/mcp/v2` is deprecated. If a client still uses it, change it to `https://commet.co/mcp` and sign in again: an OAuth sign-in is valid only at the address where it was made.

> **Warning**
>
> Before calling a write or delete tool, check `get_current_organization`. Operations on a live organization affect real customers and money immediately.
