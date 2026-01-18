/**
 * Social Media Service
 * High-level service for managing social media posts across multiple platforms
 */

import { LateClient, PLATFORMS, MEDIA_TYPES } from './late-client.js';
import { config } from './config.js';

/**
 * Social Media Service class
 * Provides a simplified interface for common social media operations
 */
export class SocialService {
  constructor(apiKey = null) {
    this.client = new LateClient(apiKey);
    this.defaultAccounts = config.accounts;
  }

  /**
   * Set API key at runtime
   */
  setApiKey(apiKey) {
    this.client.setApiKey(apiKey);
  }

  /**
   * Configure default accounts for platforms
   *
   * @param {Object} accounts - Map of platform to account ID
   */
  setDefaultAccounts(accounts) {
    this.defaultAccounts = { ...this.defaultAccounts, ...accounts };
  }

  /**
   * Get account ID for a platform (from defaults or config)
   */
  getAccountId(platform) {
    const platformKey = platform.replace('-', '');
    return this.defaultAccounts[platformKey] || this.defaultAccounts[platform];
  }

  /**
   * Post to a single platform
   *
   * @param {string} platform - Platform name
   * @param {string} content - Post content
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Created post
   */
  async postTo(platform, content, options = {}) {
    const accountId = options.accountId || this.getAccountId(platform);

    if (!accountId) {
      throw new Error(`No account ID configured for platform: ${platform}`);
    }

    const platforms = [{ platform, accountId }];

    return this.client.createPost({
      content,
      platforms,
      publishNow: true,
      ...options,
    });
  }

  /**
   * Post to multiple platforms simultaneously
   *
   * @param {Array<string>} platforms - Array of platform names
   * @param {string} content - Post content
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Created post
   */
  async postToMultiple(platforms, content, options = {}) {
    const platformConfigs = platforms.map(platform => {
      const accountId = options.accountIds?.[platform] || this.getAccountId(platform);
      if (!accountId) {
        throw new Error(`No account ID configured for platform: ${platform}`);
      }
      return { platform, accountId };
    });

    return this.client.createPost({
      content,
      platforms: platformConfigs,
      publishNow: true,
      ...options,
    });
  }

  /**
   * Post to all configured platforms
   *
   * @param {string} content - Post content
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Created post
   */
  async postToAll(content, options = {}) {
    const platforms = Object.entries(this.defaultAccounts)
      .filter(([_, accountId]) => accountId)
      .map(([platform, accountId]) => ({
        platform: platform.replace(/([A-Z])/g, '-$1').toLowerCase(),
        accountId,
      }));

    if (platforms.length === 0) {
      throw new Error('No platforms configured. Set account IDs in config or call setDefaultAccounts()');
    }

    return this.client.createPost({
      content,
      platforms,
      publishNow: true,
      ...options,
    });
  }

  /**
   * Schedule a post for later
   *
   * @param {Array<string>} platforms - Array of platform names
   * @param {string} content - Post content
   * @param {Date|string} scheduledFor - When to publish
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Scheduled post
   */
  async schedulePost(platforms, content, scheduledFor, options = {}) {
    const platformConfigs = platforms.map(platform => {
      const accountId = options.accountIds?.[platform] || this.getAccountId(platform);
      if (!accountId) {
        throw new Error(`No account ID configured for platform: ${platform}`);
      }
      return { platform, accountId };
    });

    const scheduledTime = scheduledFor instanceof Date
      ? scheduledFor.toISOString()
      : scheduledFor;

    return this.client.createPost({
      content,
      platforms: platformConfigs,
      scheduledFor: scheduledTime,
      timezone: options.timezone || 'UTC',
      ...options,
    });
  }

  /**
   * Post with an image
   *
   * @param {Array<string>} platforms - Array of platform names
   * @param {string} content - Post content
   * @param {string} imageUrl - URL of the image
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Created post
   */
  async postWithImage(platforms, content, imageUrl, options = {}) {
    const mediaItems = [{ type: MEDIA_TYPES.IMAGE, url: imageUrl }];

    return this.postToMultiple(platforms, content, {
      ...options,
      mediaItems,
    });
  }

  /**
   * Post with a video
   *
   * @param {Array<string>} platforms - Array of platform names
   * @param {string} content - Post content
   * @param {string} videoUrl - URL of the video
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Created post
   */
  async postWithVideo(platforms, content, videoUrl, options = {}) {
    const mediaItems = [{ type: MEDIA_TYPES.VIDEO, url: videoUrl }];

    return this.postToMultiple(platforms, content, {
      ...options,
      mediaItems,
    });
  }

  /**
   * Post a carousel (multiple images)
   *
   * @param {Array<string>} platforms - Array of platform names
   * @param {string} content - Post content
   * @param {Array<string>} imageUrls - Array of image URLs
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Created post
   */
  async postCarousel(platforms, content, imageUrls, options = {}) {
    const mediaItems = imageUrls.map(url => ({
      type: MEDIA_TYPES.IMAGE,
      url,
    }));

    return this.postToMultiple(platforms, content, {
      ...options,
      mediaItems,
    });
  }

  /**
   * Get post status
   *
   * @param {string} postId - Post ID
   * @returns {Promise<Object>} Post details
   */
  async getPostStatus(postId) {
    return this.client.getPost(postId);
  }

  /**
   * Get post analytics
   *
   * @param {string} postId - Post ID
   * @returns {Promise<Object>} Analytics data
   */
  async getAnalytics(postId) {
    return this.client.getPostAnalytics(postId);
  }

  /**
   * Retry a failed post
   *
   * @param {string} postId - Post ID
   * @returns {Promise<Object>} Retried post
   */
  async retryPost(postId) {
    return this.client.retryPost(postId);
  }

  /**
   * List all connected accounts
   *
   * @returns {Promise<Array>} List of accounts
   */
  async listAccounts() {
    return this.client.listAccounts();
  }
}

// Export platform constants for convenience
export { PLATFORMS, MEDIA_TYPES };

export default SocialService;
