<!-- Written by Euron Code after each task. It is rewritten automatically: put your own rules in
     another file in .euron/rules/. -->

# Learned in this project

- Lint / type check: `npm run build 2>&1 | Select-Object -Last 8; npm run lint 2>&1 | Select-Object -Last 8` works here (passed 7x, last 2026-12-12). Use it to verify changes.
- Lint / type check: `npm run build 2>&1 | Select-Object -Last 6; npm run lint 2>&1 | Select-Object -Last 6` works here (passed 3x, last 2026-12-07). Use it to verify changes.
- Build: `npm run build 2>&1 | Select-Object -Last 12` works here (passed 2x, last 2026-12-07). Use it to verify changes.
- Build: `npm run build 2>&1 | Select-Object -Last 30` works here (passed 1x, last 2026-12-01). Use it to verify changes.

## Security (from .euron/security/assessment.md)
- This code base has had: html inserted without escaping (xss) (SEC050). Render text, or sanitise the HTML (DOMPurify / bleach) before inserting it. Do not add more; fix the existing ones when you touch those files.
