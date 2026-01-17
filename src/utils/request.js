import net from 'net';

const PRIVATE_NETWORKS = [
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
  /^127\./,
  /^::1$/,
  /^fc00:/i,
  /^fe80:/i,
];

const isPrivateIp = (ip = '') => {
  if (!ip) return false;
  const bareIp = ip.replace(/^::ffff:/, '');
  if (!net.isIP(bareIp)) {
    return false;
  }
  return PRIVATE_NETWORKS.some((pattern) => pattern.test(bareIp));
};

export const getClientIp = (req) => {
  const forwardedHeader = typeof req.headers['x-forwarded-for'] === 'string'
    ? req.headers['x-forwarded-for']
    : Array.isArray(req.headers['x-forwarded-for'])
      ? req.headers['x-forwarded-for'][0]
      : '';
  const forwardedIp = forwardedHeader ? forwardedHeader.split(',')[0].trim() : '';
  if (forwardedIp && isPrivateIp(req.ip || '')) {
    return forwardedIp;
  }
  return (req.ip || '').replace(/^::ffff:/, '') || forwardedIp || 'unknown';
};

export default getClientIp;
