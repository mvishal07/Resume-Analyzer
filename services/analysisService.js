
const pdfParse = require("pdf-parse");
const { GoogleGenerativeAI } = require("@google/generative-ai");


const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });


async function extractTextFromPDF(fileBuffer) {
  const data = await pdfParse(fileBuffer);
  return data.text;
}


async function analyzeResume(resumeText) {
  const prompt = `
You are an expert technical recruiter and career coach.
Analyze the following resume text and return ONLY a valid JSON object.
Do not include explanations, markdown, or extra text. 

Output MUST strictly follow this schema:

{
  "name": "string | null",
  "email": "string | null",
  "phone": "string | null",
  "linkedin_url": "string | null",
  "portfolio_url": "string | null",
  "summary": "string | null",
  "work_experience": [
    { "role": "string", "company": "string", "duration": "string", "description": ["string"] }
  ],
  "education": [
    { "degree": "string", "institution": "string", "graduation_year": "string" }
  ],
  "technical_skills": ["string"],
  "soft_skills": ["string"],
  "resume_rating": "number (1-10)",
  "improvement_areas": "string",
  "upskill_suggestions": ["string"]
}

Resume Text:
"""
${resumeText}
"""
`;

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json", 
    },
  });

  let raw = result.response.text().trim();

  raw = raw.replace(/^```json/, "").replace(/```$/, "").trim();

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.error("❌ Failed to parse Gemini JSON. Raw output:", raw);
    throw new Error("Gemini did not return valid JSON.");
  }

  return parsed;
}

module.exports = {
  extractTextFromPDF,
  analyzeResume,
};
