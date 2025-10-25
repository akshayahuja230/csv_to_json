const express = require('express');
const controller = require('./controller');
const router = express.Router();

router.post('/upload', controller.uploadCSV);

module.exports = router;