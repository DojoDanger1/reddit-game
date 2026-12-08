import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { getTopNouns } from '../core/subreddit-nouns';
import { createPost } from '../core/post';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const post = await createPost();

    return c.json<UiResponse>(
      {
        navigateTo: `https://www.reddit.com/comments/${post.id.replace(/^t3_/, '')}/`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to create post',
      },
      400
    );
  }
});

menu.post('/noun-search', (c) =>
  c.json<UiResponse>({
    showForm: {
      name: 'nounSearch',
      form: {
        title: 'Find nouns in recent post titles',
        fields: [
          {
            type: 'string',
            name: 'community',
            label: 'English-language subreddit',
            required: true,
          },
        ],
        acceptLabel: 'Count nouns',
      },
    },
  })
);

menu.post('/noun-results', async (c) => {
  const { community } = await c.req.json<{ community?: string }>();
  const name = community?.trim().replace(/^\/?r\//i, '');
  if (!name || !/^[a-z0-9_]{2,21}$/i.test(name)) {
    return c.json<UiResponse>({
      showToast: 'Enter a subreddit name, for example r/castiron.',
    });
  }
  try {
    const { titleCount, nouns } = await getTopNouns(name);
    const result = nouns
      .map(({ word, count }) => `${word} (${count})`)
      .join(', ');
    return c.json<UiResponse>({
      showToast: `r/${name}, ${titleCount} titles: ${result || 'No common nouns found.'}`,
    });
  } catch (error) {
    console.error('Noun lookup failed', error);
    return c.json<UiResponse>({
      showToast: `Could not read titles from r/${name}. Try again or choose another community.`,
    });
  }
});
