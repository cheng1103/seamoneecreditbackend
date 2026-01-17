import BullMQ from 'bullmq';

const { Queue, Worker, QueueScheduler } = BullMQ;

const queueName = 'seaMoneeNotificationQueue';
const hasRedis = Boolean(process.env.REDIS_URL);
const redisConnection = hasRedis
  ? {
      connection: {
        connectionString: process.env.REDIS_URL,
      },
    }
  : null;

class NotificationQueue {
  constructor() {
    this.handlers = new Map();
    if (hasRedis) {
      try {
        this.queue = new Queue(queueName, redisConnection);
        this.scheduler = new QueueScheduler(queueName, redisConnection);
        this.worker = new Worker(
          queueName,
          async (job) => {
            await this.executeJob(job.data.type, job.data.payload);
          },
          redisConnection
        );
        this.worker.on('failed', (job, err) => {
          console.error(`NotificationQueue: job ${job?.name} failed`, err);
        });
        this.worker.on('error', (err) => {
          console.error('NotificationQueue worker error:', err);
        });
      } catch (error) {
        console.error('NotificationQueue: Redis unavailable, falling back to in-memory queue.', error);
        this.setupMemoryQueue();
      }
    } else {
      this.setupMemoryQueue();
    }
  }

  setupMemoryQueue() {
    this.memoryQueue = [];
    this.isProcessing = false;
    this.queue = null;
    this.scheduler = null;
    this.worker = null;
  }

  register(type, handler) {
    if (typeof handler !== 'function') {
      throw new Error(`Notification handler for ${type} must be a function`);
    }
    this.handlers.set(type, handler);
  }

  enqueue(type, payload = {}) {
    if (hasRedis && this.queue) {
      return this.queue.add(type, { type, payload });
    }
    this.memoryQueue.push({ type, payload });
    return this.processMemoryQueue();
  }

  async executeJob(type, payload) {
    const handler = this.handlers.get(type);
    if (!handler) {
      console.warn(`NotificationQueue: no handler registered for ${type}`);
      return;
    }
    await handler(payload);
  }

  async processMemoryQueue() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    while (this.memoryQueue.length) {
      const job = this.memoryQueue.shift();
      try {
        await this.executeJob(job.type, job.payload);
      } catch (error) {
        console.error(`NotificationQueue: job ${job.type} failed`, error);
      }
    }

    this.isProcessing = false;
  }
}

const notificationQueue = new NotificationQueue();

export const registerNotificationHandler = (type, handler) => notificationQueue.register(type, handler);
export const enqueueNotification = (type, payload) => notificationQueue.enqueue(type, payload);
export default notificationQueue;
