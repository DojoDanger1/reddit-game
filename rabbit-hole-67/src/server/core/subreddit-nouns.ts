import { reddit } from '@devvit/web/server';
import { rankTitleNouns } from './nouns';

export async function getTopNouns(subredditName: string) {
  const posts = await reddit
    .getNewPosts({ subredditName, limit: 100 })
    .get(100);
  return {
    titleCount: posts.length,
    nouns: rankTitleNouns(posts.map((post) => post.title)),
  };
}
