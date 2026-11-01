const Agen = require('../models/agenModel');

async function create(req, res) {
  const { nama, telepon } = req.body;
  const agen = await Agen.create({ nama, telepon });
  res.status(201).json(agen);
}

async function getAll(req, res) {
  const data = await Agen.find();
  res.status(200).json(data);
}

module.exports = { create, getAll };