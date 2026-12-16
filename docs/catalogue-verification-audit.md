# Catalogue Verification Status Audit — Preparation Notes

**Status:** Historical discrepancy documented; the 21-record official-source review is recorded in [catalogue-source-audit-2026-12-15.md](./catalogue-source-audit-2026-12-15.md).  
**Reviewed:** 2026-12-15  
**Source repository:** https://github.com/harakhezine-dev/AI-ATLAS-WEBSITE  
**Source PR:** https://github.com/harakhezine-dev/AI-ATLAS-WEBSITE/pull/5  
**Public mirror:** https://github.com/harakhezine-dev/AI-ATLAS-WEBSITE-PUBLIC

## Commit-level finding

The PR base and head contain different verification-status distributions:

| Snapshot | Commit | Verified Official | Pending Verification |
|---|---|---:|---:|
| PR #5 base | `be11c38ff0d7f594dfaac36f507df2b18292adbc` | 9 | 21 |
| PR #5 head | `4425bf8df1ed26df965bf7443a7834a1251f6c42` | 30 | 0 |

The PR description says the existing 9/21 distribution was preserved. A direct comparison of `src/data/tools.json` at the base and head contradicts that statement: 21 records changed from Pending Verification to Verified Official.

## Promoted records

All 21 records below were Pending Verification at the PR base and Verified Official at the PR head. Each gained pricing options and a verification evidence object dated 2026-12-14.

| Slug | Pricing options added | Claim-source entries |
|---|---:|---:|
| chatgpt | 4 | 4 |
| github-copilot | 4 | 3 |
| midjourney | 4 | 2 |
| ideogram | 4 | 2 |
| runway | 4 | 3 |
| elevenlabs | 5 | 2 |
| suno | 4 | 2 |
| grammarly | 3 | 2 |
| notebooklm | 3 | 3 |
| n8n | 4 | 3 |
| notion-ai | 4 | 2 |
| hubspot-breeze | 4 | 3 |
| julius-ai | 5 | 2 |
| google-colab-ai | 4 | 2 |
| duolingo-max | 3 | 3 |
| canva-magic-studio | 4 | 3 |
| recraft | 3 | 2 |
| langgraph | 2 | 3 |
| crewai | 2 | 3 |
| meta-llama | 2 | 3 |
| hugging-face | 4 | 3 |

## What is verified so far

- The current catalogue has 30 records.
- All 30 currently carry `Verified Official`.
- All 30 have a `verificationEvidence` object, a `verifiedAt` date, and a non-empty notes field.
- The current data contains 82 claim-source entries.
- The catalogue evidence validator checks HTTPS URL shape, minimum claim-source count, English/Myanmar claim labels, pricing option structure, and special license classification rules.

These are structural checks only. They do **not** establish that each live source currently supports the exact claim, that all prices and eligibility conditions are accurate, or that the Burmese translation preserves the source meaning.

## Completed follow-up review

The 21 promoted records were reviewed individually against official provider-owned sources on 2026-12-15. The record-by-record findings, citations, specific corrections, status decision and remaining limitations are documented in [catalogue-source-audit-2026-12-15.md](./catalogue-source-audit-2026-12-15.md).

The follow-up retained Verified Official for the 21 after correcting identified claim/pricing/licensing mismatches. This did not treat structural validation as proof of accuracy and did not imply fixed regional prices or account entitlements. The current commit's automated validators and CI remain mandatory release gates.
