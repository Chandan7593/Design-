/**
 * Webhook Handler for Late API
 * Handles webhook events for post status updates and analytics
 */

import express from 'express';
import crypto from 'crypto';
import { config } from './config.js';

/**
 * Webhook event types
 */
export const WEBHOOK_EVENTS = {
  POST_PUBLISHED: 'post.published',
  POST_FAILED: 'post.failed',
  POST_SCHEDULED: 'post.scheduled',
  ANALYTICS_UPDATED: 'analytics.updated',
};

/**
 * Webhook Handler class
 * Creates an Express server to receive and process webhook events
 */
export class WebhookHandler {
  constructor(options = {}) {
    this.port = options.port || config.webhook.port;
    this.secret = options.secret || config.webhook.secret;
    this.app = express();
    this.server = null;
    this.eventHandlers = new Map();

    this.setupMiddleware();
    this.setupRoutes();
  }

  /**
   * Setup Express middleware
   */
  setupMiddleware() {
    // Parse JSON bodies
    this.app.use(express.json({
      verify: (req, res, buf) => {
        // Store raw body for signature verification
        req.rawBody = buf;
      },
    }));
  }

  /**
   * Verify webhook signature
   */
  verifySignature(payload, signature) {
    if (!this.secret) {
      console.warn('Warning: No webhook secret configured. Skipping signature verification.');
      return true;
    }

    const expectedSignature = crypto
      .createHmac('sha256', this.secret)
      .update(payload)
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(signature || ''),
      Buffer.from(expectedSignature)
    );
  }

  /**
   * Setup webhook routes
   */
  setupRoutes() {
    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // Main webhook endpoint
    this.app.post('/webhook', async (req, res) => {
      try {
        // Verify signature if secret is configured
        const signature = req.headers['x-late-signature'];
        if (this.secret && !this.verifySignature(req.rawBody, signature)) {
          console.error('Webhook signature verification failed');
          return res.status(401).json({ error: 'Invalid signature' });
        }

        const event = req.body;
        console.log(`Received webhook event: ${event.type}`);

        // Process the event
        await this.processEvent(event);

        res.json({ received: true });
      } catch (error) {
        console.error('Webhook processing error:', error);
        res.status(500).json({ error: 'Internal server error' });
      }
    });

    // Catch-all for undefined routes
    this.app.use((req, res) => {
      res.status(404).json({ error: 'Not found' });
    });
  }

  /**
   * Process a webhook event
   */
  async processEvent(event) {
    const { type, data } = event;

    // Call registered event handlers
    const handlers = this.eventHandlers.get(type) || [];
    const allHandlers = this.eventHandlers.get('*') || [];

    for (const handler of [...handlers, ...allHandlers]) {
      try {
        await handler(event);
      } catch (error) {
        console.error(`Error in event handler for ${type}:`, error);
      }
    }
  }

  /**
   * Register an event handler
   *
   * @param {string} eventType - Event type to handle (use '*' for all events)
   * @param {Function} handler - Handler function
   */
  on(eventType, handler) {
    if (!this.eventHandlers.has(eventType)) {
      this.eventHandlers.set(eventType, []);
    }
    this.eventHandlers.get(eventType).push(handler);
    return this;
  }

  /**
   * Register handler for post published events
   */
  onPostPublished(handler) {
    return this.on(WEBHOOK_EVENTS.POST_PUBLISHED, handler);
  }

  /**
   * Register handler for post failed events
   */
  onPostFailed(handler) {
    return this.on(WEBHOOK_EVENTS.POST_FAILED, handler);
  }

  /**
   * Register handler for post scheduled events
   */
  onPostScheduled(handler) {
    return this.on(WEBHOOK_EVENTS.POST_SCHEDULED, handler);
  }

  /**
   * Register handler for analytics updated events
   */
  onAnalyticsUpdated(handler) {
    return this.on(WEBHOOK_EVENTS.ANALYTICS_UPDATED, handler);
  }

  /**
   * Start the webhook server
   *
   * @returns {Promise<void>}
   */
  start() {
    return new Promise((resolve) => {
      this.server = this.app.listen(this.port, () => {
        console.log(`Webhook server listening on port ${this.port}`);
        console.log(`Webhook URL: http://localhost:${this.port}/webhook`);
        resolve();
      });
    });
  }

  /**
   * Stop the webhook server
   *
   * @returns {Promise<void>}
   */
  stop() {
    return new Promise((resolve) => {
      if (this.server) {
        this.server.close(() => {
          console.log('Webhook server stopped');
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  /**
   * Get the Express app instance (for custom middleware)
   */
  getApp() {
    return this.app;
  }
}

export default WebhookHandler;
