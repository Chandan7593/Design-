/**
 * Example: Schedule Posts
 *
 * This example demonstrates how to schedule posts for future publishing.
 * Run with: npm run example:schedule
 *
 * Before running, make sure to:
 * 1. Copy .env.example to .env
 * 2. Add your Late API key (get one at https://getlate.dev/signup)
 * 3. Add your account IDs (find them in your Late dashboard)
 */

import 'dotenv/config';
import { SocialService, PLATFORMS } from '../src/index.js';

async function main() {
  const social = new SocialService();

  console.log('Late Social Integration - Schedule Post Example\n');

  try {
    // Schedule a post for tomorrow at 9 AM
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);

    console.log('1. Scheduling a post for tomorrow at 9 AM...');
    const scheduledPost = await social.schedulePost(
      [PLATFORMS.TWITTER, PLATFORMS.LINKEDIN],
      'Good morning! Here\'s your daily dose of inspiration. ☀️ #MondayMotivation',
      tomorrow,
      { timezone: 'America/New_York' }
    );
    console.log(`   Scheduled post ID: ${scheduledPost.post?._id}`);
    console.log(`   Scheduled for: ${tomorrow.toISOString()}`);

    // Schedule a post for a specific date/time
    console.log('\n2. Scheduling a post for a specific date...');
    const specificDate = new Date('2025-01-01T00:00:00Z');
    const newYearPost = await social.schedulePost(
      [PLATFORMS.TWITTER, PLATFORMS.INSTAGRAM, PLATFORMS.FACEBOOK],
      'Happy New Year! 🎉 Wishing you all the best in 2025! #HappyNewYear #2025',
      specificDate,
      { timezone: 'UTC' }
    );
    console.log(`   Scheduled post ID: ${newYearPost.post?._id}`);

    // Schedule multiple posts (content calendar)
    console.log('\n3. Creating a content calendar (3 posts)...');
    const contentCalendar = [
      {
        content: 'Monday Tip: Start your week with a clear goal! 🎯',
        date: getNextDayOfWeek(1), // Next Monday
      },
      {
        content: 'Wednesday Wisdom: Learning never stops! 📚',
        date: getNextDayOfWeek(3), // Next Wednesday
      },
      {
        content: 'Friday Fun: Time to celebrate your wins! 🎉',
        date: getNextDayOfWeek(5), // Next Friday
      },
    ];

    for (const item of contentCalendar) {
      const post = await social.schedulePost(
        [PLATFORMS.TWITTER, PLATFORMS.LINKEDIN],
        item.content,
        item.date,
        { timezone: 'America/Los_Angeles' }
      );
      console.log(`   Scheduled: "${item.content.substring(0, 30)}..." for ${item.date.toDateString()}`);
    }

    console.log('\n✅ All posts scheduled successfully!');
  } catch (error) {
    console.error('\n❌ Error:', error.message);

    if (error.statusCode === 401) {
      console.error('\nMake sure your LATE_API_KEY is set correctly in .env');
    }
  }
}

/**
 * Helper function to get the next occurrence of a day of week
 * @param {number} dayOfWeek - 0 = Sunday, 1 = Monday, etc.
 */
function getNextDayOfWeek(dayOfWeek) {
  const today = new Date();
  const resultDate = new Date(today);
  resultDate.setDate(today.getDate() + ((7 + dayOfWeek - today.getDay()) % 7 || 7));
  resultDate.setHours(10, 0, 0, 0); // 10 AM
  return resultDate;
}

main();
