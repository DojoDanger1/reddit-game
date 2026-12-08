import { reddit, redis } from '@devvit/web/server';

export const createPost = async () => {
  const puzzleDate = new Date().toISOString().slice(0, 10);
  const key = `daily-post:${puzzleDate}`;

  // Only the first caller for this UTC date may submit a post.
  const attempt = await redis.incrBy(`${key}:attempts`, 1);

  if (attempt > 1) {
    const id = await redis.get(`${key}:id`);
    if (id) return { id };

    throw new Error(
      `A post for ${puzzleDate} was already requested. Check the subreddit and logs.`
    );
  }

  const post = await reddit.submitCustomPost({
    title: `Rabbit Hole · ${puzzleDate}`,
    postData: { puzzleDate },
  });

  await redis.set(`${key}:id`, post.id);
  return { id: post.id };
};