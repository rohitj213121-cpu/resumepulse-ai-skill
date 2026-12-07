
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

function detectPrimaryLanguage(text) {
  if (/[\u0900-\u097F]/.test(text)) return "Hindi / Devanagari";
  if (/[\u0600-\u06FF]/.test(text)) return "Arabic";
  if (/[\u4E00-\u9FFF]/.test(text)) return "Chinese";
  if (/[áéíóúñü¿¡]/i.test(text)) return "Spanish / European";
  if (/[äöüß]/i.test(text)) return "German";
  return "English (Primary)";
}

function auditResume(text, jd = '') {
  const cleanText = String(text || '').trim();
  const words = cleanText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lowerText = cleanText.toLowerCase();
  const detectedLanguage = detectPrimaryLanguage(cleanText);

  let score = 40;
  const fixes = [];

  // 1. Contact & International Phone/Links (15 pts)
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(cleanText);
  const hasPhone = /(\+?\d{1,4}[-.\s]?)?(\(?\d{2,5}\)?[-.\s]?)?\d{3,5}[-.\s]?\d{4,5}/.test(cleanText);
  const hasLinks = /(linkedin\.com|github\.com|portfolio|https?:\/\/)/i.test(cleanText);

  if (hasEmail) score += 5;
  else fixes.push("Add a professional email address in the header.");

  if (hasPhone) score += 5;
  else fixes.push("Include a reachable phone number with country code.");

  if (hasLinks) score += 5;
  else fixes.push("Add LinkedIn, GitHub, or portfolio links.");

  // 2. Multilingual Standard ATS Section Headings (20 pts)
  const sectionGroups = [
    ['experience', 'work history', 'employment', 'अनुभव', 'कार्य अनुभव', 'experiencia', 'expérience', 'erfahrung'],
    ['education', 'academic', 'qualification', 'शिक्षा', 'शैक्षणिक', 'educación', 'éducation', 'ausbildung'],
    ['skills', 'technologies', 'competencies', 'कौशल', 'तकनीकी कौशल', 'habilidades', 'compétences', 'fähigkeiten'],
    ['projects', 'portfolio', 'प्रोजेक्ट्स', 'परियोजनाएं', 'proyectos', 'projets', 'projekte'],
    ['summary', 'objective', 'profile', 'सारांश', 'परिचय', 'resumen', 'profil', 'zusammenfassung']
  ];

  let foundSections = 0;
  for (const group of sectionGroups) {
    if (group.some(term => lowerText.includes(term))) {
      foundSections++;
    }
  }
  score += Math.min(20, foundSections * 4);
  if (foundSections < 4) {
    fixes.push("Include clear standard ATS section headings (Summary, Experience, Skills, Education, Projects) in your resume language.");
  }

  // 3. Quantifiable Metrics & Multilingual Action Verbs (15 pts)
  const metricMatches = cleanText.match(/(\d+%|\$\d+|₹\d+|€\d+|\d+\+|\d+x|\b\d{2,}\b)/g) || [];
  const actionVerbs = [
    'architected', 'engineered', 'developed', 'led', 'built', 'deployed', 'increased',
    'reduced', 'optimized', 'managed', 'designed', 'launched', 'automated', 'scaled', 'delivered',
    'विकसित', 'प्रबंधित', 'निर्माण', 'सुधार', 'नेतृत्व', 'तैनात',
    'desarrollado', 'gestionado', 'optimizado', 'développé', 'géré', 'entwickelt', 'geleitet'
  ];
  const matchedVerbs = actionVerbs.filter(v => lowerText.includes(v));

  if (metricMatches.length >= 4) score += 8;
  else fixes.push("Add more quantified metrics (e.g., %, $, ₹, time saved, user scale) to bullet points.");

  if (matchedVerbs.length >= 3) score += 7;
  else fixes.push("Start bullet points with strong action verbs in the target language.");

  // 4. Word Count & 6-Second Scan Optimization (10 pts)
  if (wordCount >= 280 && wordCount <= 850) {
    score += 10;
  } else if (wordCount < 280) {
    score += 4;
    fixes.push("Resume is brief. Expand on project impact and key responsibilities (target 350-750 words).");
  } else {
    score += 6;
    fixes.push("Resume is lengthy. Tighten bullet points for faster 6-second recruiter scanning.");
  }

  // 5. Unicode-Safe Multilingual Job Description Keyword Alignment
  let missingKeywords = [];
  if (jd && jd.trim().length > 10) {
    const jdWords = jd.toLowerCase().match(/[\p{L}]{4,}/gu) || [];
    const stopWords = new Set([
      'with', 'that', 'this', 'from', 'have', 'will', 'your', 'about',
      'team', 'work', 'experience', 'years', 'skills', 'role', 'looking',
      'must', 'able', 'good', 'strong', 'using', 'into', 'their', 'they',
      'लिए', 'साथ', 'करने', 'हैं', 'और', 'एक', 'para', 'con', 'los', 'las', 'pour', 'avec'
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
    detectedLanguage,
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
