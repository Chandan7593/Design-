/**
 * Late API Client
 * A comprehensive client for the Late social media API (getlate.dev)
 *
 * Supports posting to: Twitter, Instagram, TikTok, LinkedIn, Facebook,
 * YouTube, Pinterest, Reddit, Bluesky, Threads, Google Business, Telegram, Snapchat
 */

import { config, validateConfig } from './config.js';

/**
 * Supported social media platforms
 */
export const PLATFORMS = {
  TWITTER: 'twitter',
  INSTAGRAM: 'instagram',
  TIKTOK: 'tiktok',
  LINKEDIN: 'linkedin',
  FACEBOOK: 'facebook',
  YOUTUBE: 'youtube',
  PINTEREST: 'pinterest',
  REDDIT: 'reddit',
  BLUESKY: 'bluesky',
  THREADS: 'threads',
  GOOGLE_BUSINESS: 'google-business',
  TELEGRAM: 'telegram',
  SNAPCHAT: 'snapchat',
};

/**
 * Post status values
 */
export const POST_STATUS = {
  PENDING: 'pending',
  SCHEDULED: 'scheduled',
  PUBLISHING: 'publishing',
  PUBLISHED: 'published',
  FAILED: 'failed',
};

/**
 * Media types supported by the API
 */
export const MEDIA_TYPES = {
  IMAGE: 'image',
  VIDEO: 'video',
  CAROUSEL: 'carousel',
};

class LateApiError extends Error {
  constructor(message, statusCode, response) {
    super(message);
    this.name = 'LateApiError';
    this.statusCode = statusCode;
    this.response = response;
  }
}

/**
 * Late API Client class
 */
export class LateClient {
  constructor(apiKey = null) {
    this.apiKey = apiKey || config.api.key;
    this.baseUrl = config.api.baseUrl;

    if (!this.apiKey) {
      console.warn('Warning: No API key provided. Call setApiKey() before making requests.');
    }
  }

  /**
   * Set the API key (useful for runtime configuration)
   */
  setApiKey(apiKey) {
    this.apiKey = apiKey;
  }

  /**
   * Make an authenticated request to the Late API
   */
  async request(endpoint, options = {}) {
    if (!this.apiKey) {
      throw new LateApiError('API key is required', 401, null);
    }

    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new LateApiError(
        data?.message || `API request failed with status ${response.status}`,
        response.status,
        data
      );
    }

    return data;
  }

  /**
   * Create a new post
   *
   * @param {Object} options - Post options
   * @param {string} options.content - The text content of the post
   * @param {Array} options.platforms - Array of platform configurations
   * @param {Array} [options.mediaItems] - Array of media items (images/videos)
   * @param {boolean} [options.publishNow] - Whether to publish immediately
   * @param {string} [options.scheduledFor] - ISO date string for scheduled posts
   * @param {string} [options.timezone] - Timezone for scheduled posts
   * @returns {Promise<Object>} The created post
   */
  async createPost({ content, platforms, mediaItems, publishNow = false, scheduledFor, timezone }) {
    const body = {
      content,
      platforms,
      publishNow,
    };

    if (mediaItems && mediaItems.length > 0) {
      body.mediaItems = mediaItems;
    }

    if (scheduledFor) {
      body.scheduledFor = scheduledFor;
      if (timezone) {
        body.timezone = timezone;
      }
    }

    return this.request('/posts', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  /**
   * Get a post by ID
   *
   * @param {string} postId - The post ID
   * @returns {Promise<Object>} The post details
   */
  async getPost(postId) {
    return this.request(`/posts/${postId}`);
  }

  /**
   * Update a post
   *
   * @param {string} postId - The post ID
   * @param {Object} updates - The fields to update
   * @returns {Promise<Object>} The updated post
   */
  async updatePost(postId, updates) {
    return this.request(`/posts/${postId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  /**
   * Delete a post
   *
   * @param {string} postId - The post ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  async deletePost(postId) {
    return this.request(`/posts/${postId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Retry a failed post
   *
   * @param {string} postId - The post ID
   * @returns {Promise<Object>} The retried post
   */
  async retryPost(postId) {
    return this.request(`/posts/${postId}/retry`, {
      method: 'POST',
    });
  }

  /**
   * Bulk upload multiple posts
   *
   * @param {Array} posts - Array of post objects
   * @returns {Promise<Object>} Bulk upload result
   */
  async bulkUpload(posts) {
    return this.request('/posts/bulk-upload', {
      method: 'POST',
      body: JSON.stringify({ posts }),
    });
  }

  /**
   * Get analytics for a post
   *
   * @param {string} postId - The post ID
   * @returns {Promise<Object>} Analytics data
   */
  async getPostAnalytics(postId) {
    return this.request(`/posts/${postId}/analytics`);
  }

  /**
   * List all connected accounts
   *
   * @returns {Promise<Array>} List of connected accounts
   */
  async listAccounts() {
    return this.request('/accounts');
  }

  /**
   * Helper method to create a platform configuration
   *
   * @param {string} platform - Platform name (use PLATFORMS constants)
   * @param {string} accountId - Account ID for the platform
   * @param {Object} [options] - Platform-specific options
   * @returns {Object} Platform configuration object
   */
  static createPlatformConfig(platform, accountId, options = {}) {
    return {
      platform,
      accountId,
      ...options,
    };
  }

  /**
   * Helper method to create a media item
   *
   * @param {string} type - Media type (use MEDIA_TYPES constants)
   * @param {string} url - URL of the media file
   * @param {Object} [options] - Additional media options
   * @returns {Object} Media item object
   */
  static createMediaItem(type, url, options = {}) {
    return {
      type,
      url,
      ...options,
    };
  }
}

export default LateClient;
