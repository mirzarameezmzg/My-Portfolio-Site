# Rahnuma research and design decisions

Public reference review, 9 December 2026. “Documented” means the feature was evidenced in a public case study, product page or help page. It does not mean that an authenticated implementation or private analytics were inspected.

| Reference | Observed pattern | Applied to Rahnuma |
| --- | --- | --- |
| [Semaa](https://semaa.dev/) | The homepage introduces a named portfolio assistant | Named launcher with a clear question scope |
| [Miguel Clavel](https://github.com/miguelclavel/chat-portfolio) | Source repository documents résumé and case study grounding and recruiter matching. Live chat endpoint was not retrievable by web search | Verified answers with role-relevant evidence and no assumed fit |
| [Wassim Nasr](https://www.cssdesignawards.com/sites/a-portfolio-you-can-talk-to/50496/) | Award entry documents conversational exploration of work and experience | Suggested project and experience questions |
| [Carmen Lee](https://carmenlee.co/work/portfolio-website) | Case study documents live chat and a human résumé request flow | Assistant leaves confirmation and sensitive details to normal contact |
| [Andy Reff](https://andrewreff.com/projects/a-portfolio-that-talks-back) | Case study documents portfolio grounding and typed or spoken interaction | Browser speech as an optional input alongside text and cited replies |
| [Bruno Simon](https://bruno-simon.com/) | Public interactive portfolio has clear interaction hints, audio controls and device-specific help | Visible controls and intentional motion within the assistant |
| [PortfolioOS](https://www.portfolios.chat/) | Product page presents recruiter questions linked to portfolio and résumé materials | Point recruiters to existing evidence rather than infer suitability |
| [Perplexity](https://www.perplexity.ai/changelog/role-based-access-controls-api-credentials-and-brain-for-max) | Public changelog documents access to supporting sources inside the conversation | Clickable evidence next to the relevant reply |
| [ChatGPT](https://help.openai.com/en/articles/6825453-chatgpt-%E7%89%88%E6%9C%AC%E8%AA%AA%E6%98%8E) | Public notes document spoken output beside text | Keep voice independent of the written response |
| [Microsoft Copilot](https://support.microsoft.com/en-gb/microsoft-365-copilot/supported-languages-for-microsoft-365-copilot?nochrome=true) | Official support distinguishes language support | Separate text support from physical speech verification |
| [Gemini Gems](https://support.google.com/gemini/answer/15235603) | Official help documents task-specific instructions | Narrow assistant scope to this portfolio |
| [Notion AI](https://www.notion.com/help/enterprise-search) | Public help documents searching known workspace content | Use an allowlisted professional fact catalogue |
| [Awwwards](https://www.awwwards.com/) | Design-discovery reference, no specific assistant claim | Use as a discovery source |
| [CSS Design Awards](https://www.cssdesignawards.com/) | Design-discovery reference with the Wassim Nasr entry above | Separate visual awards from functional evidence |
| [SiteInspire](https://www.siteinspire.com/) | Design catalogue, no specific assistant claim | Avoid using attractive presentation as proof of assistant quality |
| [Wall of Portfolios](https://www.wallofportfolios.in/) | Portfolio-discovery reference, no verified assistant claim | Preserve independent navigation and visible work |
| [Muddaser](https://muddaser.com/) | Portfolio visual reference, no verified assistant claim in this pass | Keep the approved cinematic hero visually primary |

Twelve entries are specific portfolios or conversational products. Five are visual or discovery references. The brief's target of fifteen independently evaluated conversational interfaces is only partially met. This was a public-document review plus targeted browser interaction, with no comparative screen-reader or mobile-voice evaluation of third-party references.

## Identity conflicts

A public search surfaced [RaahNuma](https://raahnuma.com.pk/terms/), an existing Pakistan career-guidance service using a similar name and a Career Compass feature. The name therefore should not be treated as unique or legally cleared. Rahnuma is presented as Mirza Rameez's portfolio assistant. Its ring, directional pointer and small offset cross are an original vector treatment. The existing MR professional logo remains separate and unchanged. No claim of exclusive rights is made.

## Provider alternatives

- [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) has a documented 10,000-neuron daily allocation and uses a server-side Worker binding. Its documented free plan and SQLite Durable Objects support the proposed architecture. Account eligibility and billing must still be verified before activation.
- [Gemini API](https://ai.google.dev/gemini-api/docs/pricing) has model-specific free access. Its free tier has different data-use conditions. Confirm regional eligibility and the current model terms before running visitor questions.
- [Groq](https://console.groq.com/docs/rate-limits) documents model- and plan-specific limits. Use a server-held key if evaluated. No account inference or data-handling evaluation was completed.
- [Hugging Face Inference Providers](https://huggingface.co/docs/inference-providers/en/pricing) documents $0.10 of monthly free-user credits, subject to change. Its allowance is a weaker fit for a public portfolio with zero budget.
- [WebLLM](https://webllm.io/docs/guides/local-inference/) runs supported models locally in the browser with WebGPU. The model download, memory use and device availability make it a poor default for a lightweight mobile portfolio.
- [SpeechRecognition browser documentation](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) records limited browser availability and possible server-based recognition. The UI pairs microphone controls with a text fallback.
