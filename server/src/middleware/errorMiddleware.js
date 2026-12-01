export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  const isProd = process.env.NODE_ENV === 'production';

  if (err?.name === 'MulterError') {
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload failed validation.',
    });
  }

  if (err?.message?.includes('Only PNG, JPG, JPEG, and WEBP')) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  if (err?.message === 'Origin not allowed by CORS') {
    return res.status(403).json({
      success: false,
      message: 'CORS policy blocked this request origin.',
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A record with that unique identifier or slug already exists.',
    });
  }

  console.error('[MatitanNova API Error]', err);
  const status = err?.statusCode || 500;
  return res.status(status).json({
    success: false,
    message: isProd && status === 500 ? 'Internal server error.' : err.message || 'Server error.',
  });
}
