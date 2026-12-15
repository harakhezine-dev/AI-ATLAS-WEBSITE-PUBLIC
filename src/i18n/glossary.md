# AI ATLAS English–Myanmar Translation Glossary (Unicode)

All Myanmar content uses standard **Myanmar Unicode** (never Zawgyi). Official company, product, and model names (`Google Gemini`, `ChatGPT`, `Claude Code`, `Ollama`, `Meta Llama`, `GitHub Copilot`, `NotebookLM`, etc.) remain in their original English spelling.

| English Term | Myanmar Unicode Equivalent | Usage Context |
| :--- | :--- | :--- |
| Artificial Intelligence | ဉာဏ်ရည်တု (Artificial Intelligence) | Headings, hero copy, and introductory explanations |
| AI Tools | AI ကိရိယာများ | Navigation, directory, and cards |
| AI Directory | AI ကိရိယာများ လမ်းညွှန် | Primary navigation and directory heading |
| Discover | ရှာဖွေလေ့လာရန် / ရှာဖွေတွေ့ရှိရန် | Action buttons vs. descriptive prose |
| Compare | နှိုင်းယှဉ်ရန် | Navigation, compare actions, and matrix |
| Use Cases | လက်တွေ့အသုံးချမှုများ | Role-based workflows |
| Learning Center | လေ့လာရေးစင်တာ | Structured learning tracks |
| Updates | စိစစ်ပြီး AI သတင်းများ | Verified AI industry updates |
| About | AI ATLAS အကြောင်း | Editorial standards & creator stewardship |
| Pricing | ဈေးနှုန်း | Filters, badges, and tool detail pages |
| Open Source | Open Source (အခမဲ့ကုဒ်ဖွင့်) | Filter options and open-weight explanations |
| Freemium | Freemium (အခမဲ့ + အခပေး) | Pricing badge & comparison table |
| Paid | အခပေး (Paid) | Pricing badge |
| Privacy | ကိုယ်ရေးအချက်အလက်လုံခြုံမှု | Privacy & security explanations |
| Accessibility | အသုံးပြုနိုင်မှုအဆင်ပြေခြင်း (Accessibility) | Accessibility and standards copy |
| Verified Official | တရားဝင်စိစစ်ပြီး | Verification badge |
| Pending Verification | စိစစ်ရန်ကျန်ရှိ | Verification badge |
| Reset filters | စစ်ထုတ်မှုများ ပြန်လည်သတ်မှတ်ရန် | Directory filter reset action |
| Creator and Maintainer | ဖန်တီးသူနှင့် ထိန်းသိမ်းစောင့်ရှောက်သူ | Attribution for Aung Myint Mo |


## Intentionally Retained English Terms

To preserve technical clarity and avoid ambiguous literal translations, the following remain in original English (paired with Myanmar explanations where helpful):
- Official product, company, and model names (`Google Gemini`, `Gemini 4 Neon / Carbon / Hydrogen`, `ChatGPT`, `Claude`, `Claude Code`, `GitHub Copilot`, `Midjourney`, `Ideogram`, `Runway`, `Google Veo`, `ElevenLabs`, `Suno`, `Grammarly`, `Perplexity`, `NotebookLM`, `n8n`, `Notion AI`, `HubSpot Breeze AI`, `Fin AI Agent`, `Intercom`, `Julius AI`, `Google Colab AI`, `Khanmigo`, `Duolingo`, `Canva Magic Studio`, `Recraft`, `LangGraph`, `CrewAI`, `Ollama`, `Meta Llama`, `Hugging Face`, `Google AI Studio`).
- Platform names (`Web`, `Android`, `iOS`, `API`, `CLI`, `Docker`, `VS Code`, `JetBrains`, `macOS`, `Linux`, `Windows`, `Discord`).
- Standard developer/AI identifiers (`1M-token context window`, `Open-Weight`, `MIT`, `SDK`, `REST API`, `JSON`, `SVG`, `CSV`, `PDF`, `GPU`, `CPU`, `RAM/VRAM`, `Quantization`, `Modelfile`, `Rate limit`, `Prepay`, `Helpdesk`, `CRM`, `SOP`).

## Owner / Native-Speaker Editorial Review Checklist

Automated validation (`scripts/qa/validate-i18n.mjs`) verifies completeness, array parity, NFC normalization, and absence of Zawgyi-characteristic codepoints, but **does not substitute for native Myanmar editorial review**. Recommended spots for owner review:
1. **Complex pricing disclosures**: `claude`, `perplexity`, `intercom-fin`, `khanmigo`, `ollama`, and `google-ai-studio` (`pricingSummary` & `limitations`) — confirm exact Myanmar legal/financial nuance for regional restrictions, seat minimums, outcome billing, and Developer Program credit redemption.
2. **Developer & AI idioms**: Verify natural tone for `Agentic`, `Stateful Orchestration`, `Human-in-the-loop` (`လူသားအတည်ပြုချက်`), `Hallucination` (`မှားယွင်းဖန်တီးဖြေဆိုမှု`), and `Socratic tutoring` (`မေးခွန်းများဖြင့် အဆင့်ဆင့်လမ်းညွှန်သင်ကြားမှု`).
3. **Verification evidence notes**: Review all 9 `Verified Official` tool `verificationNotes` entries for conciseness on mobile viewports (`360px`–`430px`).
