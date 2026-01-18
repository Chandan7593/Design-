/**
 * Configuration module for Late API integration
 * Environment variables are loaded from .env file
 */

export const config = {
  // Late API settings
  api: {
    key: process.env.LATE_API_KEY || '',
    baseUrl: process.env.LATE_API_BASE_URL || 'https://getlate.dev/api/v1',
  },

  // Webhook settings
  webhook: {
    port: parseInt(process.env.WEBHOOK_PORT || '3000', 10),
    secret: process.env.WEBHOOK_SECRET || '',
  },

  // Pre-configured account IDs (optional - can also be passed per request)
  accounts: {
    twitter: process.env.TWITTER_ACCOUNT_ID || '',
    instagram: process.env.INSTAGRAM_ACCOUNT_ID || '',
    linkedin: process.env.LINKEDIN_ACCOUNT_ID || '',
    tiktok: process.env.TIKTOK_ACCOUNT_ID || '',
    facebook: process.env.FACEBOOK_ACCOUNT_ID || '',
    youtube: process.env.YOUTUBE_ACCOUNT_ID || '',
    pinterest: process.env.PINTEREST_ACCOUNT_ID || '',
    reddit: process.env.REDDIT_ACCOUNT_ID || '',
    bluesky: process.env.BLUESKY_ACCOUNT_ID || '',
    threads: process.env.THREADS_ACCOUNT_ID || '',
    googleBusiness: process.env.GOOGLE_BUSINESS_ACCOUNT_ID || '',
    telegram: process.env.TELEGRAM_ACCOUNT_ID || '',
    snapchat: process.env.SNAPCHAT_ACCOUNT_ID || '',
  },
};

/**
 * Validate that required configuration is present
 */
export function validateConfig() {
  const errors = [];

  if (!config.api.key) {
    errors.push('LATE_API_KEY is required. Get your API key from https://getlate.dev/signup');
  }

  if (errors.length > 0) {
    throw new Error(`Configuration errors:\n${errors.join('\n')}`);
  }

  return true;
}

export default config;
