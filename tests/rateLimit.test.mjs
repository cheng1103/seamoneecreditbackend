import test from 'node:test';
import assert from 'node:assert/strict';
import { analyticsLimiter, loginIpLimiter, ANALYTICS_MAX, LOGIN_IP_MAX } from '../src/middleware/rateLimit.js';

const makeReq = (ip, url = '/test') => ({
  ip,
  method: 'POST',
  originalUrl: url,
  headers: {},
  app: {
    get: () => undefined,
  },
});

const createRes = (settle) => {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    send(payload) {
      this.body = payload;
      settle({ allowed: false, res: this });
      return this;
    },
    json(payload) {
      return this.send(payload);
    },
    end(payload) {
      return this.send(payload);
    },
  };
  return res;
};

const runLimiter = (limiter, ip) =>
  new Promise((resolve, reject) => {
    const req = makeReq(ip);
    let settled = false;
    const res = createRes((payload) => {
      if (!settled) {
        settled = true;
        resolve(payload);
      }
    });
    limiter(req, res, (err) => {
      if (settled) return;
      settled = true;
      if (err) {
        reject(err);
      } else {
        resolve({ allowed: true, res });
      }
    });
  });

const reset = (limiter, key) => {
  if (typeof limiter.resetKey === 'function') {
    limiter.resetKey(key);
  }
};

test('analytics limiter blocks after threshold', async () => {
  const ip = '203.0.113.10';
  try {
    for (let i = 0; i < ANALYTICS_MAX; i += 1) {
      const result = await runLimiter(analyticsLimiter, ip);
      assert.equal(result.allowed, true);
    }
    const blocked = await runLimiter(analyticsLimiter, ip);
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.res.statusCode, 429);
  } finally {
    reset(analyticsLimiter, ip);
  }
});

test('login IP limiter throttles per IP', async () => {
  const ip = '198.51.100.25';
  try {
    for (let i = 0; i < LOGIN_IP_MAX; i += 1) {
      const result = await runLimiter(loginIpLimiter, ip);
      assert.equal(result.allowed, true);
    }
    const blocked = await runLimiter(loginIpLimiter, ip);
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.res.statusCode, 429);
  } finally {
    reset(loginIpLimiter, ip);
  }
});
