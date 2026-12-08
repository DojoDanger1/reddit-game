import subredditList from "./subreddits-sfw.txt?raw";
import { reddit } from "@devvit/web/server";

function seededRandom(seed: number) {
  let state = seed;

  return function () {
    state = (state + 0x6D2B79F5) | 0;

    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function getRandomSubreddits(seed: number) {
  const subreddits = subredditList
    .split("\n")
    .map(s => s.trim())
    .filter(Boolean);

  const random = seededRandom(seed);
  const shuffled = [...subreddits];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const temp = shuffled[i]!;
    shuffled[i] = shuffled[j]!;
    shuffled[j] = temp;
  }

  const selectedSubreddits = shuffled.slice(0, 4);

  const subredditDicts = await Promise.all(
    selectedSubreddits.map(async name => {
      const info = await reddit.getSubredditInfoByName(name);

      return {
        name,
        title: info.title,
        description: info.description?.markdown ?? "",
        subscribers: info.subscribersCount ?? 0,
      };
    })
  );

  return subredditDicts;
}