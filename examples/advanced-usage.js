/**
 * Example: Advanced Usage
 *
 * This example demonstrates advanced features of the Late API integration,
 * including direct client usage, bulk uploads, and custom configurations.
 */

import 'dotenv/config';
import { LateClient, SocialService, PLATFORMS, MEDIA_TYPES } from '../src/index.js';

async function main() {
  console.log('Late Social Integration - Advanced Usage Example\n');

  // ============================================
  // 1. Direct Client Usage
  // ============================================
  console.log('1. Using the LateClient directly...\n');

  const client = new LateClient(process.env.LATE_API_KEY);

  // Create a post with full control over the request
  const post = await client.createPost({
    content: 'Hello from the Late API! 🚀',
    platforms: [
      {
        platform: PLATFORMS.TWITTER,
        accountId: process.env.TWITTER_ACCOUNT_ID,
      },
      {
        platform: PLATFORMS.LINKEDIN,
        accountId: process.env.LINKEDIN_ACCOUNT_ID,
        // Platform-specific options can be added here
      },
    ],
    mediaItems: [
      LateClient.createMediaItem(MEDIA_TYPES.IMAGE, 'https://example.com/image.jpg'),
    ],
    publishNow: true,
  });

  console.log(`   Created post: ${post.post?._id}\n`);

  // ============================================
  // 2. List Connected Accounts
  // ============================================
  console.log('2. Listing connected accounts...\n');

  const accounts = await client.listAccounts();
  console.log('   Connected accounts:');
  for (const account of accounts.accounts || []) {
    console.log(`   - ${account.platform}: ${account.username} (${account._id})`);
  }

  // ============================================
  // 3. Bulk Upload Posts
  // ============================================
  console.log('\n3. Bulk uploading posts...\n');

  const bulkPosts = [
    {
      content: 'Post 1: Getting started with Late API',
      platforms: [{ platform: PLATFORMS.TWITTER, accountId: process.env.TWITTER_ACCOUNT_ID }],
      scheduledFor: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString(), // 1 hour from now
    },
    {
      content: 'Post 2: The power of automation',
      platforms: [{ platform: PLATFORMS.TWITTER, accountId: process.env.TWITTER_ACCOUNT_ID }],
      scheduledFor: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
    },
    {
      content: 'Post 3: Building great products',
      platforms: [{ platform: PLATFORMS.TWITTER, accountId: process.env.TWITTER_ACCOUNT_ID }],
      scheduledFor: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(), // 3 hours from now
    },
  ];

  const bulkResult = await client.bulkUpload(bulkPosts);
  console.log(`   Uploaded ${bulkResult.posts?.length || 0} posts\n`);

  // ============================================
  // 4. Custom Service Configuration
  // ============================================
  console.log('4. Custom service configuration...\n');

  // Create a service with custom account mappings
  const customService = new SocialService();
  customService.setDefaultAccounts({
    twitter: 'acc_custom_twitter',
    instagram: 'acc_custom_instagram',
    linkedin: 'acc_custom_linkedin',
  });

  // Now all posts will use these account IDs by default
  console.log('   Custom accounts configured\n');

  // ============================================
  // 5. Error Handling and Retry
  // ============================================
  console.log('5. Error handling and retry...\n');

  try {
    // This might fail if the post ID doesn't exist
    const status = await client.getPost('non_existent_post_id');
  } catch (error) {
    console.log(`   Caught error: ${error.message}`);
    console.log(`   Status code: ${error.statusCode}\n`);
  }

  // ============================================
  // 6. Analytics Retrieval
  // ============================================
  console.log('6. Getting analytics...\n');

  if (post.post?._id) {
    try {
      // Note: Analytics may not be immediately available
      const analytics = await client.getPostAnalytics(post.post._id);
      console.log('   Analytics:', analytics);
    } catch (error) {
      console.log(`   Analytics not yet available: ${error.message}`);
    }
  }

  console.log('\n✅ Advanced examples completed!');
}

main().catch(console.error);
