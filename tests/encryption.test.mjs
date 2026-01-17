import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

process.env.ENCRYPTION_KEY = crypto.randomBytes(32).toString('hex');

const encryptionModule = await import('../src/utils/encryption.js');

const { encryptValue, decryptValue, encryptObject, decryptObject } = encryptionModule;

test('encryptValue/decryptValue round trips strings', () => {
  const payload = 'Sensitive-Value-123';
  const encrypted = encryptValue(payload);
  assert.notEqual(encrypted, payload, 'encrypted output should differ from plain text');
  const decrypted = decryptValue(encrypted);
  assert.equal(decrypted, payload);
});

test('encryptValue handles empty values gracefully', () => {
  assert.equal(encryptValue(''), '');
  assert.equal(decryptValue(''), '');
});

test('encryptObject/decryptObject preserves objects', () => {
  const obj = { name: 'Alice', ic: '850101-14-5678', nested: { value: 42 } };
  const encrypted = encryptObject(obj);
  assert.equal(typeof encrypted, 'string');
  const decrypted = decryptObject(encrypted);
  assert.deepEqual(decrypted, obj);
});
