/**
 * Example: Create a Post
 *
 * This example demonstrates how to create posts using the Late API.
 * Run with: npm run example:post
 *
 * Before running, make sure to:
 * 1. Copy .env.example to .env
 * 2. Add your Late API key (get one at https://getlate.dev/signup)
 * 3. Add your account IDs (find them in your Late dashboard)
 */

import 'dotenv/config';
import { SocialService, PLATFORMS } from '../src/index.js';

async function main() {
  // Initialize the social service
  const social = new SocialService();

  console.log('Late Social Integration - Create Post Example\n');

  try {
    // Example 1: Post to a single platform
    console.log('1. Posting to Twitter...');
    const twitterPost = await social.postTo(PLATFORMS.TWITTER, 'Hello from Late API! 🚀');
    console.log(`   Post created: ${twitterPost.post?._id}`);

    // Example 2: Post to multiple platforms at once
    console.log('\n2. Posting to multiple platforms...');
    const multiPost = await social.postToMultiple(
      [PLATFORMS.TWITTER, PLATFORMS.LINKEDIN, PLATFORMS.BLUESKY],
      'Exciting news! We just integrated with Late API to post everywhere at once. #automation #socialmedia'
    );
    console.log(`   Post created: ${multiPost.post?._id}`);

    // Example 3: Post with an image
    console.log('\n3. Posting with an image...');
    const imagePost = await social.postWithImage(
      [PLATFORMS.INSTAGRAM, PLATFORMS.TWITTER],
      'Beautiful sunset today! #photography #nature',
      'https://example.com/sunset.jpg'
    );
    console.log(`   Post created: ${imagePost.post?._id}`);

    // Example 4: Post a carousel
    console.log('\n4. Posting a carousel...');
    const carouselPost = await social.postCarousel(
      [PLATFORMS.INSTAGRAM],
      'Check out our product gallery! Swipe to see more 👉',
      [
        'https://example.com/product1.jpg',
        'https://example.com/product2.jpg',
        'https://example.com/product3.jpg',
      ]
    );
    console.log(`   Post created: ${carouselPost.post?._id}`);

    // Example 5: Get post status
    if (twitterPost.post?._id) {
      console.log('\n5. Checking post status...');
      const status = await social.getPostStatus(twitterPost.post._id);
      console.log(`   Status: ${status.post?.status}`);
    }

    console.log('\n✅ All examples completed successfully!');
  } catch (error) {
    console.error('\n❌ Error:', error.message);

    if (error.statusCode === 401) {
      console.error('\nMake sure your LATE_API_KEY is set correctly in .env');
    }
  }
}

main();
