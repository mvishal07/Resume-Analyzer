
const pool = require("../db/index");
const analysisService = require("../services/analysisService");


const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }


    const analysis = await analysisService.analyzeResume(req.file.buffer, req.file.originalname);


    const insertSQL = `
      INSERT INTO resumes 
        (file_name, name, email, phone, linkedin_url, portfolio_url, summary,
         work_experience, education, technical_skills, soft_skills, projects,
         certifications, resume_rating, improvement_areas, upskill_suggestions) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      req.file.originalname,
      analysis.name,
      analysis.email,
      analysis.phone,
      analysis.linkedin_url,
      analysis.portfolio_url,
      analysis.summary,
      JSON.stringify(analysis.work_experience),
      JSON.stringify(analysis.education),
      JSON.stringify(analysis.technical_skills),
      JSON.stringify(analysis.soft_skills),
      JSON.stringify(analysis.projects || []),
      JSON.stringify(analysis.certifications || []),
      analysis.resume_rating,
      analysis.improvement_areas,
      JSON.stringify(analysis.upskill_suggestions),
    ];

    const [result] = await pool.query(insertSQL, params); 

    
    res.json({
      id: result.insertId,
      file_name: req.file.originalname,
      ...analysis,
    });
  } catch (err) {
    console.error("Error uploading resume:", err);
    res.status(500).json({ error: "Failed to upload resume" });
  }
};

module.exports = {
  uploadResume,
};


async function getAllResumes(req, res) {
    try {
        const [rows] = await pool.query('SELECT id, file_name, uploaded_at, name, email, resume_rating FROM resumes ORDER BY uploaded_at DESC');
        return res.json(rows);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
}


async function getResumeById(req, res) {
    try {
        const id = Number(req.params.id);
        const [rows] = await pool.query('SELECT * FROM resumes WHERE id = ?', [id]);
        if (!rows || rows.length === 0) return res.status(404).json({ error: 'Not found' });
        return res.json(rows[0]);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
}


module.exports = { uploadResume, getAllResumes, getResumeById };