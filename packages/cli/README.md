<div align="center">
  <p align="center">
    <a href="https://commet.co">
      <img src="https://commet.co/logo-bg-dark.png" height="96">
      <h3 align="center">Commet CLI</h3>
    </a>
  </p>
  <p>CLI for Commet billing platform</p>

  <a href="https://www.npmjs.com/package/commet"><img alt="NPM version" src="https://img.shields.io/npm/v/commet.svg?style=for-the-badge&labelColor=000000"></a>
  <a href="https://commet.co/docs"><img alt="Documentation" src="https://img.shields.io/badge/docs-CLI-blue.svg?style=for-the-badge&labelColor=000000"></a>
</div>

<br/>

Manage your [Commet](https://commet.co) project from the terminal. Scaffold an app from a template, link to your organization, keep your features and plans in `commet.config.ts`, and call any API resource.

## Installation

```bash
npm install -g commet
```

## Quick Start

```bash
# Authenticate
commet login

# Link to organization
commet link

# Sync billing config to commet.config.ts
commet pull
```

## Billing config as code

`commet pull` writes your organization's features and plans to `commet.config.ts`, and `commet push` applies that file back. It does not generate TypeScript types: plan and feature codes in `@commet/node` calls are typed as `string`.

In `commet.config.ts`, plan prices (`prices[].amount`) are in the currency's minor unit (`4900` = $49.00), and `overage.unitPrice` is in rate scale (`10000` = $1.00).

## Commands

```bash
commet create [name]   # Scaffold an app from a template (commet create --list)
commet init            # Get a sandbox API key for this project, with or without an account
commet login           # Authenticate with Commet
commet logout          # Remove credentials
commet link            # Link project to organization
commet orgs            # List your organizations
commet pull            # Fetch billing config and generate commet.config.ts
commet push            # Push commet.config.ts to Commet
commet listen <url>    # Forward webhook events to your local server
commet agents setup    # Manage the Commet block in AGENTS.md
commet doctor          # Diagnose the local installation
```

Every API resource is also a command group: `commet <resource> <action>`, for example `commet features list`, `commet customers list` or `commet subscriptions get --id sub_...`. Resources include `subscriptions`, `usage`, `seats`, `quota`, `plans`, `features`, `customers`, `offers`, `markets`, `invoices` and more. Run `commet --help` for the full list and `commet <resource> --help` for its actions.

## Agent setup and diagnostics

```bash
commet agents setup
commet agents setup --check --output agent
commet doctor --output agent
```

`agents setup` manages only the delimited Commet block in `AGENTS.md` and preserves project-owned instructions. `doctor` reads the local installation, package compatibility, installed documentation, API version, and project mode without contacting Commet or changing files.

Commet packages do not declare `preinstall`, `install`, or `postinstall` scripts. Agent setup is always an explicit command, except when `commet create` is already explicitly scaffolding a new project.

## Documentation

Visit [commet.co/docs](https://commet.co/docs) for:

- Complete command reference
- Configuration guide
- Workflow examples
- Troubleshooting

## Resources

- [CLI Documentation](https://commet.co/docs)
- [SDK Reference](https://commet.co/docs)
- [GitHub](https://github.com/commet-labs/commet)
- [Issues](https://github.com/commet-labs/commet/issues)

## License

MIT
