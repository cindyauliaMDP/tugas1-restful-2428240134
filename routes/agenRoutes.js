const express = require('express');
const router = express.Router();

const agenController = require('../controllers/agenController');
const cekApiKey = require('../middlewares/cekApiKey');

router.get('/agen', agenController.getAll);
router.post('/agen', cekApiKey, agenController.create);

module.exports = router;