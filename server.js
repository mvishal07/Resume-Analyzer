const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const resumeRoutes = require('./routes/resumeRoutes');


dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());


app.use('/api/resumes', resumeRoutes);


app.get('/', (req, res) => res.send({ ok: true, msg: 'Resume Analyzer API running' }));


const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server listening on port ${port}`));