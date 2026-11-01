const mongoose = require('mongoose');

const agenSchema = new mongoose.Schema({
  nama: { type: String, required: [true, 'nama wajib diisi'], trim: true },
  telepon: { type: String, required: [true, 'telepon wajib diisi'], unique: true, trim: true },
});

module.exports = mongoose.model('Agen', agenSchema);