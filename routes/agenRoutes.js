const express = require('express');
const router = express.Router();

const agenController = require('../controllers/agenController');
const verifyToken = require('../middlewares/verifyToken');
const hanyaRole = require('../middlewares/hanyaRole');

router.get('/', agenController.getAll);
router.post('/', verifyToken, hanyaRole('user', 'admin'), agenController.create);

module.exports = router;