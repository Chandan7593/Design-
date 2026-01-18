/**
 * GetLate Social Integration
 *
 * A comprehensive social media integration using the Late API (getlate.dev)
 * Post to 13+ platforms with a single API: Twitter, Instagram, TikTok,
 * LinkedIn, Facebook, YouTube, Pinterest, Reddit, Bluesky, Threads,
 * Google Business, Telegram, and Snapchat.
 *
 * @see https://getlate.dev
 * @see https://docs.getlate.dev
 */

// Core client
export { LateClient, PLATFORMS, MEDIA_TYPES, POST_STATUS } from './late-client.js';

// High-level service
export { SocialService } from './social-service.js';

// Webhook handling
export { WebhookHandler, WEBHOOK_EVENTS } from './webhook-handler.js';

// Configuration
export { config, validateConfig } from './config.js';

// Default export for quick usage
import { SocialService } from './social-service.js';
export default SocialService;
