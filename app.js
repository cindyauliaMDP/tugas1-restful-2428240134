require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = 3000;

const logger = require('./middlewares/logger');
const propertiesRoutes = require('./routes/propertiesRoutes');
const agenRoutes = require('./routes/agenRoutes');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

app.use(cors());
app.use(express.json());
app.use(logger);

app.use(propertiesRoutes);
app.use(agenRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

mongoose.connect(process.env.DB_URI)
  .then(() => {
    console.log('Terhubung ke MongoDB');
    app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Gagal terhubung:', err.message);
    process.exit(1);
  });