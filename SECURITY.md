# Security Policy

## Supported Version

Only the latest commit on `main` is supported.

## Reporting

Do not report real credentials or private operational data through a public
issue. Remove the material from the working tree, rotate any exposed credential,
and use GitHub's private vulnerability reporting or another private channel.

## Demo Boundary

The application serves bundled synthetic fixtures and stores mutations only in
memory. Do not adapt the demo to process operational records without adding
production authentication, authorization, encrypted storage, retention,
logging, and privacy controls.

The automated portfolio policy is a guardrail, not a guarantee. Review every
staged change and the repository history before publishing.
