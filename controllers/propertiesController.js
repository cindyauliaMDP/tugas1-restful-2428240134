const Property = require('../models/propertiesModel');
const Agen = require('../models/agenModel');
const { errorHttp } = require('../middlewares/errorHandler');

const LIMIT_DEFAULT = 10;
const LIMIT_MAKS = 50;
const FIELD_SORT = ['judul', 'harga', 'luasM2', 'createdAt'];
const FIELD_BOLEH_DIPILIH = ['judul', 'tipe', 'alamat', 'luasM2', 'harga', 'agenId', 'createdAt'];

// Mengubah bilangan dari query string menjadi bilangan bulat yang aman
function angkaAman(nilai, bawaan, min, maks) {
  const n = parseInt(nilai, 10);
  if (Number.isNaN(n)) return bawaan;
  return Math.min(Math.max(n, min), maks);
}

// Untuk filter rentang: harus angka, kalau bukan -> 400
function bilanganFilter(nilai, nama) {
  const n = Number(nilai);
  if (Number.isNaN(n)) throw errorHttp(400, `${nama} harus berupa angka`);
  return n;
}

async function getAll(req, res) {
  // 1. Filtering
  const filter = {};
  if (req.query.kota) {
    filter['alamat.kota'] = String(req.query.kota);
  }
  if (req.query.tipe) {
    filter.tipe = String(req.query.tipe).toLowerCase();
  }
  if (req.query.agen) {
    const agen = await Agen.findOne({ nama: String(req.query.agen) });
    // Agen tidak dikenal -> hasil kosong ($in: [] tidak cocok dengan apa pun), bukan error
    filter.agenId = agen ? agen._id : { $in: [] };
  }
  if (req.query.hargaMin || req.query.hargaMax) {
    filter.harga = {};
    if (req.query.hargaMin) filter.harga.$gte = bilanganFilter(req.query.hargaMin, 'hargaMin');
    if (req.query.hargaMax) filter.harga.$lte = bilanganFilter(req.query.hargaMax, 'hargaMax');
  }
  if (req.query.luasMin || req.query.luasMax) {
    filter.luasM2 = {};
    if (req.query.luasMin) filter.luasM2.$gte = bilanganFilter(req.query.luasMin, 'luasMin');
    if (req.query.luasMax) filter.luasM2.$lte = bilanganFilter(req.query.luasMax, 'luasMax');
  }

  // 2. Pagination dengan batas maksimum
  const page = angkaAman(req.query.page, 1, 1, Number.MAX_SAFE_INTEGER);
  const limit = angkaAman(req.query.limit, LIMIT_DEFAULT, 1, LIMIT_MAKS);

  // 3. Sorting: ?sort=harga (naik) atau ?sort=-harga (turun). Bawaan: terbaru dulu
  const sortParam = String(req.query.sort || '-createdAt');
  const arah = sortParam.startsWith('-') ? -1 : 1;
  const sortField = sortParam.replace(/^-/, '');
  if (!FIELD_SORT.includes(sortField)) {
    throw errorHttp(400, `sort hanya boleh: ${FIELD_SORT.join(', ')}`);
  }

  // 4. Projection: ?fields=judul,harga
  let select = '';
  if (req.query.fields) {
    const fields = String(req.query.fields).split(',').map((f) => f.trim());
    if (!fields.every((f) => FIELD_BOLEH_DIPILIH.includes(f))) {
      throw errorHttp(400, `fields hanya boleh: ${FIELD_BOLEH_DIPILIH.join(', ')}`);
    }
    select = fields.join(' ');
  }

  const query = Property.find(filter)
    .select(select)
    .sort({ [sortField]: arah, _id: 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  // populate hanya bila agenId memang diminta (atau tidak ada pemilihan field)
  if (!select || select.split(' ').includes('agenId')) {
    query.populate('agenId', 'nama telepon');
  }

  const [data, total] = await Promise.all([query, Property.countDocuments(filter)]);

  res.status(200).json({ data, page, limit, total, totalPages: Math.ceil(total / limit) });
}

async function getById(req, res) {
  const property = await Property.findById(req.params.id).populate('agenId', 'nama telepon');
  if (!property) throw errorHttp(404, 'Property tidak ditemukan');
  res.status(200).json(property);
}

async function create(req, res) {
  const { judul, tipe, alamat, luasM2, harga, agenId } = req.body;
  const property = await Property.create({ judul, tipe, alamat, luasM2, harga, agenId });
  res.status(201).json(property);
}

async function update(req, res) {
  const { judul, tipe, alamat, luasM2, harga, agenId } = req.body;
  const property = await Property.findByIdAndUpdate(
    req.params.id,
    { judul, tipe, alamat, luasM2, harga, agenId },
    { returnDocument: 'after', runValidators: true }
  );
  if (!property) throw errorHttp(404, 'Property tidak ditemukan');
  res.status(200).json(property);
}

async function remove(req, res) {
  const deleted = await Property.findByIdAndDelete(req.params.id);
  if (!deleted) throw errorHttp(404, 'Property tidak ditemukan');
  res.status(204).send();
}

module.exports = { getAll, getById, create, update, remove };