## Summary

Describe the user-visible change and why it is needed.

## Scope

- [ ] Focused change; unrelated files left untouched.
- [ ] No secrets, credentials, personal data, or production data added.
- [ ] No unlicensed third-party assets or copied provider content added.

## Data and bilingual review

- [ ] Official sources are linked for factual catalogue/pricing claims.
- [ ] Verification status reflects evidence actually reviewed.
- [ ] English and Myanmar content are aligned.
- [ ] Myanmar text is NFC-normalized and uses Unicode.
- [ ] Region, currency, plan, and effective date are stated where relevant.
- [ ] Licensing and commercial-use limitations are preserved.

## Quality checks

- [ ] `npm audit --audit-level=high`
- [ ] Relevant unit/data validators
- [ ] `node scripts/qa/validate-i18n.mjs`
- [ ] `npm run check`
- [ ] `npm run build`
- [ ] `node scripts/qa/validate-routes.mjs`
- [ ] `npm run test:e2e`

List commands actually run and their results:

## UI evidence

Add before/after screenshots and viewport sizes when the UI changes.

## Risks and follow-up

Describe known limitations, migration requirements, or work intentionally deferred.
