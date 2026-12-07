#!/usr/bin/env node

const fs = require('fs');

function parseArgs(argv) {
  const result = { resume: '', jd: '' };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--resume' && argv[i + 1] !== undefined) {
      result.resume = argv[i + 1];
      i++;
    } else if (argv[i] === '--jd' && argv[i + 1] !== undefined) {
      result.jd = argv[i + 1];
      i++;
    }
  }
  return result;
}

const { resume: resumeInput, jd: jdInput } = parseArgs(process.argv.slice(2));

if (!resumeInput || !resumeInput.trim()) {
  console.error(JSON.stringify({
    error: "Missing input. Please provide resume text or a valid .txt/.md file path using --resume"
  }, null, 2));
  process.exit(1);
}

let resumeText = resumeInput;
try {
  if (resumeInput.length < 260 && fs.existsSync(resumeInput) && fs.lstatSync(resumeInput).isFile()) {
    resumeText = fs.readFileSync(resumeInput, 'utf-8');
  }
} catch (err) {
  resumeText = resumeInput;
}

function auditResume(text, jd = '') {
  const cleanText = String(text || '').trim();
  const words = cleanText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lowerText = cleanText.toLowerCase();

  let score = 40;
  const fixes = [];

  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(cleanText);
  const hasPhone = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(cleanText);
  const hasLinks = /(linkedin\.com|github\.com|portfolio|https?:\/\/)/i.test(cleanText);

  if (hasEmail) score += 5;
  else fixes.push("Add a professional email address in the header.");

  if (hasPhone) score += 5;
  else fixes.push("Include a reachable phone number.");

  if (hasLinks) score += 5;
  else fixes.push("Add LinkedIn, GitHub, or portfolio links.");

  const sections = ['experience', 'education', 'skills', 'projects', 'summary'];
  let foundSections = 0;
  for (const sec of sections) {
    if (lowerText.includes(sec)) foundSections++;
  }
  score += Math.min(20, foundSections * 4);
  if (foundSections < 4) {
    fixes.push("Use standard ATS section headings (Summary, Experience, Skills, Education, Projects).");
  }

  const metricMatches = cleanText.match(/(\d+%|\$\d+|\d+\+|\d+x|\b\d{2,}\b)/g) || [];
  const actionVerbs = [
    'architected', 'engineered', 'developed', 'led', 'built',
    'deployed', 'increased', 'reduced', 'optimized', 'managed',
    'designed', 'launched', 'automated', 'scaled', 'delivered'
  ];
  const matchedVerbs = actionVerbs.filter(v => lowerText.includes(v));

  if (metricMatches.length >= 4) score += 8;
  else fixes.push("Add more quantified metrics (e.g., %, $, time saved, user scale) to your bullet points.");

  if (matchedVerbs.length >= 4) score += 7;
  else fixes.push("Start bullet points with strong action verbs (e.g., Architected, Engineered, Optimized).");

  if (wordCount >= 300 && wordCount <= 850) {
    score += 10;
  } else if (wordCount < 300) {
    score += 4;
    fixes.push("Resume is too brief. Expand on project impact and technical responsibilities (target 400-750 words).");
  } else {
    score += 6;
    fixes.push("Resume is lengthy. Tighten bullet points to improve 6-second recruiter scan speed.");
  }

  let missingKeywords = [];
  if (jd && jd.trim().length > 10) {
    const jdWords = jd.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
    const stopWords = new Set([
      'with', 'that', 'this', 'from', 'have', 'will', 'your', 'about',
      'team', 'work', 'experience', 'years', 'skills', 'role', 'looking',
      'must', 'able', 'good', 'strong', 'using', 'into', 'their', 'they'
    ]);
    const uniqueJdKeywords = [...new Set(jdWords.filter(w => !stopWords.has(w)))].slice(0, 25);

    missingKeywords = uniqueJdKeywords.filter(kw => !lowerText.includes(kw)).slice(0, 8);
    if (missingKeywords.length > 0) {
      score = Math.max(50, score - missingKeywords.length);
      fixes.push(`Integrate missing job keywords: ${missingKeywords.join(', ')}`);
    }
  }

  score = Math.min(99, Math.max(25, score));

  let verdict = "Needs Optimization";
  if (score >= 85) verdict = "Interview-Ready Top Tier";
  else if (score >= 70) verdict = "Strong Foundation (Minor Upgrades Needed)";

  return {
    atsScore: score,
    verdict,
    metrics: {
      wordCount,
      estimatedPages: Number((wordCount / 450).toFixed(1)),
      quantifiedMetricsFound: metricMatches.length,
      strongActionVerbsFound: matchedVerbs.length
    },
    missingKeywords,
    actionableFixes: fixes
  };
}

const output = auditResume(resumeText, jdInput);
console.log(JSON.stringify(output, null, 2));
