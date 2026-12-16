const Agen = require('../models/agenModel');
const { errorHttp } = require('../middlewares/errorHandler');

async function create(req, res) {
  const { nama, telepon } = req.body;
  const agen = await Agen.create({ nama, telepon });
  res.status(201).json(agen);
}

async function getAll(req, res) {
  const data = await Agen.find();
  res.status(200).json(data);
}

async function update(req, res) {
  const { nama, telepon } = req.body;
  const agen = await Agen.findByIdAndUpdate(
    req.params.id,
    { nama, telepon },
    { returnDocument: 'after', runValidators: true }
  );
  if (!agen) throw errorHttp(404, 'Agen tidak ditemukan');
  res.status(200).json(agen);
}

async function remove(req, res) {
  const deleted = await Agen.findByIdAndDelete(req.params.id);
  if (!deleted) throw errorHttp(404, 'Agen tidak ditemukan');
  res.status(204).send();
}

module.exports = { create, getAll, update, remove };