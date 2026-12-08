import { reddit, redis } from "@devvit/web/server";
import { generatePuzzle } from "../shared/puzzle";
import { getRandomSubreddits } from "./subreddit";
import { getTopNouns } from "./core/subreddit-nouns";

function shuffleArray(array: any[]) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function getDailySeed() {
    const date = new Date().toISOString().slice(0, 10);

    return date.split("").reduce(
        (hash, char) => Math.imul(31, hash) + char.charCodeAt(0) | 0,
        0
    );
}

export async function genPuzzle() {
  const date = new Date().toISOString().slice(0, 10);
  const key = `daily-puzzle-${date}`;

  // Check whether today's puzzle already exists
  const cached = await redis.get(key);

  if (cached) {
      return JSON.parse(cached);
  }

  // Generate puzzle if it doesn't exist
  // ...

  const seed = getDailySeed();

  console.log("Fetching subreddits...");
  const subreddits = await getRandomSubreddits(seed);
  console.log("Subreddits received:", subreddits);

  const largest = subreddits.reduce((max, current) =>
    current.subscribers > max.subscribers ? current : max
  );

  const focus = largest.name;

  const posts = await reddit.getNewPosts({
    subredditName: focus,
    limit: 20,
  }).all();

  const nouns = (await getTopNouns(focus)).nouns;
  shuffleArray(nouns);

  const puzzle = generatePuzzle(posts, subreddits, focus, nouns);

  // Save it for the rest of the day
  await redis.set(key, JSON.stringify(puzzle));

  return puzzle;
}