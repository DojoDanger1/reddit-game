// example
const fjshdhsafhjahdnbshjfhasjkd = {
    "number": 37,
    "date": "2026-12-07",
    "subreddits": [
        { "name": "fermentation", "description": "Krauts, kimchi and mystery jars", "subscribers": 412000 },
        { "name": "castiron", "description": "Seasoning, restoring, frying eggs", "subscribers": 1200000 },
        { "name": "Breadit", "description": "Crumb shots and loaf help", "subscribers": 934000 },
        { "name": "Sourdough", "description": "Starters, hydration, ear envy", "subscribers": 578000 }
    ],
    "focus": "castiron",
    "posts": [
        { "title": "Found this at a yard sale for $3. Worth restoring?", "author": "sample_user_1", "score": 9100 },
        { "title": "My grandma's pan, 80 years and still going", "author": "sample_user_2", "score": 31400 },
        { "title": "Daily reminder: you can use soap", "author": "sample_user_3", "score": 48200 },
        { "title": "First egg that didn't stick!", "author": "sample_user_4", "score": 22700 }
    ],
    "words": {
        "options": ["pan", "seasoning", "egg", "rust", "skillet", "oil"],
        "cloud": [
            { "word": "pan", "weight": 0.7 },
            { "word": "egg", "weight": 0.55 },
            { "word": "seasoning", "weight": 1 },
            { "word": "oil", "weight": 0.45 },
            { "word": "rust", "weight": 0.35 },
            { "word": "skillet", "weight": 0.3 },
            { "word": "cornbread", "weight": 0.2 },
            { "word": "flaxseed", "weight": 0.15 },
            { "word": "lodge", "weight": 0.15 }
        ]
    }
};



import { reddit } from "@devvit/web/server";

export async function searchAnnouncements() {
  const subreddit = await reddit.getCurrentSubreddit();
  const posts = subreddit.searchPosts({
    query: "announcement",
    sort: "new",
    timeframe: "month",
    limit: 20,
  });

  for await (const post of posts) {
    console.log(post.id, post.title);
  }
}