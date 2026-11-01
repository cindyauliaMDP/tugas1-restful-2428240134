const mongoose = require('mongoose');

// EMBEDDING: alamat disimpan di dalam dokumen properti
const alamatSchema = new mongoose.Schema({
  jalan: { type: String, trim: true },
  kecamatan: { type: String, trim: true },
  kota: { type: String, required: [true, 'kota wajib diisi'], trim: true },
}, { _id: false });

const propertySchema = new mongoose.Schema({
  judul: { type: String, required: [true, 'judul wajib diisi'], trim: true },
  tipe: { type: String, required: [true, 'tipe wajib diisi'], trim: true, lowercase: true },
  alamat: { type: alamatSchema, required: [true, 'alamat wajib diisi'] },
  luasM2: { type: Number, required: [true, 'luasM2 wajib diisi'], min: [1, 'luasM2 minimal 1'] },
  harga: { type: Number, required: [true, 'harga wajib diisi'], min: [0, 'harga tidak boleh negatif'] },
  // REFERENCING: menyimpan ID agen
  agenId: { type: mongoose.Schema.Types.ObjectId, ref: 'Agen' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Property', propertySchema);