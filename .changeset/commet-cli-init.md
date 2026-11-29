---
"commet": minor
---

Add `commet init`: it keeps a project's API key, uses your CLI session's sandbox, or creates a Commet organization with no account, writes its sandbox key and prints a claim link. `commet create` resolves credentials the same way. The CLI follows `COMMET_BASE_URL`, and a saved session is only used on the host it was created on.
