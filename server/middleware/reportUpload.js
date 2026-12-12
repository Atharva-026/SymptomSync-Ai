const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') return cb(null, true);
    return cb(Object.assign(new Error('Only PDF files are supported'), { code: 'BAD_TYPE' }));
  }
}).single('file');

module.exports = (req, res, next) =>
  upload(req, res, (err) => {
    if (!err) return next();
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'The PDF is too large (max 8 MB)'
        : err.code === 'BAD_TYPE'
        ? err.message
        : 'Could not read the upload';
    return res.status(400).json({ success: false, message });
  });