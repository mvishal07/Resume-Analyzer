const express = require('express');
const router = express.Router();
const multer = require('multer');
const resumeController = require('../controller/resumeController');


const maxFileSize = process.env.MAX_FILE_SIZE_BYTES ? Number(process.env.MAX_FILE_SIZE_BYTES) : 5_000_000;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: maxFileSize } });


router.post('/upload', upload.single('resume'), resumeController.uploadResume);
router.get('/', resumeController.getAllResumes);
router.get('/:id', resumeController.getResumeById);


module.exports = router