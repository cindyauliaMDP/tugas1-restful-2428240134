const express = require('express');
const router = express.Router();

const propertiesController = require('../controllers/propertiesController');
const verifyToken = require('../middlewares/verifyToken');
const hanyaRole = require('../middlewares/hanyaRole');

router.get('/', propertiesController.getAll);
router.get('/:id', propertiesController.getById);

// role admin dan user
router.post('/', verifyToken, hanyaRole('user', 'admin'), propertiesController.create);
router.put('/:id', verifyToken, hanyaRole('user', 'admin'), propertiesController.update);

// hanya admin
router.delete('/:id', verifyToken, hanyaRole('admin'), propertiesController.remove);

module.exports = router;