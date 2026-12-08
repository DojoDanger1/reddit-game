import { reddit } from "@devvit/web/server";
import { generatePuzzle } from "../shared/puzzle";
import { getRandomSubreddits } from "./subreddit";

export async function genPuzzle() {
  console.log("Fetching subreddits...");
  const subreddits = await getRandomSubreddits(67);
  console.log("Subreddits received:", subreddits);

  const largest = subreddits.reduce((max, current) =>
    current.subscribers > max.subscribers ? current : max
  );

  const focus = largest.name;

  const posts = await reddit.getNewPosts({
    subredditName: focus,
    limit: 20,
  }).all();

  console.log(posts);

  return generatePuzzle(posts, subreddits, focus);
}