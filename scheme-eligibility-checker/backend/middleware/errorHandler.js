const multer = require('multer');

/**
 * notFoundHandler() - 404 for unmatched API routes.
 */
function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: 'The requested resource was not found.' });
}

/**
 * errorHandler()
 * Central error handler. Never leaks stack traces to the client;
 * logs full details server-side only.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err); // backend-only log

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ success: false, message: 'One of the uploaded files is too large.' });
    }
    return res.status(400).json({ success: false, message: 'There was a problem with the file upload.' });
  }

  if (err && err.message === 'UNSUPPORTED_FILE_TYPE') {
    return res
      .status(400)
      .json({ success: false, message: 'Only PDF, JPG, JPEG, and PNG files are supported.' });
  }

  if (err && err.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: 'Invalid request data.', details: err.message });
  }

  res.status(500).json({ success: false, message: 'Something went wrong while processing your request.' });
}

module.exports = { notFoundHandler, errorHandler };
