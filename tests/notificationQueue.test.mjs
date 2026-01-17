import test from 'node:test';
import assert from 'node:assert/strict';
import { enqueueNotification, registerNotificationHandler } from '../src/services/notificationQueue.js';

test('notification queue executes registered handlers', async () => {
  let executed = false;
  const payload = { id: 'job-123', value: 42 };

  registerNotificationHandler('test.job', async (data) => {
    assert.deepEqual(data, payload);
    executed = true;
  });

  enqueueNotification('test.job', payload);

  // Wait for microtask queue to flush
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(executed, true);
});
