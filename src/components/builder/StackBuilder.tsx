import { useEffect, useMemo, useState } from 'react';
import { localizedPath, type Locale } from '../../i18n/config';
import {
  STACK_BUILDER_MAX_REQUIREMENTS_LENGTH,
  parseStackBuilderState,
  sanitizeStackBuilderRequirements,
  serializeStackBuilderState,
} from '../../lib/stack-builder-state.js';

interface Props {
  locale: Locale;
}

type PersonaKey = 'student' | 'developer' | 'researcher' | 'creator' | 'business';
type GoalKey = 'coding' | 'research' | 'content' | 'automation';
type TierKey = 'zero' | 'budget' | 'pro';
type PlatformKey = 'web_cloud' | 'desktop_local' | 'cli_github';
type PrivacyKey = 'public' | 'confidential';
type HardwareKey = 'laptop_8gb' | 'workstation_16gb' | 'cloud_only';

const OUT_OF_SCOPE_PATTERN = /hipaa|pci[-\s]?dss|medical|clinical|biometric|high[-\s]?frequency trading|embedded firmware|custom pretraining|train 70b|classified/i;

interface StackBlueprint {
  summary: string;
  summaryMy: string;
  architecture: string[];
  models: string[];
  tools: Array<{ name: string; slug?: string; role: string }>;
  accounts: string[];
  setupSteps: string[];
  setupStepsMy: string[];
  security: string;
  securityMy: string;
  estimatedCost: string;
  estimatedCostMy: string;
  learningPathHref: string;
  docs: Array<{ label: string; url: string }>;
}

interface PersonaAdaptation {
  labelEn: string;
  labelMy: string;
  focusEn: string;
  focusMy: string;
  extraAccount: string;
  extraStepEn: string;
  extraStepMy: string;
  costModifierEn: string;
  costModifierMy: string;
  securityNoteEn: string;
  securityNoteMy: string;
}

const PERSONA_ADAPTATIONS: Record<PersonaKey, PersonaAdaptation> = {
  student: {
    labelEn: 'Student / Learner',
    labelMy: 'ကျောင်းသား / လေ့လာသူ',
    focusEn: 'Prioritizes GitHub Student Developer Pack credits, local open-weight models, and zero surprise bills.',
    focusMy: 'GitHub Student Developer Pack အခမဲ့ခံစားခွင့်၊ စက်တွင်းမော်ဒယ်နှင့် မမျှော်လင့်ဘဲ ငွေကုန်ကျမှုမရှိစေရန် ဦးစားပေးထားသည်။',
    extraAccount: 'GitHub Education / Student Developer Pack (verified academic email)',
    extraStepEn: 'Apply for GitHub Education benefits before paying for any coding subscription, and set $5 hard API spend caps.',
    extraStepMy: 'ကုဒ်စာရင်းသွင်းမှုမဝယ်မီ GitHub Education အခမဲ့အကျိုးခံစားခွင့် လျှောက်ထားပြီး API $5 ကန့်သတ်ချက်ထားပါ။',
    costModifierEn: 'Verified students: separate $0 Copilot Student plan (distinct from $10/mo Copilot Pro)',
    costModifierMy: 'အတည်ပြုပြီး ကျောင်းသားများအတွက် သီးခြား $0 Copilot Student အစီအစဉ် ($10/လ Copilot Pro နှင့် သီးခြားစီ)',
    securityNoteEn: 'Never paste exam credentials or personal ID numbers into cloud chat prompts.',
    securityNoteMy: 'စာမေးပွဲအကောင့်နှင့် ကိုယ်ရေးအချက်အလက်များကို Cloud Chat ထဲ မထည့်ပါနှင့်။',
  },
  developer: {
    labelEn: 'Software Developer / Engineer',
    labelMy: 'Software Developer / Engineer',
    focusEn: 'Emphasizes deterministic CI/CD gates, strict TypeScript/E2E verification, and least-privilege MCP scopes.',
    focusMy: 'တိကျသော CI/CD Gate များ၊ TypeScript/E2E စစ်ဆေးမှုနှင့် အနည်းဆုံးခွင့်ပြုချက် MCP ချိတ်ဆက်မှုကို ဦးစားပေးထားသည်။',
    extraAccount: 'GitHub branch protection + Cloudflare Preview environment',
    extraStepEn: 'Enforce automated typecheck, lint, and Playwright E2E regression checks on every pull request.',
    extraStepMy: 'Pull Request တိုင်းတွင် typecheck၊ lint နှင့် Playwright E2E စစ်ဆေးမှုများ အလိုအလျောက်ထည့်သွင်းပါ။',
    costModifierEn: 'Engineering CI/CD workflow',
    costModifierMy: 'အင်ဂျင်နီယာ CI/CD လုပ်ငန်းစဉ်',
    securityNoteEn: 'Keep production secrets in encrypted CI environments and pin action versions.',
    securityNoteMy: 'Production Secret များကို CI environment တွင်သာ သိမ်းဆည်းပြီး Action ဗားရှင်းများ သတ်မှတ်ထားပါ။',
  },
  researcher: {
    labelEn: 'Researcher / Analyst',
    labelMy: 'သုတေသီ / Analyst',
    focusEn: 'Prioritizes source-grounded citations, reproducible evidence logs, and offline handling of unpublished datasets.',
    focusMy: 'မူရင်းအထောက်အထားကိုးကားမှု၊ ပြန်လည်စစ်ဆေးနိုင်သော မှတ်တမ်းနှင့် မထုတ်ဝေရသေးသော ဒေတာလုံခြုံရေးကို ဦးစားပေးထားသည်။',
    extraAccount: 'Local Zotero / Markdown citation vault',
    extraStepEn: 'Require exact page numbers, dates, and primary URLs for every synthesized statistic before publication.',
    extraStepMy: 'ကိန်းဂဏန်းတိုင်းအတွက် မူရင်းစာမျက်နှာနံပါတ်၊ ရက်စွဲနှင့် တရားဝင် URL များ မှတ်တမ်းတင်ပါ။',
    costModifierEn: 'Citation-verified research workflow',
    costModifierMy: 'ကိုးကားချက်အတည်ပြု သုတေသနစနစ်',
    securityNoteEn: 'Keep unpublished manuscripts and human-subject data strictly on local offline storage.',
    securityNoteMy: 'မထုတ်ဝေရသေးသော သုတေသနဒေတာများကို အော့ဖ်လိုင်းစက်တွင်း၌သာ သိမ်းဆည်းပါ။',
  },
  creator: {
    labelEn: 'Creator / Designer / Writer',
    labelMy: 'Creator / Designer / Writer',
    focusEn: 'Focuses on brand typography consistency, bilingual editorial quality, and commercial media licensing clarity.',
    focusMy: 'Brand စာလုံးပုံစံတူညီမှု၊ နှစ်ဘာသာအယ်ဒီတာအရည်အသွေးနှင့် မီဒီယာလိုင်စင်ရှင်းလင်းမှုကို ဦးစားပေးထားသည်။',
    extraAccount: 'Shared brand style guide & bilingual glossary repository',
    extraStepEn: 'Run human editorial review and accessibility contrast checks on every published visual and bilingual page.',
    extraStepMy: 'ထုတ်ဝေမည့် ပုံနှင့် နှစ်ဘာသာစာမျက်နှာတိုင်းကို လူကိုယ်တိုင်စစ်ဆေးပြီး Contrast စစ်ဆေးပါ။',
    costModifierEn: 'Consolidated creator tool budget',
    costModifierMy: 'ဖန်တီးသူ ဘတ်ဂျက်စုစည်းမှု',
    securityNoteEn: 'Document model provenance and commercial usage rights before publishing generated media.',
    securityNoteMy: 'ထုတ်လုပ်ထားသော မီဒီယာများ၏ စီးပွားရေးအသုံးပြုခွင့်လိုင်စင်ကို မှတ်တမ်းတင်ထားပါ။',
  },
  business: {
    labelEn: 'Entrepreneur / Business Lead',
    labelMy: 'လုပ်ငန်းရှင် / Team Lead',
    focusEn: 'Adds role-based access control (RBAC), vendor data-retention review, and predictable per-seat cost governance.',
    focusMy: 'အသုံးပြုသူအဆင့်အလိုက် ခွင့်ပြုချက် (RBAC)၊ ဒေတာထိန်းသိမ်းမှုမူဝါဒနှင့် ကြိုတင်ခန့်မှန်းနိုင်သော လစဉ်ကုန်ကျစရိတ်ထိန်းချုပ်မှု ပါဝင်သည်။',
    extraAccount: 'Team billing console with monthly budget alerts & SSO/RBAC',
    extraStepEn: 'Define an internal AI Acceptable Use Policy and review paid API zero-data-retention terms before team rollout.',
    extraStepMy: 'အဖွဲ့အစည်းအတွင်း AI အသုံးပြုမှုမူဝါဒ သတ်မှတ်ပြီး Paid API ဒေတာမူဝါဒကို စစ်ဆေးပါ။',
    costModifierEn: 'Multiply seat costs by active team size',
    costModifierMy: 'အဖွဲ့ဝင်အရေအတွက်အလိုက် လစဉ်ကြေးမြှောက်တွက်ပါ',
    securityNoteEn: 'Require human approval gates and immutable audit logs for any customer-facing or financial automation.',
    securityNoteMy: 'ဖောက်သည်နှင့် ငွေကြေးဆိုင်ရာ အလိုအလျောက်လုပ်ငန်းတိုင်းတွင် လူကိုယ်တိုင်အတည်ပြုချက်နှင့် Audit Log ထားရှိပါ။',
  },
};

interface KeywordRule {
  id: string;
  badgeEn: string;
  badgeMy: string;
  pattern: RegExp;
  archNode: string;
  tool?: { name: string; slug?: string; role: string };
  stepEn: string;
  stepMy: string;
  securityEn: string;
  securityMy: string;
}

const CUSTOM_KEYWORD_RULES: KeywordRule[] = [
  {
    id: 'bilingual-myanmar',
    badgeEn: 'Myanmar / Bilingual Unicode',
    badgeMy: 'မြန်မာ Unicode နှစ်ဘာသာ',
    pattern: /\b(?:myanmar|burmese|bilingual|unicode)\b|မြန်မာ/i,
    archNode: 'Myanmar Unicode NFC Validator (Noto Sans Myanmar)',
    stepEn: 'Enforce NFC Myanmar Unicode validation (no Zawgyi) and ≥ 1.7x line-height for clean stacked glyphs.',
    stepMy: 'မြန်မာစာအတွက် Unicode NFC စစ်ဆေးမှု (Zawgyi မသုံးရန်) နှင့် 1.7x အထက် စာကြောင်းအကွာအဝေး သတ်မှတ်ပါ။',
    securityEn: 'Audit localized copy with native reviewers before publishing legal or pricing statements.',
    securityMy: 'ဈေးနှုန်းနှင့် စည်းမျဉ်းစာသားများကို ဘာသာစကားကျွမ်းကျင်သူဖြင့် စစ်ဆေးပြီးမှ ထုတ်ဝေပါ။',
  },
  {
    id: 'offline-private',
    badgeEn: 'Offline / Privacy-First',
    badgeMy: 'အော့ဖ်လိုင်း / ကိုယ်ရေးလုံခြုံမှု',
    pattern: /\b(?:offline|local|private|air[-\s]?gap|confidential|privacy)\b|အော့ဖ်လိုင်း/i,
    archNode: 'Air-Gapped Local Ollama Runtime',
    tool: { name: 'Ollama', slug: 'ollama', role: 'Offline local inference (zero cloud egress)' },
    stepEn: 'Disable external telemetry and verify all document indexing stays on local encrypted storage.',
    stepMy: 'ပြင်ပ telemetry ပိတ်ထားပြီး စာရွက်စာတမ်းအားလုံး စက်တွင်း encrypted storage ၌သာ ထားရှိပါ။',
    securityEn: 'Block outbound API calls for confidential datasets using local firewall or offline mode.',
    securityMy: 'လျှို့ဝှက်ဒေတာများအတွက် ပြင်ပ API ခေါ်ဆိုမှုကို ပိတ်ထားပါ။',
  },
  {
    id: 'rag-documents',
    badgeEn: 'PDF / RAG Knowledge Base',
    badgeMy: 'PDF / RAG ဗဟုသုတစနစ်',
    pattern: /\b(?:rag|pdf|docx?|documents?|knowledge|search|vector)\b|စာရွက်/i,
    archNode: 'Chunked Vector/Hybrid Retriever + Citation Verifier',
    tool: { name: 'NotebookLM', slug: 'notebooklm', role: 'Source-grounded document synthesis' },
    stepEn: 'Split PDFs with deterministic chunk IDs and require verbatim source citations on every answer.',
    stepMy: 'PDF များကို chunk ID များဖြင့် ခွဲခြမ်းပြီး အဖြေတိုင်းတွင် မူရင်းကိုးကားချက် ပါဝင်စေပါ။',
    securityEn: 'Sanitize untrusted uploaded PDFs to defend against indirect prompt injection.',
    securityMy: 'ပြင်ပ PDF ဖိုင်များမှ indirect prompt injection အန္တရာယ်ကို ကာကွယ်စစ်ဆေးပါ။',
  },
  {
    id: 'mcp-github-agents',
    badgeEn: 'MCP / Agent Tooling',
    badgeMy: 'MCP / Agent ချိတ်ဆက်မှု',
    pattern: /\b(?:mcp|agent(?:ic)?|github|automation|workflow|n8n|bot)\b/i,
    archNode: 'Least-Privilege MCP Tool Gateway',
    tool: { name: 'n8n', slug: 'n8n', role: 'Deterministic workflow & webhook orchestration' },
    stepEn: 'Start every MCP server in read-only mode with explicit step caps and human-in-the-loop write approvals.',
    stepMy: 'MCP server တိုင်းကို read-only ဖြင့် စတင်ပြီး ပြင်ဆင်မှုတိုင်းအတွက် လူကိုယ်တိုင်အတည်ပြုချက် ထည့်ပါ။',
    securityEn: 'Audit third-party MCP servers before installation and never expose long-lived admin tokens.',
    securityMy: 'ပြင်ပ MCP server များကို စစ်ဆေးပြီးမှ ထည့်သွင်းကာ admin token အရှည်များ မသုံးပါနှင့်။',
  },
];

const BLUEPRINTS: Record<GoalKey, Record<TierKey, StackBlueprint>> = {
  coding: {
    zero: {
      summary: 'Offline-first & free-tier software engineering stack using Ollama Qwen2.5-Coder, VS Code, GitHub Copilot Free, and Cloudflare Pages Free.',
      summaryMy: 'Ollama Qwen2.5-Coder၊ VS Code၊ GitHub Copilot Free နှင့် Cloudflare Pages Free တို့ဖြင့် $0 ဆော့ဖ်ဝဲကုန်ကျစရိတ်ဖြင့် ကုဒ်ရေးသားခြင်း။',
      architecture: ['VS Code IDE', 'Continue / Copilot Free', 'Local Ollama (Qwen2.5-Coder)', 'GitHub Actions CI', 'Cloudflare Pages Free'],
      models: ['Qwen2.5-Coder 7B (Local)', 'GitHub Copilot Free tier'],
      tools: [
        { name: 'Ollama', slug: 'ollama', role: 'Local code inference' },
        { name: 'GitHub Copilot', slug: 'github-copilot', role: 'IDE completions (Free tier)' },
      ],
      accounts: ['GitHub Free account', 'Cloudflare Free account (optional for hosting)'],
      setupSteps: [
        'Install Ollama locally and run `ollama pull qwen2.5-coder:7b`.',
        'Enable GitHub branch protection on `main` and add Playwright/typecheck CI.',
        'Keep secrets out of git and prompts using `.env` + `.gitignore`.',
      ],
      setupStepsMy: [
        'Ollama ထည့်သွင်းပြီး `ollama pull qwen2.5-coder:7b` ဒေါင်းလုဒ်ဆွဲပါ။',
        'GitHub `main` branch တွင် branch protection နှင့် CI စစ်ဆေးမှု ဖွင့်ထားပါ။',
        'API Key နှင့် Secret များကို `.gitignore` ဖြင့် ကာကွယ်ပြီး prompt ထဲ မထည့်ပါနှင့်။',
      ],
      security: 'Software is $0 (uses your own laptop/electricity). Never commit tokens; use `contents: read` in GitHub Actions.',
      securityMy: 'ဆော့ဖ်ဝဲ $0 (မိမိကွန်ပျူတာနှင့် လျှပ်စစ်မီး)။ Token များကို Git ထဲ မသိမ်းပါနှင့် — GitHub Actions တွင် `contents: read` သုံးပါ။',
      estimatedCost: '$0/mo software (requires 8GB–16GB RAM PC)',
      estimatedCostMy: '$0/လ ဆော့ဖ်ဝဲ (RAM 8GB–16GB ကွန်ပျူတာလိုအပ်သည်)',
      learningPathHref: '/learn/#ai-coding',
      docs: [
        { label: 'GitHub Copilot Docs', url: 'https://docs.github.com/en/copilot' },
        { label: 'Ollama GitHub', url: 'https://github.com/ollama/ollama' },
      ],
    },
    budget: {
      summary: 'Hybrid local + GitHub Copilot Pro ($10/mo) + low-cost gpt-6-luna / gemini-3.8-flash API for automated PR triage and test generation.',
      summaryMy: 'စက်တွင်း Ollama + GitHub Copilot Pro ($10/လ) + စျေးသက်သာသော API ဖြင့် PR စစ်ဆေးရေးနှင့် Test ရေးသားခြင်း။',
      architecture: ['VS Code + Copilot Pro', 'Local Ollama for quick drafts', 'MCP GitHub Server (Read-Only)', 'GitHub Actions + Playwright'],
      models: ['Copilot Pro models', 'gpt-6-luna / gemini-3.8-flash API'],
      tools: [
        { name: 'GitHub Copilot', slug: 'github-copilot', role: 'Primary IDE assistant' },
        { name: 'Ollama', slug: 'ollama', role: 'Local offline fallback' },
      ],
      accounts: ['GitHub Copilot Pro ($10/user/month; includes $15 in monthly GitHub AI Credits) — or separate $0 Copilot Student plan for verified students (distinct from Pro)', 'API prepaid billing ($5 cap)'],
      setupSteps: [
        'Configure `.github/copilot-instructions.md` for consistent diffs.',
        'Set a $5/month hard API billing alert on your API provider.',
        'Connect official GitHub MCP server with read-only repo scope first.',
      ],
      setupStepsMy: [
        '`.github/copilot-instructions.md` တွင် ပရောဂျက်စည်းမျဉ်းများ သတ်မှတ်ပါ။',
        'API provider တွင် တစ်လ $5 အများဆုံး billing alert တပ်ဆင်ထားပါ။',
        'GitHub MCP server ကို read-only ခွင့်ပြုချက်ဖြင့် စတင်ချိတ်ဆက်ပါ။',
      ],
      security: 'Require human review on every PR; isolate API keys in encrypted environment variables.',
      securityMy: 'PR တိုင်းကို လူကိုယ်တိုင်စစ်ဆေးပြီး API Key များကို environment variable တွင်သာ သိမ်းပါ။',
      estimatedCost: '$10/user/mo for Copilot Pro (includes $15 in monthly AI Credits); any overage or external API spend is separate.',
      estimatedCostMy: 'Copilot Pro ကို အသုံးပြုသူတစ်ဦးလျှင် $10/လ (လစဉ် $15 တန်ဖိုးရှိ AI Credit ပါဝင်)။ ထပ်ဆောင်းအသုံးပြုမှုနှင့် external API ကြေး သီးခြားဖြစ်သည်။',
      learningPathHref: '/agents/#github-guides',
      docs: [
        { label: 'MCP Specification', url: 'https://modelcontextprotocol.io/' },
        { label: 'GitHub Actions Security', url: 'https://docs.github.com/en/actions/security-for-github-actions' },
      ],
    },
    pro: {
      summary: 'High-throughput engineering stack combining Cursor Pro, Claude Pro/claude-sonnet-5-5 API, MCP workspace connectors, and full E2E CI gates.',
      summaryMy: 'Cursor Pro၊ Claude Pro/Sonnet API၊ MCP ချိတ်ဆက်မှုနှင့် အပြည့်အစုံ E2E CI Gate များပါ အဆင့်မြင့် Developer Stack။',
      architecture: ['Cursor IDE', 'claude-sonnet-5-5 Frontier Reasoning', 'GitHub MCP + Playwright E2E', 'Cloudflare Pages / Workers'],
      models: ['claude-sonnet-5-5 API', 'Frontier coding reasoning models'],
      tools: [
        { name: 'Cursor', role: 'Multi-file AI IDE' },
        { name: 'Claude', slug: 'claude', role: 'Architecture & deep code review' },
      ],
      accounts: ['Cursor Pro ($20/mo)', 'Anthropic/OpenAI API console', 'GitHub + Cloudflare'],
      setupSteps: [
        'Use Cursor for multi-file refactors backed by strict TypeScript and Playwright E2E tests.',
        'Enable prompt caching on repeated repo context to cut API token spend.',
        'Keep production deployment behind protected branch + Gate 6 checks.',
      ],
      setupStepsMy: [
        'Cursor ဖြင့် ဖိုင်များစွာပြင်ဆင်တိုင်း TypeScript နှင့် Playwright E2E စစ်ဆေးပါ။',
        'API ကုန်ကျစရိတ်လျှော့ချရန် Prompt Caching ဖွင့်ထားပါ။',
        'Production Deploy ကို Protected Branch နှင့် CI Gate များနောက်တွင်သာ ထားရှိပါ။',
      ],
      security: 'Never grant autonomous merge rights to `main`; audit every third-party MCP server before installing.',
      securityMy: '`main` branch သို့ အလိုအလျောက် merge ခွင့်မပေးပါနှင့် — MCP server တိုင်းကို စစ်ဆေးပြီးမှ ထည့်သွင်းပါ။',
      estimatedCost: '$40–$75/mo',
      estimatedCostMy: '$40–$75/လ',
      learningPathHref: '/learn/#ai-app-development',
      docs: [
        { label: 'Anthropic Claude Docs', url: 'https://docs.anthropic.com/' },
        { label: 'Cloudflare Pages Docs', url: 'https://developers.cloudflare.com/pages/' },
      ],
    },
  },
  research: {
    zero: {
      summary: 'Citation-grounded research stack using NotebookLM Free, Perplexity Free, and local SQLite + Ollama RAG for private PDFs.',
      summaryMy: 'NotebookLM Free၊ Perplexity Free နှင့် ကိုယ်ပိုင် PDF များအတွက် စက်တွင်း SQLite + Ollama RAG စနစ်။',
      architecture: ['Primary PDFs & Official Docs', 'NotebookLM (Public Sources)', 'Local Ollama + SQLite (Private Docs)', 'Cited Markdown Brief'],
      models: ['NotebookLM grounded synthesis', 'Local nomic-embed-text + Qwen2.5'],
      tools: [
        { name: 'NotebookLM', slug: 'notebooklm', role: 'Source-grounded notebooks' },
        { name: 'Ollama', slug: 'ollama', role: 'Private offline PDF analysis' },
      ],
      accounts: ['Google account (NotebookLM Free)', 'Local Ollama installation'],
      setupSteps: [
        'Separate public PDFs (NotebookLM) from confidential records (Local Ollama).',
        'Require verbatim page/section citations for every extracted statistic.',
        'Cross-check every final claim against the original document.',
      ],
      setupStepsMy: [
        'အများသုံး PDF များ (NotebookLM) နှင့် လျှို့ဝှက်ဖိုင်များ (Local Ollama) ကို ခွဲခြားသုံးပါ။',
        'ကိန်းဂဏန်းတိုင်းအတွက် မူရင်းစာမျက်နှာအညွှန်း မဖြစ်မနေ တောင်းဆိုပါ။',
        'နောက်ဆုံးအစီရင်ခံစာမထုတ်မီ မူရင်းဖိုင်နှင့် ပြန်လည်တိုက်ဆိုင်ပါ။',
      ],
      security: 'Keep confidential or regulated documents strictly offline on encrypted local storage.',
      securityMy: 'လျှို့ဝှက်စာရွက်စာတမ်းများကို အော့ဖ်လိုင်းစက်တွင်း၌သာ သိမ်းဆည်းခွဲခြမ်းပါ။',
      estimatedCost: '$0/mo software',
      estimatedCostMy: '$0/လ ဆော့ဖ်ဝဲ',
      learningPathHref: '/learn/#rag-knowledge-systems',
      docs: [{ label: 'NotebookLM Help', url: 'https://support.google.com/notebooklm' }],
    },
    budget: {
      summary: 'Hybrid research workflow pairing gemini-3.8-flash API for batch PDF extraction with NotebookLM and Perplexity.',
      summaryMy: 'PDF များစွာခွဲခြမ်းရန် Gemini Flash API နှင့် NotebookLM/Perplexity တို့ကို တွဲဖက်အသုံးပြုခြင်း။',
      architecture: ['Primary Source Collector', 'Gemini Flash API Extractor', 'Citation Verifier Script', 'Structured Report'],
      models: ['gemini-3.8-flash API', 'Local embeddings'],
      tools: [
        { name: 'Google Gemini', slug: 'google-gemini', role: 'Long-context PDF/table extraction' },
        { name: 'Perplexity', slug: 'perplexity', role: 'Primary source discovery' },
      ],
      accounts: ['Google AI Studio / API billing ($5–$10/mo cap)'],
      setupSteps: [
        'Use long-context Flash models to extract structured JSON tables from official reports.',
        'Run a deterministic check verifying every cited URL returns HTTP 200.',
      ],
      setupStepsMy: [
        'Long-context Flash မော်ဒယ်ဖြင့် အစီရင်ခံစာများမှ JSON ဇယားများ ထုတ်ယူပါ။',
        'ကိုးကား URL တိုင်း မှန်ကန်စွာ ဖွင့်နိုင်ကြောင်း စစ်ဆေးပါ။',
      ],
      security: 'Review paid vs free API data-retention terms before sending sensitive material.',
      securityMy: 'အရေးကြီးဒေတာမပို့မီ Free နှင့် Paid API ၏ ဒေတာမူဝါဒ ကွာခြားချက်ကို စစ်ဆေးပါ။',
      estimatedCost: '$3–$12/mo',
      estimatedCostMy: '$3–$12/လ',
      learningPathHref: '/learn/#multimodal-ai',
      docs: [{ label: 'Gemini API Pricing', url: 'https://ai.google.dev/gemini-api/docs/pricing' }],
    },
    pro: {
      summary: 'Full research observatory combining Claude Pro, Perplexity Pro, and automated citation-verified reporting.',
      summaryMy: 'Claude Pro၊ Perplexity Pro နှင့် ကိုးကားချက်အတည်ပြု အစီရင်ခံစာစနစ် ပေါင်းစပ်ထားသော Pro Research Stack။',
      architecture: ['Perplexity Pro Discovery', 'Claude Pro / Projects Synthesis', 'Automated Fact-Check Gate', 'Published Brief'],
      models: ['claude-sonnet-5-5 class', 'Perplexity Pro search synthesis'],
      tools: [
        { name: 'Claude', slug: 'claude', role: 'Deep analytical synthesis' },
        { name: 'Perplexity', slug: 'perplexity', role: 'Cited web research' },
      ],
      accounts: ['Claude Pro ($20/mo)', 'Perplexity Pro ($20/mo)'],
      setupSteps: [
        'Store verified source packets in dedicated Claude Projects.',
        'Maintain a human-audited changelog of all verified figures and dates.',
      ],
      setupStepsMy: [
        'စိစစ်ပြီး ရင်းမြစ်ဖိုင်များကို Claude Projects တွင် စနစ်တကျ စုစည်းပါ။',
        'ကိန်းဂဏန်းနှင့် ရက်စွဲတိုင်းအတွက် လူကိုယ်တိုင်စစ်ဆေးပြီး မှတ်တမ်းထားပါ။',
      ],
      security: 'Never treat secondary blog posts as primary pricing or legal evidence.',
      securityMy: 'တရားဝင်မဟုတ်သော ဘလော့ဂ်များကို ဈေးနှုန်း သို့မဟုတ် ဥပဒေအထောက်အထားအဖြစ် မသုံးပါနှင့်။',
      estimatedCost: '$40/mo',
      estimatedCostMy: '$40/လ',
      learningPathHref: '/learn/#rag-knowledge-systems',
      docs: [{ label: 'Anthropic Pricing', url: 'https://www.anthropic.com/pricing' }],
    },
  },
  content: {
    zero: {
      summary: 'Bilingual editorial, design, and learning content stack at $0 using free tiers, open-source Whisper, and local Ollama.',
      summaryMy: 'အခမဲ့အဆင့်များ၊ Open-source Whisper နှင့် စက်တွင်း Ollama ဖြင့် $0 ကုန်ကျစရိတ် နှစ်ဘာသာအကြောင်းအရာ ဖန်တီးခြင်း။',
      architecture: ['Outline & Terminology Glossary', 'Local Ollama / Free Chat Draft', 'Human Bilingual Edit', 'Static Astro / Docs Publish'],
      models: ['Local Qwen2.5 / Gemma', 'Free consumer tiers'],
      tools: [
        { name: 'Ollama', slug: 'ollama', role: 'Offline drafting' },
        { name: 'ChatGPT', slug: 'chatgpt', role: 'Free tier ideation' },
      ],
      accounts: ['Free accounts only'],
      setupSteps: [
        'Maintain a bilingual English–Myanmar terminology glossary before drafting.',
        'Run automated NFC Unicode checks (Unicode NFC checks) before publishing Myanmar copy.',
      ],
      setupStepsMy: [
        'မရေးသားမီ အင်္ဂလိပ်-မြန်မာ ဝေါဟာရစာရင်း (Glossary) တစ်ခု သတ်မှတ်ထားပါ။',
        'မြန်မာစာမထုတ်ဝေမီ Unicode NFC စစ်ဆေးမှု (Unicode NFC checks) စစ်ဆေးပါ။',
      ],
      security: 'Verify image and audio licensing before commercial publishing.',
      securityMy: 'စီးပွားရေးအတွက် အသုံးမပြုမီ ရုပ်ပုံနှင့် အသံလိုင်စင်များကို စစ်ဆေးပါ။',
      estimatedCost: '$0/mo software',
      estimatedCostMy: '$0/လ ဆော့ဖ်ဝဲ',
      learningPathHref: '/learn/#ai-productivity',
      docs: [{ label: 'Unicode Myanmar UTN #11', url: 'https://www.unicode.org/notes/tn11/' }],
    },
    budget: {
      summary: 'Creator stack pairing one $20/mo frontier chat subscription with free hosting and open-source media tools.',
      summaryMy: '$20/လ AI စာရင်းသွင်းမှုတစ်ခုနှင့် အခမဲ့ Hosting + Open-source မီဒီယာကိရိယာများ ပေါင်းစပ်အသုံးပြုခြင်း။',
      architecture: ['Editorial Calendar', 'Claude/ChatGPT Drafting', 'Human Voice Polish', 'Cloudflare Pages Free'],
      models: ['Claude Pro or ChatGPT Plus'],
      tools: [
        { name: 'Claude', slug: 'claude', role: 'Long-form editorial writing' },
        { name: 'Canva / Design tools', role: 'Visual layouts' },
      ],
      accounts: ['1 Pro subscription ($20/mo)'],
      setupSteps: [
        'Consolidate onto one primary subscription instead of paying for 4 overlapping apps.',
        'Use structured editorial checklists to preserve authentic human voice.',
      ],
      setupStepsMy: [
        'အလုပ်တူအက်ပ် ၄ ခုကို ငွေပေးသုံးမည့်အစား အဓိက စာရင်းသွင်းမှု ၁ ခုတည်းကိုသာ စုစည်းသုံးပါ။',
        'လူသားဆန်သော စာရေးဟန်မပျက်စေရန် အယ်ဒီတာစစ်ဆေးရေးစာရင်း သုံးပါ။',
      ],
      security: 'Do not upload unpublished private manuscripts to tools with unclear training opt-outs.',
      securityMy: 'မထုတ်ဝေရသေးသော လျှို့ဝှက်စာမူများကို training opt-out မရှင်းလင်းသော ကိရိယာများသို့ မတင်ပါနှင့်။',
      estimatedCost: '$20/mo',
      estimatedCostMy: '$20/လ',
      learningPathHref: '/learn/#multimodal-ai',
      docs: [{ label: 'OpenAI ChatGPT Pricing', url: 'https://openai.com/chatgpt/pricing/' }],
    },
    pro: {
      summary: 'Studio-grade multimodal production stack combining frontier writing, dedicated image/video generation, and automated QA.',
      summaryMy: 'စာရေးသားမှု၊ ရုပ်ပုံ/ဗီဒီယိုထုတ်လုပ်မှုနှင့် အလိုအလျောက် QA တို့ပါဝင်သော Studio အဆင့် Stack။',
      architecture: ['Creative Direction Brief', 'Claude Pro + Multimodal Suite', 'Brand QA & Localization', 'Global CDN Distribution'],
      models: ['Claude Pro', 'Dedicated Image/Audio/Video Pro tiers'],
      tools: [
        { name: 'Claude', slug: 'claude', role: 'Editorial & localization' },
        { name: 'Google Gemini', slug: 'google-gemini', role: 'Multimodal review' },
      ],
      accounts: ['Multi-tool Pro studio subscriptions'],
      setupSteps: [
        'Define brand typography and accessibility tokens once in a shared design system.',
        'Audit every published page for contrast, mobile responsiveness, and source attribution.',
      ],
      setupStepsMy: [
        'Brand typography နှင့် accessibility စံနှုန်းများကို Design System တစ်ခုတည်းတွင် သတ်မှတ်ထားပါ။',
        'ထုတ်ဝေသည့် စာမျက်နှာတိုင်းကို Contrast နှင့် Mobile layout စစ်ဆေးပါ။',
      ],
      security: 'Track commercial usage rights and model provenance for every generated asset.',
      securityMy: 'ထုတ်လုပ်ထားသော မီဒီယာတိုင်း၏ စီးပွားရေးအသုံးပြုခွင့်နှင့် ရင်းမြစ်ကို မှတ်တမ်းတင်ထားပါ။',
      estimatedCost: '$50–$90/mo',
      estimatedCostMy: '$50–$90/လ',
      learningPathHref: '/learn/#practical-deployment',
      docs: [{ label: 'Cloudflare Pages Limits', url: 'https://developers.cloudflare.com/pages/platform/limits/' }],
    },
  },
  automation: {
    zero: {
      summary: 'Zero-software-spend automation stack using GitHub Actions cron, self-hosted n8n Community Edition, and local Ollama.',
      summaryMy: 'GitHub Actions Cron၊ Self-hosted n8n Community Edition နှင့် စက်တွင်း Ollama ဖြင့် $0 Automation Stack။',
      architecture: ['Official RSS / Webhook Trigger', 'GitHub Actions / Local n8n', 'Deterministic Validator + Ollama', 'Human-Reviewed Draft PR'],
      models: ['Local Ollama / Deterministic Node.js scripts'],
      tools: [
        { name: 'n8n', slug: 'n8n', role: 'Self-hosted workflow engine' },
        { name: 'Ollama', slug: 'ollama', role: 'Local classification & drafting' },
      ],
      accounts: ['GitHub Free account'],
      setupSteps: [
        'Use deterministic scripts wherever exact logic works — reserve LLMs only for unstructured text.',
        'Require human sign-off before sending emails, publishing prices, or merging PRs.',
      ],
      setupStepsMy: [
        'တိကျသော တွက်ချက်မှုများကို ကုဒ်ဖြင့်သာလုပ်ပြီး စာသားခွဲခြမ်းမှုအတွက်သာ LLM ကို သုံးပါ။',
        'အီးမေးလ်ပို့ခြင်း၊ ဈေးနှုန်းတင်ခြင်းနှင့် PR merge မတိုင်မီ လူကိုယ်တိုင်အတည်ပြုချက် ထည့်ပါ။',
      ],
      security: 'Use read-only workflow permissions by default; never scrape sites against ToS.',
      securityMy: 'Workflow များတွင် read-only ခွင့်ပြုချက်ဖြင့် စတင်ပြီး ToS ချိုးဖောက်သော scraping မလုပ်ပါနှင့်။',
      estimatedCost: '$0/mo software',
      estimatedCostMy: '$0/လ ဆော့ဖ်ဝဲ',
      learningPathHref: '/learn/#workflow-automation',
      docs: [{ label: 'n8n Docs', url: 'https://docs.n8n.io/' }],
    },
    budget: {
      summary: 'Routed budget automation using GitHub Actions + gpt-6-luna / gemini-3.8-flash API with hard step caps and prompt caching.',
      summaryMy: 'GitHub Actions + Flash/Mini API ကို Step ကန့်သတ်ချက်နှင့် Prompt Caching တို့ဖြင့် ချွေတာလည်ပတ်ခြင်း။',
      architecture: ['Event/Cron Trigger', 'Flash/Mini Classifier', 'Structured JSON Action', 'Human Approval Notification'],
      models: ['gemini-3.8-flash / gpt-6-luna API'],
      tools: [
        { name: 'n8n', slug: 'n8n', role: 'Orchestration' },
        { name: 'OpenAI API', role: 'Structured JSON outputs' },
      ],
      accounts: ['Prepaid API account ($5–$15/mo cap)', 'GitHub Free'],
      setupSteps: [
        'Add `MAX_STEPS` and `MAX_COST_USD` circuit breakers in every agent workflow.',
        'Log every tool call input/output for auditability.',
      ],
      setupStepsMy: [
        'Agent Workflow တိုင်းတွင် `MAX_STEPS` နှင့် `MAX_COST_USD` ကန့်သတ်ချက်များ ထည့်သွင်းပါ။',
        'Tool ခေါ်ယူမှုတိုင်းကို စစ်ဆေးနိုင်ရန် Audit Log သိမ်းဆည်းပါ။',
      ],
      security: 'Validate every LLM JSON output with a strict schema before passing to downstream APIs.',
      securityMy: 'LLM မှထွက်သော JSON တိုင်းကို Schema စစ်ဆေးပြီးမှသာ နောက်အဆင့် API သို့ ပို့ပါ။',
      estimatedCost: '$5–$15/mo',
      estimatedCostMy: '$5–$15/လ',
      learningPathHref: '/agents/#workflow-blueprints',
      docs: [{ label: 'Anthropic Building Effective Agents', url: 'https://www.anthropic.com/research/building-effective-agents' }],
    },
    pro: {
      summary: 'Production multi-agent orchestration with LangGraph, claude-sonnet-5-5 verifier models, MCP servers, and full observability.',
      summaryMy: 'LangGraph၊ Verifier မော်ဒယ်၊ MCP Server နှင့် စောင့်ကြည့်စစ်ဆေးရေးစနစ်ပါ Production Multi-Agent Stack။',
      architecture: ['Planner Agent', 'Scoped MCP Executor', 'Independent Verifier Agent', 'Human Gate & Audit Trail'],
      models: ['Routed Flash + claude-sonnet-5-5 verifier'],
      tools: [
        { name: 'Claude', slug: 'claude', role: 'Verifier & planner' },
        { name: 'n8n', slug: 'n8n', role: 'Enterprise triggers & alerts' },
      ],
      accounts: ['Managed cloud runner + API billing + observability'],
      setupSteps: [
        'Separate read-only researcher credentials from write-capable executor credentials.',
        'Run automated regression evals before changing prompts or model versions.',
      ],
      setupStepsMy: [
        'Read-only researcher credential နှင့် write executor credential များကို သီးခြားခွဲထားပါ။',
        'Prompt သို့မဟုတ် မော်ဒယ်မပြောင်းမီ regression eval များ စမ်းသပ်ပါ။',
      ],
      security: 'Enforce least-privilege OIDC/short-lived tokens and mandatory human approval on destructive writes.',
      securityMy: 'အချိန်တိုသုံး Token နှင့် အရေးကြီးပြင်ဆင်မှုတိုင်းအတွက် လူကိုယ်တိုင်အတည်ပြုချက် မဖြစ်မနေထားပါ။',
      estimatedCost: '$35–$80/mo',
      estimatedCostMy: '$35–$80/လ',
      learningPathHref: '/learn/#multi-agent-systems',
      docs: [{ label: 'LangGraph Docs', url: 'https://langchain-ai.github.io/langgraph/' }],
    },
  },
};

export default function StackBuilder({ locale }: Props) {
  const isMy = locale === 'my';
  const [persona, setPersona] = useState<PersonaKey>('developer');
  const [goal, setGoal] = useState<GoalKey>('coding');
  const [tier, setTier] = useState<TierKey>('zero');
  const [customGoal, setCustomGoal] = useState('');
  const [platform, setPlatform] = useState<PlatformKey>('web_cloud');
  const [privacy, setPrivacy] = useState<PrivacyKey>('public');
  const [hardware, setHardware] = useState<HardwareKey>('laptop_8gb');
  const [offlineOnly, setOfflineOnly] = useState(false);
  const [urlReady, setUrlReady] = useState(false);
  const [actionStatus, setActionStatus] = useState('');

  useEffect(() => {
    const restored = parseStackBuilderState(window.location.search);
    setPersona(restored.persona);
    setGoal(restored.goal);
    setTier(restored.tier);
    setPlatform(restored.platform);
    setPrivacy(restored.privacy);
    setHardware(restored.hardware);
    setCustomGoal(restored.requirements);
    setOfflineOnly(restored.offlineOnly);
    setUrlReady(true);
  }, []);

  useEffect(() => {
    if (!urlReady) return;
    const query = serializeStackBuilderState(window.location.search, {
      persona,
      goal,
      tier,
      platform,
      privacy,
      hardware,
      requirements: customGoal,
      offlineOnly,
    });
    const nextUrl = window.location.pathname + (query ? '?' + query : '') + window.location.hash;
    window.history.replaceState(
      { ...(window.history.state ?? {}), stackBuilder: true },
      '',
      nextUrl
    );
  }, [urlReady, persona, goal, tier, platform, privacy, hardware, customGoal, offlineOnly]);

  const copyPlanLink = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const fallbackInput = document.createElement('textarea');
        fallbackInput.value = shareUrl;
        fallbackInput.setAttribute('readonly', '');
        fallbackInput.style.position = 'fixed';
        fallbackInput.style.opacity = '0';
        document.body.appendChild(fallbackInput);
        let copied = false;
        try {
          fallbackInput.select();
          copied = document.execCommand('copy');
        } finally {
          fallbackInput.remove();
        }
        if (!copied) throw new Error('Clipboard copy command was rejected.');
      }
      setActionStatus(isMy ? 'ဤ Stack Builder လင့်ခ်ကို ကူးယူပြီးပါပြီ။' : 'Shareable plan link copied.');
    } catch {
      setActionStatus(isMy
        ? 'Clipboard ဖြင့် မကူးနိုင်ပါ။ Address bar မှ လင့်ခ်ကို ကိုယ်တိုင်ကူးယူပါ။'
        : 'Clipboard access is unavailable. Copy the address-bar URL manually.');
    }
  };

  const exportPlanMarkdown = () => {
    const goalLabel = isMy
      ? ({ coding: 'AI Coding နှင့် ဆော့ဖ်ဝဲဖန်တီးမှု', research: 'သုတေသနနှင့် စာရွက်စာတမ်းခွဲခြမ်းစိတ်ဖြာမှု', content: 'နှစ်ဘာသာအကြောင်းအရာနှင့် ဒီဇိုင်း', automation: 'AI Agent နှင့် Workflow Automation' } as const)[goal]
      : ({ coding: 'Coding & Development', research: 'Research & Documents', content: 'Bilingual Content & Design', automation: 'Agents & Workflow Automation' } as const)[goal];
    const tierLabel = isMy
      ? ({ zero: 'Route A — အခြေခံကုန်ကျစရိတ်', budget: 'Route B — Budget', pro: 'Route C — Professional' } as const)[tier]
      : ({ zero: 'Route A — Zero-Cost', budget: 'Route B — Budget', pro: 'Route C — Professional' } as const)[tier];
    const platformLabel = isMy
      ? ({ web_cloud: 'Web / Cloud Edge', desktop_local: 'Desktop / Local PC', cli_github: 'CLI / GitHub CI' } as const)[platform]
      : ({ web_cloud: 'Web / Cloud Edge', desktop_local: 'Desktop / Local PC', cli_github: 'CLI / GitHub CI' } as const)[platform];
    const privacyLabel = isMy
      ? ({ public: 'အများသုံး / Standard', confidential: 'လျှို့ဝှက် / Regulated' } as const)[privacy]
      : ({ public: 'Public / Standard', confidential: 'Confidential / Regulated' } as const)[privacy];
    const hardwareLabel = isMy
      ? ({ laptop_8gb: '8GB RAM Laptop', workstation_16gb: '16GB+ Workstation', cloud_only: 'Cloud-Only' } as const)[hardware]
      : ({ laptop_8gb: '8GB RAM Laptop', workstation_16gb: '16GB+ Workstation', cloud_only: 'Cloud-only / No Local GPU' } as const)[hardware];
    const headings = isMy
      ? {
          selection: 'ရွေးချယ်ထားသော သတ်မှတ်ချက်များ',
          requirements: 'Project လိုအပ်ချက်များ',
          architecture: 'စနစ်တည်ဆောက်ပုံ',
          tools: 'အကြံပြုကိရိယာများ',
          models: 'အသုံးပြုမည့် မော်ဒယ်များ',
          accounts: 'လိုအပ်သော အကောင့်များ',
          setup: 'တည်ဆောက်ရန် အဆင့်များ',
          security: 'လုံခြုံရေးနှင့် ကုန်ကျစရိတ်',
          cost: 'ခန့်မှန်းကုန်ကျစရိတ်',
          sources: 'မူရင်းစာရွက်စာတမ်းများ',
          link: 'မျှဝေရန် လင့်ခ်',
        }
      : {
          selection: 'Selected Configuration',
          requirements: 'Project Requirements',
          architecture: 'Architecture',
          tools: 'Recommended Tools',
          models: 'Recommended Models',
          accounts: 'Required Accounts',
          setup: 'Setup Steps',
          security: 'Security & Cost Guardrails',
          cost: 'Estimated Cost',
          sources: 'Official Documentation',
          link: 'Shareable Plan Link',
        };
    const safeRequirements = sanitizeStackBuilderRequirements(customGoal);
    const selectedRequirements = safeRequirements || (isMy ? 'မသတ်မှတ်ထားပါ။' : 'Not specified.');
    const lines = [
      '# AI ATLAS — Stack Blueprint',
      '',
      isMy ? computed.base.summaryMy : computed.base.summary,
      '',
      '## ' + headings.selection,
      '- ' + (isMy ? 'အခန်းကဏ္ဍ' : 'Persona') + ': ' + (isMy ? computed.personaProfile.labelMy : computed.personaProfile.labelEn),
      '- ' + (isMy ? 'ပန်းတိုင်' : 'Goal') + ': ' + goalLabel,
      '- ' + (isMy ? 'ဘတ်ဂျက်အဆင့်' : 'Budget tier') + ': ' + tierLabel,
      '- ' + (isMy ? 'ပလက်ဖောင်း' : 'Platform') + ': ' + platformLabel,
      '- ' + (isMy ? 'ကိုယ်ရေးလုံခြုံမှု' : 'Privacy') + ': ' + privacyLabel,
      '- ' + (isMy ? 'ဟာ့ဒ်ဝဲ' : 'Hardware') + ': ' + hardwareLabel,
      '- ' + (isMy ? 'Offline သီးသန့်' : 'Strict offline') + ': ' + (offlineOnly ? (isMy ? 'ဟုတ်ကဲ့' : 'Yes') : (isMy ? 'မဟုတ်ပါ' : 'No')),
      '- ' + (isMy ? 'Privacy အလိုက် Local-only mode' : 'Local-only mode from privacy setting') + ': ' + (computed.localOnlyMode ? (isMy ? 'ဖွင့်ထားသည်' : 'Enabled') : (isMy ? 'ပိတ်ထားသည်' : 'Disabled')),
      '',
      '## ' + headings.requirements,
      selectedRequirements,
      '',
      '## ' + headings.architecture,
      ...computed.architecture.map((item, index) => String(index + 1) + '. ' + item),
      '',
      '## ' + headings.tools,
      ...computed.tools.map((item) => '- ' + item.name + ': ' + item.role),
      '',
      '## ' + headings.models,
      ...computed.base.models.map((item) => '- ' + item),
      '',
      '## ' + headings.accounts,
      ...computed.accounts.map((item) => '- ' + item),
      '',
      '## ' + headings.setup,
      ...(isMy ? computed.setupStepsMy : computed.setupSteps).map((item) => '- ' + item),
      '',
      '## ' + headings.security,
      isMy ? computed.securityMy : computed.securityEn,
      '',
      '## ' + headings.cost,
      isMy ? computed.base.estimatedCostMy : computed.base.estimatedCost,
      '',
      '## ' + headings.sources,
      ...computed.base.docs.map((item) => '- [' + item.label + '](' + item.url + ')'),
      '',
      '## ' + headings.link,
      window.location.href,
      '',
    ].join('\n');

    try {
      const blob = new Blob([lines], { type: 'text/markdown;charset=utf-8' });
      const downloadUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = downloadUrl;
      anchor.download = isMy ? 'ai-atlas-stack-blueprint-my.md' : 'ai-atlas-stack-blueprint.md';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      setActionStatus(isMy ? 'Markdown Blueprint ကို ထုတ်ယူပြီးပါပြီ။' : 'Markdown blueprint export started.');
    } catch {
      setActionStatus(isMy ? 'Markdown ဖိုင် ထုတ်ယူ၍မရပါ။ ထပ်မံကြိုးစားပါ။' : 'The Markdown export could not be created. Please try again.');
    }
  };

  const computed = useMemo(() => {
    const base = BLUEPRINTS[goal][tier];
    const personaProfile = PERSONA_ADAPTATIONS[persona];
    const requiresLocalOnly = offlineOnly || privacy === 'confidential';
    const matchedRules = customGoal.trim()
      ? CUSTOM_KEYWORD_RULES.filter((rule) => rule.pattern.test(customGoal))
      : [];
    const suppressedRules = requiresLocalOnly
      ? matchedRules.filter((rule) => rule.tool?.slug && rule.tool.slug !== 'ollama')
      : [];
    const appliedRules = requiresLocalOnly
      ? matchedRules.filter((rule) => rule.id !== 'mcp-github-agents')
      : matchedRules;

    const architecture = [...base.architecture];
    const tools = [...base.tools];
    const accounts = [...base.accounts, personaProfile.extraAccount];
    const setupSteps = [...base.setupSteps, personaProfile.extraStepEn];
    const setupStepsMy = [...base.setupStepsMy, personaProfile.extraStepMy];
    const securityNotesEn = [base.security, personaProfile.securityNoteEn];
    const securityNotesMy = [base.securityMy, personaProfile.securityNoteMy];

    for (const rule of appliedRules) {
      if (!architecture.includes(rule.archNode)) architecture.push(rule.archNode);
      if (rule.tool && (!requiresLocalOnly || rule.tool.slug === 'ollama') && !tools.some((tool) => tool.name === rule.tool?.name)) tools.push(rule.tool);
      setupSteps.push(rule.stepEn);
      setupStepsMy.push(rule.stepMy);
      securityNotesEn.push(rule.securityEn);
      securityNotesMy.push(rule.securityMy);
    }

    if (!requiresLocalOnly && platform === 'desktop_local' && !architecture.includes('Desktop Local Runtime (Ollama / LM Studio)')) {
      architecture.push('Desktop Local Runtime (Ollama / LM Studio)');
      setupSteps.push('Package workflows for local desktop execution with zero mandatory cloud runtime.');
      setupStepsMy.push('Cloud မလိုအပ်ဘဲ Desktop စက်တွင်း၌သာ လည်ပတ်နိုင်အောင် တည်ဆောက်ပါ။');
    } else if (!requiresLocalOnly && platform === 'cli_github' && !architecture.includes('CLI + GitHub Actions Pipeline')) {
      architecture.push('CLI + GitHub Actions Pipeline');
      setupSteps.push('Expose repeatable CLI scripts and wire them into read-only GitHub Actions checks.');
      setupStepsMy.push('CLI script များဖြင့် တည်ဆောက်ပြီး read-only GitHub Actions တွင် ချိတ်ဆက်ပါ။');
    }

    const localOnlyConflicts: string[] = [];
    let effectiveBase = base;
    let effectivePersona = personaProfile;

    if (requiresLocalOnly) {
      architecture.splice(0, architecture.length,
        'Local desktop workstation',
        'Ollama local model runtime',
        'Encrypted local files / SQLite index',
        'Local Markdown / CSV export'
      );
      tools.splice(0, tools.length, {
        name: 'Ollama',
        slug: 'ollama',
        role: 'Local model inference only',
      });
      accounts.splice(0, accounts.length, 'Local Ollama installation; no third-party cloud account required for local inference.');
      setupSteps.splice(0, setupSteps.length,
        'Install Ollama and download a model whose licence permits your intended use.',
        'Keep documents, embeddings, indexes and exports on encrypted local storage.',
        'Disable outbound API calls and telemetry, then verify the workflow with the network disconnected.'
      );
      setupStepsMy.splice(0, setupStepsMy.length,
        'Ollama ကို ထည့်သွင်းပြီး မိမိအသုံးပြုမှုနှင့် ကိုက်ညီသော license ရှိသည့် model ကို download လုပ်ပါ။',
        'စာရွက်စာတမ်း၊ embedding၊ index နှင့် export ဖိုင်များကို encrypted local storage တွင်သာ သိမ်းပါ။',
        'ပြင်ပ API ခေါ်ဆိုမှုနှင့် telemetry ကိုပိတ်ပြီး network ဖြုတ်ထားစဉ် အလုပ်လုပ်ကြောင်း စမ်းသပ်ပါ။'
      );
      securityNotesEn.splice(0, securityNotesEn.length,
        'Local-only mode: do not submit confidential content to cloud chat, API, hosted notebooks or external workflow services. Confirm model licence, device encryption, backup controls and offline behaviour.'
      );
      securityNotesMy.splice(0, securityNotesMy.length,
        'Local-only mode ဖြစ်သောကြောင့် လျှို့ဝှက်ဒေတာကို cloud chat၊ API၊ hosted notebook သို့မဟုတ် ပြင်ပ workflow service များသို့ မပို့ပါနှင့်။ Model license၊ device encryption၊ backup control နှင့် offline လည်ပတ်မှုကို စစ်ဆေးပါ။'
      );
      // Keep local-safe refinements such as Myanmar Unicode validation and local RAG,
      // without retaining their hosted service dependencies.
      for (const rule of appliedRules.filter((item) => ['bilingual-myanmar', 'rag-documents'].includes(item.id))) {
        if (!architecture.includes(rule.archNode)) architecture.push(rule.archNode);
        setupSteps.push(rule.stepEn);
        setupStepsMy.push(rule.stepMy);
        securityNotesEn.push(rule.securityEn);
        securityNotesMy.push(rule.securityMy);
      }
      effectiveBase = {
        ...base,
        summary: 'Offline-only local baseline. Cloud services and external accounts are excluded from this recommendation.',
        summaryMy: 'စက်တွင်း Offline-only အခြေခံပုံစံဖြစ်သည်။ Cloud service နှင့် ပြင်ပ account များကို အကြံပြုချက်မှ ဖယ်ထားသည်။',
        models: ['Locally downloaded open-weight model (check the model licence and hardware requirements)'],
        estimatedCost: '$0 local runtime software; hardware, electricity and model licensing are separate.',
        estimatedCostMy: 'Local runtime software $0 ဖြစ်သော်လည်း hardware၊ လျှပ်စစ်နှင့် model license ကုန်ကျစရိတ် သီးခြားဖြစ်သည်။',
        docs: [{ label: 'Ollama Documentation', url: 'https://docs.ollama.com/' }],
      };
      effectivePersona = {
        ...personaProfile,
        costModifierEn: 'Cloud subscriptions are excluded; device, power and model costs are separate.',
        costModifierMy: 'Cloud subscription မပါဝင်ပါ။ စက်ပစ္စည်း၊ လျှပ်စစ်နှင့် model ကုန်ကျစရိတ် သီးခြားဖြစ်သည်။',
      };

      if (platform !== 'desktop_local') {
        localOnlyConflicts.push(isMy
          ? 'Local-only/Confidential အခြေအနေတွင် Desktop / Local PC ကို ရွေးပါ။ လက်ရှိ Web/Cloud သို့မဟုတ် GitHub CI ပလက်ဖောင်းနှင့် မကိုက်ညီပါ။'
          : 'Local-only/Confidential mode requires Desktop / Local PC. The selected Web/Cloud or GitHub CI platform is not compatible.');
      }
      if (hardware === 'cloud_only') {
        localOnlyConflicts.push(isMy
          ? 'Cloud-only ဟာ့ဒ်ဝဲသည် Local-only လိုအပ်ချက်နှင့် မကိုက်ညီပါ။ Local model ကို လည်ပတ်နိုင်သည့် စက်လိုအပ်သည်။'
          : 'Cloud-only hardware cannot satisfy a local-only requirement. A device capable of running the selected local model is required.');
      }
    }

    if (!requiresLocalOnly) {
      if (hardware === 'laptop_8gb') {
        setupSteps.push('Hardware limit (8GB RAM): choose small quantized models that fit available memory; performance depends on the actual device.');
        setupStepsMy.push('8GB RAM ကန့်သတ်ချက်ရှိသောကြောင့် မိမိစက်၏ memory နှင့် ကိုက်ညီသည့် quantized model အသေးများကို ရွေးချယ်ပါ။');
      } else if (hardware === 'workstation_16gb') {
        setupSteps.push('Workstation (16GB+ RAM/VRAM): choose model size and quantization based on actual available memory and workload.');
        setupStepsMy.push('16GB+ Workstation ဖြစ်သော်လည်း model အရွယ်အစားနှင့် quantization ကို ရရှိသော memory အလိုက် ရွေးချယ်ပါ။');
      } else if (hardware === 'cloud_only') {
        setupSteps.push('Cloud-only hardware: use a provider with explicit data-processing terms and prepaid billing caps; do not send confidential content without approval.');
        setupStepsMy.push('Cloud-only စက်ဖြစ်ပါက data-processing စည်းကမ်းရှင်းလင်းသော provider နှင့် prepaid billing limit ကိုသုံးပါ။ ခွင့်ပြုချက်မရှိဘဲ လျှို့ဝှက်ဒေတာ မပို့ပါနှင့်။');
      }
    }

    const outOfScopeManualDesign = OUT_OF_SCOPE_PATTERN.test(customGoal);
    return {
      base: effectiveBase,
      personaProfile: effectivePersona,
      matchedRules: appliedRules,
      suppressedRules,
      localOnlyMode: requiresLocalOnly,
      localOnlyConflict: localOnlyConflicts.length > 0,
      localOnlyConflictMessage: localOnlyConflicts.join(' '),
      architecture,
      tools,
      accounts,
      setupSteps,
      setupStepsMy,
      securityEn: securityNotesEn.join(' '),
      securityMy: securityNotesMy.join(' '),
      outOfScopeManualDesign,
    };
  }, [isMy, persona, goal, tier, customGoal, platform, privacy, hardware, offlineOnly]);

  return (
    <div className="space-y-8" data-testid="ai-stack-builder">
      {/* Controls */}
      <div className="atlas-panel p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)]">
            {isMy ? 'သင့်ရည်မှန်းချက်ကို သတ်မှတ်ပါ' : 'Set your objective'}
          </p>
          <span
            className="border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
            data-testid="stack-deterministic-badge"
          >
            {isMy ? 'စည်းမျဉ်းအခြေခံ · Deterministic · LLM API မသုံးပါ' : 'Rule-based & deterministic · No LLM API'}
          </span>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <div>
            <label htmlFor="sb-persona" className="block text-xs font-medium text-[var(--text-secondary)]">
              {isMy ? 'သင့်အခန်းကဏ္ဍ (Role)' : 'Your Role'}
            </label>
            <select
              id="sb-persona"
              value={persona}
              onChange={(e) => setPersona(e.target.value as PersonaKey)}
              className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              {(Object.keys(PERSONA_ADAPTATIONS) as PersonaKey[]).map((key) => (
                <option key={key} value={key}>
                  {isMy ? PERSONA_ADAPTATIONS[key].labelMy : PERSONA_ADAPTATIONS[key].labelEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sb-goal" className="block text-xs font-medium text-[var(--text-secondary)]">
              {isMy ? 'အဓိကလုပ်ဆောင်လိုသော ပန်းတိုင်' : 'Primary Workflow Goal'}
            </label>
            <select
              id="sb-goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value as GoalKey)}
              className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="coding">{isMy ? 'AI Coding, GitHub & Web/App Development' : 'AI Coding, GitHub & App Development'}</option>
              <option value="research">{isMy ? 'Document Research, RAG & Synthesis' : 'Document Research, RAG & Synthesis'}</option>
              <option value="content">{isMy ? 'Bilingual Writing, Design & Multimodal' : 'Bilingual Writing, Design & Multimodal'}</option>
              <option value="automation">{isMy ? 'AI Agents, MCP & Workflow Automation' : 'AI Agents, MCP & Workflow Automation'}</option>
            </select>
          </div>

          <div>
            <label htmlFor="sb-custom" className="block text-xs font-medium text-[var(--text-secondary)]">
              {isMy ? 'လိုအပ်ချက် Keyword (ဥပမာ — offline, Myanmar, PDF, MCP)' : 'Project Requirements (e.g. offline, Myanmar, PDF, MCP)'}
            </label>
            <input
              id="sb-custom"
              type="text"
              value={customGoal}
              onChange={(e) => setCustomGoal(e.target.value)}
              placeholder={isMy ? 'ဥပမာ — offline Myanmar PDF RAG' : 'e.g., offline Myanmar PDF RAG'}
              maxLength={STACK_BUILDER_MAX_REQUIREMENTS_LENGTH}
              aria-describedby="sb-custom-help sb-custom-privacy-note"
              className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
              {isMy
                ? 'ဤနေရာတွင် ထည့်သော Keyword များသည် ကြိုတင်သတ်မှတ်ထားသော pattern များကိုသာ ကိုက်ညီစေသည်။ အလွတ်စာသားကို AI က အဓိပ္ပာယ်ဖော်ခြင်း မဟုတ်ပါ။'
                : 'Keywords are matched against a small set of predefined rules. Free text is not interpreted semantically by an AI model.'}
            </p>
            <p id="sb-custom-help" className="mt-1 text-[10px] text-[var(--text-secondary)]">
              {Array.from(customGoal).length}/{STACK_BUILDER_MAX_REQUIREMENTS_LENGTH}
            </p>
            <p id="sb-custom-privacy-note" className="mt-1.5 text-[10px] leading-relaxed text-[var(--text-secondary)]">
              {privacy === 'confidential' || offlineOnly
                ? (isMy
                    ? 'Confidential/Offline mode တွင် ဤစာသားကို Share URL ထဲ မသိမ်းပါ။ Markdown ကို ကိုယ်တိုင် export လုပ်နိုင်သည်။'
                    : 'In Confidential/Offline mode this note is excluded from the share URL. You can export the blueprint locally as Markdown.')
                : (isMy
                    ? 'Public mode တွင် ဤစာသားကို Share URL ထဲ သိမ်းမည်ဖြစ်သည်။ Password၊ ကိုယ်ရေးအချက်အလက် သို့မဟုတ် လျှို့ဝှက်စာသား မထည့်ပါနှင့်။'
                    : 'In Public mode this note is stored in the share URL. Do not enter passwords, personal identifiers or confidential content.')}
            </p>
            {computed.matchedRules.length > 0 && (
              <p className="mt-1 text-[11px] text-[var(--accent-primary)]">
                {isMy ? 'ကိုက်ညီသောစည်းမျဉ်းများ:' : 'Matched rules:'}{' '}
                {computed.matchedRules.map((rule) => isMy ? rule.badgeMy : rule.badgeEn).join(' · ')}
              </p>
            )}
          </div>
        </div>

        {/* Platform, Privacy, Hardware & Offline Constraints */}
        <div className="mt-5 grid gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="sb-platform" className="block text-xs font-medium text-[var(--text-secondary)]">
              {isMy ? 'အသုံးပြုမည့် ပလက်ဖောင်း' : 'Target Platform'}
            </label>
            <select
              id="sb-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as PlatformKey)}
              className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="web_cloud">{isMy ? 'Web / Cloud Edge' : 'Web / Cloud Edge'}</option>
              <option value="desktop_local">{isMy ? 'Desktop / Local PC' : 'Desktop / Local PC'}</option>
              <option value="cli_github">{isMy ? 'CLI / GitHub CI' : 'CLI / GitHub CI'}</option>
            </select>
          </div>

          <div>
            <label htmlFor="sb-privacy" className="block text-xs font-medium text-[var(--text-secondary)]">
              {isMy ? 'ဒေတာလုံခြုံရေးအဆင့်' : 'Data Privacy Level'}
            </label>
            <select
              id="sb-privacy"
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value as PrivacyKey)}
              className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="public">{isMy ? 'အများသုံး / Standard' : 'Public / Standard'}</option>
              <option value="confidential">{isMy ? 'လျှို့ဝှက် / Regulated' : 'Confidential / Regulated'}</option>
            </select>
          </div>

          <div>
            <label htmlFor="sb-hardware" className="block text-xs font-medium text-[var(--text-secondary)]">
              {isMy ? 'ကွန်ပျူတာ ဟာ့ဒ်ဝဲအဆင့်' : 'Hardware Constraint'}
            </label>
            <select
              id="sb-hardware"
              value={hardware}
              onChange={(e) => setHardware(e.target.value as HardwareKey)}
              className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="laptop_8gb">{isMy ? '8GB RAM Laptop' : '8GB RAM Laptop (3B–7B)'}</option>
              <option value="workstation_16gb">{isMy ? '16GB+ Workstation' : '16GB+ Workstation (14B–32B)'}</option>
              <option value="cloud_only">{isMy ? 'Cloud-Only (GPU မရှိ)' : 'Cloud-Only (No Local GPU)'}</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex min-h-10 w-full cursor-pointer items-center gap-2.5 border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]">
              <input
                id="sb-offline"
                type="checkbox"
                checked={offlineOnly}
                onChange={(e) => setOfflineOnly(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-primary)]"
              />
              <span>{isMy ? 'အော့ဖ်လိုင်းသီးသန့် (Offline-Only)' : 'Strict Offline / Air-Gapped'}</span>
            </label>
          </div>
        </div>

        {/* 3-Tier Stack Switcher */}
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label={isMy ? 'ဘတ်ဂျက်အဆင့် ရွေးချယ်ရန်' : 'Budget stack tier'}>
          {([
            ['zero', isMy ? 'Route A — $0 ဆော့ဖ်ဝဲ Stack' : 'Route A — Zero-Cost Stack'],
            ['budget', isMy ? 'Route B — Budget Stack' : 'Route B — Budget Stack'],
            ['pro', isMy ? 'Route C — Professional Stack' : 'Route C — Professional Stack'],
          ] as [TierKey, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tier === key}
              onClick={() => setTier(key)}
              className={`min-h-10 border px-4 py-2 font-mono text-xs font-semibold transition-colors ${
                tier === key
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Generated Blueprint */}
      <div className="atlas-panel p-5 sm:p-8" data-testid="stack-blueprint-output">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)]">
              {`AI STACK BLUEPRINT · ${persona.toUpperCase()} · ${tier.toUpperCase()}`}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              {customGoal.trim()
                ? `${customGoal.trim()} — ${isMy ? 'အကြံပြု AI Stack' : 'Curated AI Stack'}`
                : isMy
                  ? 'အကြံပြု AI တည်ဆောက်ရေး Blueprint'
                  : 'Curated Implementation Blueprint'}
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-[var(--text-secondary)]">
              {isMy ? computed.base.summaryMy : computed.base.summary}
            </p>
            <p className="mt-2 max-w-3xl text-xs text-[var(--text-primary)]" data-testid="stack-persona-focus">
              <span className="font-mono uppercase text-[var(--accent-secondary)]">
                {isMy ? `${computed.personaProfile.labelMy}: ` : `${computed.personaProfile.labelEn} Focus: `}
              </span>
              {isMy ? computed.personaProfile.focusMy : computed.personaProfile.focusEn}
            </p>
            {computed.matchedRules.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2" data-testid="stack-matched-rules">
                {computed.matchedRules.map((rule) => (
                  <span
                    key={rule.id}
                    className="border border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/10 px-2 py-0.5 font-mono text-[11px] text-[var(--accent-primary)]"
                  >
                    + {isMy ? rule.badgeMy : rule.badgeEn}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-1 text-right">
            <div className="border border-[var(--status-free)]/50 bg-[var(--status-free)]/10 px-4 py-2.5 font-mono text-xs font-bold text-[var(--status-free)]">
              {isMy ? computed.base.estimatedCostMy : computed.base.estimatedCost}
            </div>
            <p className="font-mono text-[11px] text-[var(--text-secondary)]">
              {isMy ? computed.personaProfile.costModifierMy : computed.personaProfile.costModifierEn}
            </p>
            <p className="mt-1 max-w-xs text-[10px] leading-relaxed text-[var(--text-secondary)]">
              {isMy ? 'ခန့်မှန်းတန်ဖိုးသာဖြစ်ပြီး vendor checkout နှင့် ဒေသအလိုက် ဈေးနှုန်းကို ပြန်စစ်ပါ။' : 'Indicative estimate only; confirm current vendor checkout and regional pricing.'}
            </p>
          </div>
        </div>

        {computed.outOfScopeManualDesign && (
          <div
            className="mt-5 border border-amber-400/60 bg-amber-500/10 p-4 text-xs text-amber-200"
            data-testid="stack-manual-design-notice"
          >
            <p className="font-mono font-bold uppercase tracking-wider text-amber-300">
              {isMy ? 'လိုအပ်ချက်အလိုက် ကိုယ်ပိုင် Architecture တည်ဆောက်ရန် လိုအပ်သည်' : 'Custom architecture design needed'}
            </p>
            <p className="mt-1 leading-relaxed">
              {isMy
                ? 'သင့်တောင်းဆိုချက်တွင် အထူးစည်းမျဉ်းကန့်သတ်ချက် သို့မဟုတ် Enterprise စနစ် (ဥပမာ HIPAA/PCI/Medical/70B Pretraining) ပါဝင်နေပါသည်။ ဤ စည်းမျဉ်းအခြေခံ Catalog သည် အခြေခံ Blueprint ကိုသာ ဖော်ပြနိုင်ပြီး လုံခြုံရေးအင်ဂျင်နီယာဖြင့် သီးခြားဒီဇိုင်းရေးဆွဲရန် လိုအပ်ပါသည်။'
                : 'Your project note mentions specialized regulated or custom-training requirements (e.g., HIPAA, PCI, medical, biometric, or large-scale pretraining) beyond this rule-based catalogue. Use the baseline below only as a starting reference and engage manual security & systems architecture design.'}
            </p>
          </div>
        )}

        {computed.localOnlyMode && (
          <div
            className="mt-5 border border-[var(--status-free)]/50 bg-[var(--status-free)]/10 p-4 text-xs text-[var(--text-secondary)]"
            data-testid="stack-local-only-notice"
          >
            <p className="font-mono font-bold uppercase tracking-wider text-[var(--status-free)]">
              {isMy ? 'Local-only အကြံပြုချက်' : 'Local-only recommendation'}
            </p>
            <p className="mt-1 leading-relaxed">
              {isMy
                ? 'Cloud-based tool နှင့် ပြင်ပ account များကို ဖယ်ထားပြီး local Ollama ကိုသာ အကြံပြုထားသည်။ Model license နှင့် hardware ကို သီးခြားစစ်ဆေးပါ။'
                : 'Cloud tools and external accounts have been removed from this recommendation. Only local Ollama inference is listed; review model licensing and hardware fit separately.'}
            </p>
            {computed.suppressedRules.length > 0 && (
              <p className="mt-2 leading-relaxed">
                {isMy ? 'Cloud service နှင့် ချိတ်ဆက်သော tool များကို ဖယ်ထားသည်: ' : 'Cloud-linked tools omitted: '}
                {computed.suppressedRules.map((rule) => rule.tool?.name ?? (isMy ? rule.badgeMy : rule.badgeEn)).join(' · ')}
              </p>
            )}
          </div>
        )}

        {computed.localOnlyConflict && (
          <div
            className="mt-4 border border-amber-400/60 bg-amber-500/10 p-4 text-xs text-amber-200"
            data-testid="stack-local-only-conflict"
          >
            <p className="font-mono font-bold uppercase tracking-wider text-amber-300">
              {isMy ? 'ရွေးချယ်ထားသော ကန့်သတ်ချက်များ မကိုက်ညီပါ' : 'Selected constraints conflict'}
            </p>
            <p className="mt-1 leading-relaxed">{computed.localOnlyConflictMessage}</p>
          </div>
        )}

        {/* Visual Architecture Flow */}
        <div className="mt-6">
          <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
            {isMy ? 'စနစ်တည်ဆောက်ပုံ စီးဆင်းမှု (Architecture Flow)' : 'Recommended Architecture Flow'}
          </h3>
          <ol className="mt-3 flex flex-wrap items-center gap-2">
            {computed.architecture.map((node, i) => (
              <li key={node} className="flex items-center gap-2">
                <span className="border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]">
                  {String(i + 1).padStart(2, '0')}. {node}
                </span>
                {i < computed.architecture.length - 1 && (
                  <span className="font-mono text-xs text-[var(--accent-primary)]" aria-hidden="true">→</span>
                )}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Tools & Accounts */}
          <div className="space-y-5">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                {isMy ? 'အကြံပြု မော်ဒယ်နှင့် ကိရိယာများ (Non-Affiliate)' : 'Tools & Models (Zero Affiliate Bias)'}
              </h3>
              <ul className="mt-2.5 space-y-2 text-sm" data-testid="stack-recommended-tools">
                {computed.tools.map((tool) => (
                  <li key={tool.name} className="flex items-center justify-between border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
                    {tool.slug ? (
                      <a href={localizedPath(`/tools/${tool.slug}/`, locale)} className="font-semibold text-[var(--accent-primary)] hover:underline">
                        {tool.name}
                      </a>
                    ) : (
                      <span className="font-semibold">{tool.name}</span>
                    )}
                    <span className="text-xs text-[var(--text-secondary)]">{tool.role}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                {isMy ? 'အသုံးပြုမည့် မော်ဒယ်များ' : 'Recommended Models'}
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--text-secondary)]" data-testid="stack-recommended-models">
                {computed.base.models.map((model) => <li key={model}>{model}</li>)}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                {isMy ? 'လိုအပ်သော အကောင့်များ' : 'Required Accounts'}
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--text-secondary)]">
                {computed.accounts.map((acc) => <li key={acc}>{acc}</li>)}
              </ul>
            </div>
          </div>

          {/* Setup & Security */}
          <div className="space-y-5">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                {isMy ? 'အဆင့်ဆင့် စတင်တည်ဆောက်နည်း' : 'Setup Instructions'}
              </h3>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-[var(--text-primary)]">
                {(isMy ? computed.setupStepsMy : computed.setupSteps).map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="border-l-2 border-[var(--accent-crimson)] bg-[var(--bg-canvas)] p-4">
              <p className="font-mono text-xs font-semibold uppercase text-[var(--accent-crimson)]">
                {isMy ? 'လုံခြုံရေးနှင့် ကုန်ကျစရိတ် သတိပြုရန်' : 'Security & Cost Guardrail'}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {isMy ? computed.securityMy : computed.securityEn}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!urlReady} onClick={() => void copyPlanLink()} className="min-h-11 border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]">
              {isMy ? 'Plan လင့်ခ်ကူးရန်' : 'Copy share link'}
            </button>
            <button type="button" disabled={!urlReady} onClick={exportPlanMarkdown} className="min-h-11 border border-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)]">
              {isMy ? 'Markdown ထုတ်ယူရန်' : 'Export Markdown'}
            </button>
          </div>
          <p role="status" aria-live="polite" className="min-h-5 text-xs text-[var(--text-secondary)]">{actionStatus}</p>
        </div>

        {/* Learning & Official Docs */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5">
          <div className="flex flex-wrap gap-3 text-xs">
            {computed.base.docs.map((doc) => (
              <a
                key={doc.url}
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[var(--accent-primary)] hover:underline"
              >
                {doc.label} ↗
              </a>
            ))}
          </div>
          <a
            href={localizedPath(computed.base.learningPathHref, locale)}
            className="min-h-10 border border-[var(--accent-primary)] px-4 py-2 font-mono text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)]"
          >
            {isMy ? 'သက်ဆိုင်ရာ သင်ခန်းစာဖွင့်ရန် →' : 'Open Matching Learning Path →'}
          </a>
        </div>
      </div>
    </div>
  );
}
