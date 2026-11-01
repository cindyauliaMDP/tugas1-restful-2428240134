// seed.js
// Mengisi database dengan 3 agen dan 25 properti.
// Aman dijalankan berulang: data lama dihapus dulu.
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const Agen = require('./models/agenModel');
const Property = require('./models/propertiesModel');

const TIPE = ['rumah', 'apartemen', 'ruko', 'tanah', 'villa'];
const KOTA = ['Surabaya', 'Jakarta', 'Bandung', 'Malang'];

async function main() {
  await mongoose.connect(process.env.DB_URI);
  await Property.deleteMany({});
  await Agen.deleteMany({});

  const agen = await Agen.insertMany([
    { nama: 'Budi Santoso', telepon: '081234567890' },
    { nama: 'Siti Rahayu', telepon: '081234567891' },
    { nama: 'Andi Wijaya', telepon: '081234567892' },
  ]);

  const properti = [];
  for (let i = 0; i < 25; i++) {
    const tipe = TIPE[i % TIPE.length];
    properti.push({
      judul: `${tipe.charAt(0).toUpperCase() + tipe.slice(1)} Contoh ${i + 1}`,
      tipe,
      alamat: {
        jalan: `Jl. Contoh No. ${i + 1}`,
        kecamatan: `Kecamatan ${(i % 5) + 1}`,
        kota: KOTA[i % KOTA.length],
      },
      luasM2: 30 + i * 10,
      harga: (300 + i * 75) * 1000000,
      agenId: agen[i % agen.length]._id,
    });
  }
  await Property.insertMany(properti);

  console.log(`Seed selesai: ${agen.length} agen, ${properti.length} properti`);
  await mongoose.disconnect();
}

main().catch((err) => { console.error(err.message); process.exit(1); });