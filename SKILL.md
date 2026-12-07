
---
name: resumepulse-ai
description: Multilingual ATS Resume Checker, 6-Second Recruiter Auditor, and AI Auto-Fix Optimizer. Primary language is English, with full support for scoring, analyzing, and generating resumes in any language (Hindi, Spanish, French, German, etc.).
---

# ResumePulse AI — Multilingual ATS Resume Auditor & Auto-Fix Optimizer

Use this skill whenever the user asks to check, score, audit, fix, translate, or build a resume or CV in **English (default)** or **any other language** (e.g., Hindi, Spanish, French, German, Arabic).

## Step 1: Run the Multilingual ATS Audit Script

Execute the Node.js auditor script by passing the resume text (or file path) and an optional job description:

```bash
node index.js --resume "<RESUME_TEXT_OR_FILE_PATH>" --jd "<OPTIONAL_JOB_DESCRIPTION>"
```

## Step 2: Language & Auto-Fix Rules

1. **Primary Language Default**: Unless the user specifies another language or provides a non-English resume, default to **English** for analysis and rewriting.
2. **Any-Language Resume Creation & Auto-Fix**: If the user provides a resume in another language—or asks to generate/rewrite their resume in a specific language (e.g., Hindi, Spanish, French)—perform the complete ATS analysis, bullet-point upgrade, and final resume formatting **in that exact target language**.
3. **Upgrade Action Verbs & Metrics**: Replace passive phrases with high-impact action verbs and add quantified impact placeholders (`[X]%`, `[N]+ users`) appropriate to the target language.
4. **Inject Missing Keywords**: Naturally integrate `missingKeywords` from the audit output without keyword stuffing.
5. **Verify New Score**: Re-run `node index.js` on the updated resume text to verify the improved ATS score and show a **Before vs. After** summary.

## Capabilities
- **0–100 Multilingual ATS Score**: Evaluates contact details, Unicode-safe keywords, section headings, and readability across global languages.
- **English Primary + Global Language Builder**: Audits and builds recruiter-ready resumes in any language requested by the user.
- **Zero External Dependencies**: Runs 100% locally in Node.js with zero API keys required.

## Output Format
Present the JSON audit results (`atsScore`, `detectedLanguage`, `verdict`, `metrics`, `missingKeywords`, and `actionableFixes`) in the user's preferred language, followed by the optimized resume when requested.
