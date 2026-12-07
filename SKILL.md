---
name: resumepulse-ai
description: Instant local ATS Resume Checker and 6-Second Recruiter Auditor that scores resumes from 0 to 100, analyzes action verb density, keyword alignment, and provides actionable formatting feedback.
---

# ResumePulse AI — ATS Resume Auditor Skill

Use this skill whenever the user asks to check, score, audit, or optimize a resume or CV for Applicant Tracking Systems (ATS), or wants to match a resume against a target job description.

## How to Run

Execute the Node.js auditor script by passing the resume text (or file path) and an optional job description:

```bash
node index.js --resume "<RESUME_TEXT_OR_FILE_PATH>" --jd "<OPTIONAL_JOB_DESCRIPTION>"
```

## Capabilities
- **0–100 ATS Parseability Score**: Evaluates contact details, standard section headings, word count, and structural readability.
- **6-Second Recruiter Audit**: Checks header clarity, quantifiable impact metrics, and strong action verb density.
- **Keyword Gap Analysis**: Compares resume content against a target job description (if provided) and identifies missing keywords.
- **Zero External Dependencies**: Runs 100% locally in Node.js with zero API keys or external packages required.

## Output Format
The script outputs a clean JSON object containing `atsScore`, `verdict`, `metrics`, `missingKeywords`, and `actionableFixes`. Summarize these findings clearly for the user with prioritized recommendations.
