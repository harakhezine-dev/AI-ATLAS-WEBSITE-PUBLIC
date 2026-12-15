# Security Policy

AI ATLAS accepts reports about vulnerabilities affecting this repository, its website, or its build and release workflows.

## Supported version

Security fixes are prepared against the latest commit on the `main` branch. Older snapshots and third-party deployments may not receive fixes.

## Reporting a vulnerability

Please do not publish an unpatched vulnerability, exploit details, credentials, personal data, or sensitive logs in a public issue or pull request.

1. Open the repository's **Security** tab and use **Report a vulnerability** if private vulnerability reporting is enabled.
2. If that option is unavailable, contact the repository owner privately through the GitHub profile: https://github.com/harakhezine-dev
3. Include the affected URL or file, impact, reproducible steps, and a safe proof of concept. Redact tokens, personal information, and production data.

The maintainer will acknowledge reports when reasonably possible, validate the issue, and coordinate a fix and disclosure. Please allow time for remediation before public disclosure.

## Scope and safe testing

- Test only systems and accounts you own or have explicit permission to assess.
- Do not access, modify, or delete another person's data.
- Do not perform denial-of-service, spam, social-engineering, or destructive tests.
- Do not include real credentials or private information in reports.

## Secrets

Never commit API keys, access tokens, private keys, passwords, session cookies, environment files, or production data. If a credential is exposed, revoke or rotate it immediately; removing it from the latest commit does not remove it from Git history.
