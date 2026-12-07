function getAllowedOrigins(envValue = process.env.CORS_ORIGINS) {
  if (!envValue || !envValue.trim()) {
    return ['http://localhost:5173', 'http://127.0.0.1:5173'];
  }
  return envValue.split(',').map((o) => o.trim()).filter(Boolean);
}

function buildSecurityHeaders(requestOrigin, envValue = process.env.CORS_ORIGINS) {
  const allowed = getAllowedOrigins(envValue);
  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };
  if (allowed.includes('*')) {
    headers['Access-Control-Allow-Origin'] = '*';
  } else if (requestOrigin && allowed.includes(requestOrigin)) {
    headers['Access-Control-Allow-Origin'] = requestOrigin;
    headers['Vary'] = 'Origin';
  }
  return headers;
}

module.exports = { getAllowedOrigins, buildSecurityHeaders };
