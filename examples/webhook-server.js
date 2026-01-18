/**
 * Example: Webhook Server
 *
 * This example demonstrates how to set up a webhook server to receive
 * real-time updates about post status and analytics.
 * Run with: npm run example:webhook
 *
 * Before running, make sure to:
 * 1. Copy .env.example to .env
 * 2. Set WEBHOOK_PORT (default: 3000)
 * 3. Set WEBHOOK_SECRET (optional but recommended for security)
 * 4. Configure the webhook URL in your Late dashboard
 */

import 'dotenv/config';
import { WebhookHandler, WEBHOOK_EVENTS } from '../src/index.js';

async function main() {
  console.log('Late Social Integration - Webhook Server Example\n');

  // Create webhook handler
  const webhook = new WebhookHandler({
    port: process.env.WEBHOOK_PORT || 3000,
    secret: process.env.WEBHOOK_SECRET,
  });

  // Register event handlers

  // Handle post published events
  webhook.onPostPublished((event) => {
    console.log('\n📢 Post Published!');
    console.log(`   Post ID: ${event.data?.postId}`);
    console.log(`   Platform: ${event.data?.platform}`);
    console.log(`   URL: ${event.data?.url}`);
  });

  // Handle post failed events
  webhook.onPostFailed((event) => {
    console.log('\n❌ Post Failed!');
    console.log(`   Post ID: ${event.data?.postId}`);
    console.log(`   Platform: ${event.data?.platform}`);
    console.log(`   Error: ${event.data?.error}`);

    // You could implement retry logic here
    // await socialService.retryPost(event.data.postId);
  });

  // Handle scheduled post events
  webhook.onPostScheduled((event) => {
    console.log('\n📅 Post Scheduled!');
    console.log(`   Post ID: ${event.data?.postId}`);
    console.log(`   Scheduled for: ${event.data?.scheduledFor}`);
  });

  // Handle analytics updates
  webhook.onAnalyticsUpdated((event) => {
    console.log('\n📊 Analytics Updated!');
    console.log(`   Post ID: ${event.data?.postId}`);
    console.log(`   Likes: ${event.data?.analytics?.likes}`);
    console.log(`   Shares: ${event.data?.analytics?.shares}`);
    console.log(`   Impressions: ${event.data?.analytics?.impressions}`);
  });

  // Handle all events (for logging/debugging)
  webhook.on('*', (event) => {
    console.log(`\n[${new Date().toISOString()}] Event received: ${event.type}`);
  });

  // Start the server
  await webhook.start();

  console.log('\nWebhook server is running!');
  console.log('Configure this URL in your Late dashboard:');
  console.log(`  http://your-server:${process.env.WEBHOOK_PORT || 3000}/webhook`);
  console.log('\nFor local development, use a tunnel service like ngrok:');
  console.log('  ngrok http 3000');
  console.log('\nPress Ctrl+C to stop the server.\n');

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    console.log('\nShutting down webhook server...');
    await webhook.stop();
    process.exit(0);
  });
}

main();
