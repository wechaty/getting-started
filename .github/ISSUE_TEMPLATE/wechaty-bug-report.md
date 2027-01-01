---
name: Wechaty Bug Report
about: Report a reproducible problem with the Getting Started repository
---

Thank you for helping improve Wechaty Getting Started.

## Before submitting

- [ ] I read the [starter guide](https://github.com/wechaty/getting-started#run-the-bot) and its [troubleshooting section](https://github.com/wechaty/getting-started#troubleshooting).
- [ ] I searched [existing issues](https://github.com/wechaty/getting-started/issues?q=is%3Aissue) for this problem.
- [ ] I tried the current starter in a fresh checkout, or explained why I could not.

The [Wechaty FAQ](https://wechaty.js.org/docs/explanations/faq) is also available, but some answers describe older APIs and providers. The starter guide is the reference for Wechaty 2 and Puppet Neo.

For a general usage question, ask in [Discord](https://discord.gg/7q8NBZbQzt).
For a reproducible SDK or Puppet Service bug outside this starter, report it in [Wechaty](https://github.com/wechaty/wechaty/issues); for a Neo-specific bug, use [Puppet Neo](https://github.com/wechaty/puppet-neo/issues).
If you are unsure which component is responsible, start here with a minimal reproduction.

## Environment

<!-- Paste the actual output. Node.js 26+ and npm 10+ are required for the current starter.
If you cannot install, include the failing command and any versions you can obtain. -->

- Node.js (`node --version`):
- npm (`npm --version`):
- OS and architecture:
- Starter revision (`git rev-parse --short HEAD`, if cloned):
- Installed versions (`npm ls wechaty wechaty-puppet wechaty-puppet-neo`):
- Provider (Puppet Neo by default; if different, include its exact package and version):
- Environment (local, dev container, Cloud Shell, or other):

## Describe the bug

<!-- What fails: installation, startup, QR scan, login, ding/dong, or something else? -->

## Steps to reproduce

<!-- Provide the exact commands and minimal code changes. A fresh checkout normally uses npm install and npm start. -->

1.
2.
3.

## Expected behavior

<!-- What should happen? -->

## Actual behavior

<!-- What happens instead? Include the exact error message, if any. -->

## Relevant logs

**Before posting:** Remove tokens, credentials, login QR codes (including URLs and terminal QR blocks), account/contact identifiers, message content, and other personal information. Do not attach a raw `.env` file. Use redacted text logs instead of screenshots where possible.

<!-- Include the relevant output from the failing command, with enough context to show when the failure begins. -->

```text

```

## Additional context

<!-- Optional: minimal reproduction repository, linked issues, or diagnostics. Redact sensitive information from any attachments. -->
