# GetLate Social Integration

A comprehensive social media integration using the [Late API](https://getlate.dev) - Post to 13+ platforms with one API.

## Supported Platforms

- Twitter/X
- Instagram
- TikTok
- LinkedIn
- Facebook
- YouTube
- Pinterest
- Reddit
- Bluesky
- Threads
- Google Business
- Telegram
- Snapchat

## Installation

```bash
npm install
```

## Configuration

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Get your API key from [getlate.dev/signup](https://getlate.dev/signup)

3. Add your API key and account IDs to `.env`:
   ```
   LATE_API_KEY=your_api_key_here
   TWITTER_ACCOUNT_ID=acc_xxx
   INSTAGRAM_ACCOUNT_ID=acc_xxx
   ```

## Quick Start

```javascript
import { SocialService, PLATFORMS } from './src/index.js';

const social = new SocialService();

// Post to Twitter
await social.postTo(PLATFORMS.TWITTER, 'Hello world!');

// Post to multiple platforms
await social.postToMultiple(
  [PLATFORMS.TWITTER, PLATFORMS.LINKEDIN],
  'Exciting news!'
);

// Post with image
await social.postWithImage(
  [PLATFORMS.INSTAGRAM],
  'Beautiful photo!',
  'https://example.com/image.jpg'
);

// Schedule a post
await social.schedulePost(
  [PLATFORMS.TWITTER],
  'Scheduled post!',
  new Date('2025-01-01T10:00:00Z')
);
```

## Examples

Run the examples to see the integration in action:

```bash
# Create posts
npm run example:post

# Schedule posts
npm run example:schedule

# Start webhook server
npm run example:webhook
```

## API Reference

### SocialService

High-level service for managing social media posts.

| Method | Description |
|--------|-------------|
| `postTo(platform, content)` | Post to a single platform |
| `postToMultiple(platforms, content)` | Post to multiple platforms |
| `postToAll(content)` | Post to all configured platforms |
| `postWithImage(platforms, content, imageUrl)` | Post with an image |
| `postWithVideo(platforms, content, videoUrl)` | Post with a video |
| `postCarousel(platforms, content, imageUrls)` | Post a carousel |
| `schedulePost(platforms, content, date)` | Schedule a post |
| `getPostStatus(postId)` | Get post status |
| `getAnalytics(postId)` | Get post analytics |
| `retryPost(postId)` | Retry a failed post |

### LateClient

Low-level API client for direct Late API access.

| Method | Description |
|--------|-------------|
| `createPost(options)` | Create a new post |
| `getPost(postId)` | Get post by ID |
| `updatePost(postId, updates)` | Update a post |
| `deletePost(postId)` | Delete a post |
| `retryPost(postId)` | Retry failed post |
| `bulkUpload(posts)` | Bulk upload posts |
| `getPostAnalytics(postId)` | Get analytics |
| `listAccounts()` | List connected accounts |

### WebhookHandler

Webhook server for real-time updates.

```javascript
import { WebhookHandler } from './src/index.js';

const webhook = new WebhookHandler({ port: 3000 });

webhook.onPostPublished((event) => {
  console.log('Post published:', event.data);
});

webhook.onPostFailed((event) => {
  console.log('Post failed:', event.data);
});

await webhook.start();
```

## Documentation

- [Late API Documentation](https://docs.getlate.dev)
- [API Reference](https://docs.getlate.dev/core/posts)

## License

MIT
