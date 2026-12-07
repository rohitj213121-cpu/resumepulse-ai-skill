
---
name: resumepulse-ai
description: Instant local ATS Resume Checker, 6-Second Recruiter Auditor, and AI Auto-Fix Optimizer that scores resumes (0–100), identifies keyword gaps, and rewrites weak bullet points to boost ATS scores above 90.
---

# ResumePulse AI — ATS Resume Auditor & Auto-Fix Optimizer

Use this skill whenever the user asks to check, score, audit, fix, or optimize a resume or CV for Applicant Tracking Systems (ATS), or wants to tailor a resume to a target job description.

## Step 1: Run the ATS Audit Script

Execute the Node.js auditor script by passing the resume text (or file path) and an optional job description:

```bash
node index.js --resume "<RESUME_TEXT_OR_FILE_PATH>" --jd "<OPTIONAL_JOB_DESCRIPTION>"
```

## Step 2: Auto-Fix & Optimize (When Requested or Score < 85)

If the user asks to fix or improve the resume—or if `atsScore` is below 85—automatically perform an **Auto-Fix Rewrite**:
1. **Upgrade Action Verbs**: Replace passive phrases (e.g., "worked on", "helped with") with high-impact verbs (`Architected`, `Engineered`, `Optimized`, `Scaled`, `Automated`).
2. **Quantify Impact**: Add clear placeholders or realistic metric structures (e.g., `[X]%`, `[N]+ users`, `[T]ms latency`) where measurable results are missing.
3. **Inject Missing Keywords**: Naturally weave the `missingKeywords` from the audit output into the Skills and Experience sections without keyword stuffing.
4. **Verify New Score**: Re-run `node index.js` on the updated resume text to confirm the improved ATS score and present a **Before vs. After** comparison to the user.

## Capabilities
- **0–100 ATS Parseability Score**: Evaluates contact details, standard section headings, word count, and structural readability.
- **6-Second Recruiter Audit**: Checks header clarity, quantifiable impact metrics, and strong action verb density.
- **Auto-Fix Bullet Rewriter**: Transforms weak resume lines into recruiter-ready, ATS-compliant achievements.
- **Zero External Dependencies**: Runs 100% locally in Node.js with zero API keys required.

## Output Format
Present the initial JSON audit results (`atsScore`, `verdict`, `metrics`, `missingKeywords`, and `actionableFixes`) clearly. When Auto-Fix is triggered, provide the rewritten resume sections along with the updated score comparison.
