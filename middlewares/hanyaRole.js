const { errorHttp } = require('./errorHandler');

function hanyaRole(...roleDiizinkan) {
  return (req, res, next) => {
    if (!req.user || !roleDiizinkan.includes(req.user.role)) {
      throw errorHttp(403, 'Akses ditolak: peran Anda tidak diizinkan');
    }
    next();
  };
}

module.exports = hanyaRole;