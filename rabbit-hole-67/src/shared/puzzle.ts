export type PuzzleSubreddit = {
  name: string;
  description: string;
  subscribers: number;
};

export type PuzzlePost = {
  title: string;
  author: string;
  score: number;
};

export type PuzzleWord = {
  word: string;
  weight: number;
};

export type Puzzle = {
  number: number;
  date: string;
  subreddits: PuzzleSubreddit[];
  focus: string;
  posts: PuzzlePost[];
  words: {
    options: string[];
    cloud: PuzzleWord[];
  };
};

/*
 * Puzzle: all the data for one daily game, as a single JSON object.
 *
 * {
 *   "number": 37,                         daily puzzle number shown in the header
 *   "date": "2026-12-07",                 UTC date (YYYY-MM-DD) the puzzle is for
 *
 *   "subreddits": [                       round 1: 4-5 subreddits to choose from
 *     {
 *       "name": "castiron",               subreddit name without the "r/"
 *       "description": "...",             one short line shown under the name
 *       "subscribers": 1200000            correct answer = highest subscribers
 *     }
 *   ],
 *
 *   "focus": "castiron",                  subreddit that rounds 2-4 are about
 *
 *   "posts": [                            round 2: 4-5 top posts from "focus"
 *     {
 *       "title": "...",                   post title as shown on Reddit
 *       "author": "username",             without the "u/"
 *       "score": 48200                    correct answer = highest score;
 *     }                                   round 3 asks for that post's score
 *   ],
 *
 *   "words": {                            round 4
 *     "options": ["pan", "seasoning"],    exactly 6 words shown as tiles,
 *                                         one of them must be the answer
 *     "cloud": [                          top words revealed after the guess
 *       { "word": "seasoning", "weight": 1.0 }
 *     ]                                   correct answer = highest weight
 *   }
 * }
 */

export function generatePuzzle(posts: any[], subreddits: any[], focus: string) {
  // Your puzzle generation logic

  // const randomPost = posts[
  //   Math.floor(Math.random() * posts.length)
  // ];

  return {
    number: 37,
    date: '2026-12-07',
    subreddits: [
      {
        name: subreddits[0].name,
        description: subreddits[0].description,
        subscribers: subreddits[0].subscribers,
      },
      {
        name: subreddits[1].name,
        description: subreddits[1].description,
        subscribers: subreddits[1].subscribers,
      },
      {
        name: subreddits[2].name,
        description: subreddits[2].description,
        subscribers: subreddits[2].subscribers,
      },
      {
        name: subreddits[3].name,
        description: subreddits[3].description,
        subscribers: subreddits[3].subscribers,
      },
    ],
    focus: focus,
    posts: [
      {
        title: posts[0].title,
        author: posts[0].authorName,
        score: posts[0].score,
      },
      {
        title: posts[1].title,
        author: posts[1].authorName,
        score: posts[1].score,
      },
      {
        title: posts[2].title,
        author: posts[2].authorName,
        score: posts[2].score,
      },
      {
        title: posts[3].title,
        author: posts[3].authorName,
        score: posts[3].score,
      },
    ],
    words: {
      options: ['pan', 'seasoning', 'egg', 'rust', 'skillet', 'oil'],
      cloud: [
        { word: 'pan', weight: 0.7 },
        { word: 'egg', weight: 0.55 },
        { word: 'seasoning', weight: 1 },
        { word: 'oil', weight: 0.45 },
        { word: 'rust', weight: 0.35 },
        { word: 'skillet', weight: 0.3 },
        { word: 'cornbread', weight: 0.2 },
        { word: 'flaxseed', weight: 0.15 },
        { word: 'lodge', weight: 0.15 },
      ],
    },
  };
}

export const samplePuzzle: Puzzle = {
  number: 37,
  date: '2026-12-07',
  subreddits: [
    {
      name: 'fermentation',
      description: 'Krauts, kimchi and mystery jars',
      subscribers: 412000,
    },
    {
      name: 'castiron',
      description: 'Seasoning, restoring, frying eggs',
      subscribers: 1200000,
    },
    {
      name: 'Breadit',
      description: 'Crumb shots and loaf help',
      subscribers: 934000,
    },
    {
      name: 'Sourdough',
      description: 'Starters, hydration, ear envy',
      subscribers: 578000,
    },
  ],
  focus: 'castiron',
  posts: [
    {
      title: 'Found this at a yard sale for $3. Worth restoring?',
      author: 'sample_user_1',
      score: 9100,
    },
    {
      title: "My grandma's pan, 80 years and still going",
      author: 'sample_user_2',
      score: 31400,
    },
    {
      title: 'Daily reminder: you can use soap',
      author: 'sample_user_3',
      score: 48200,
    },
    {
      title: "First egg that didn't stick!",
      author: 'sample_user_4',
      score: 22700,
    },
  ],
  words: {
    options: ['pan', 'seasoning', 'egg', 'rust', 'skillet', 'oil'],
    cloud: [
      { word: 'pan', weight: 0.7 },
      { word: 'egg', weight: 0.55 },
      { word: 'seasoning', weight: 1 },
      { word: 'oil', weight: 0.45 },
      { word: 'rust', weight: 0.35 },
      { word: 'skillet', weight: 0.3 },
      { word: 'cornbread', weight: 0.2 },
      { word: 'flaxseed', weight: 0.15 },
      { word: 'lodge', weight: 0.15 },
    ],
  },
};
