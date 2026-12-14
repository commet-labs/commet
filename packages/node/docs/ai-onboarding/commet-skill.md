---
title: Commet Skills
description: Install Commet Agent Skills with one command so coding agents such as Claude Code and Cursor know the SDK, pricing models and billing patterns.
---

Agent Skills give AI agents modular billing capabilities — SDK integration, pricing models, subscription patterns, and billing best practices. Install all skills with a single command.

## Install all skills

```bash
npx skills add commet-labs/skills
```

## Install a single skill

```bash
npx skills add commet-labs/skills --skill commet-setup
npx skills add commet-labs/skills --skill commet
npx skills add commet-labs/skills --skill ai-billing
npx skills add commet-labs/skills --skill billing-behaviors
npx skills add commet-labs/skills --skill commet-webhooks
npx skills add commet-labs/skills --skill commet-cli
npx skills add commet-labs/skills --skill migrate-commet-v7-to-v8
npx skills add commet-labs/skills --skill migrate-commet-v8-to-v9
```

## Available skills

| Skill                     | Description                                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `commet-setup`            | First-time setup — sandbox credentials with or without an account, pricing you approve, first sandbox checkout |
| `commet`                  | Version-matched SDK integration across Node, Python, Go, Java, and PHP                                         |
| `billing-behaviors`       | Business behavior — proration, plan changes, plan versions, subscription lifecycle                             |
| `commet-cli`              | CLI workflows — diagnostics, setup, sync, forwarding, and resources                                            |
| `commet-webhooks`         | Webhook workflow — contract discovery, verification, idempotency, and handling                                 |
| `ai-billing`              | AI usage billing — measurement, configuration, idempotency, and verification                                   |
| `migrate-commet-v7-to-v8` | Repository-aware migration from SDK v7 to the direct-response v8 contract                                      |
| `migrate-commet-v8-to-v9` | Repository-aware migration to independent Offers and top-level Markets                                         |

## Standalone skills

Universal billing knowledge that works with any stack. Code examples use `@commet/node`.

```bash
npx skills add commet-labs/billing-best-practices
npx skills add commet-labs/pricing-models
npx skills add commet-labs/subscription-patterns
```

## Supported agents

Claude Code, Cursor, Codex, Gemini CLI, GitHub Copilot, Windsurf, OpenCode, and 40+ more.

## Learn More

- [**commet-labs/skills on skills.sh**](https://skills.sh/commet-labs/skills) — All 8 skills in one package.
- [**billing-best-practices**](https://skills.sh/commet-labs/billing-best-practices) — SaaS billing patterns and best practices.
- [**pricing-models**](https://skills.sh/commet-labs/pricing-models) — Choose the right pricing model for your SaaS.
- [**subscription-patterns**](https://skills.sh/commet-labs/subscription-patterns) — Subscription lifecycle, trials, proration, dunning.
