import axios from "axios";
import { ai, fail } from "./creative.js";
async function yt(resource, params) {
  if (!process.env.YOUTUBE_API_KEY)
    fail("YouTube unavailable. Configure YOUTUBE_API_KEY.", 503);
  try {
    return (
      await axios.get("https://www.googleapis.com/youtube/v3/" + resource, {
        params: { key: process.env.YOUTUBE_API_KEY, ...params },
        timeout: 12000,
      })
    ).data.items;
  } catch (e) {
    fail(
      "YouTube unavailable. Check API access and quota.",
      e.response?.status === 429 ? 429 : 502,
    );
  }
}
async function videos(ids) {
  if (!ids.length) return [];
  let items = await yt("videos", {
    part: "snippet,statistics",
    id: ids.join(","),
  });
  return items.map(({ id, snippet: s, statistics: v }) => ({
    title: s.title,
    channel: s.channelTitle,
    published: s.publishedAt,
    views: v.viewCount ?? null,
    likes: v.likeCount ?? null,
    comments: v.commentCount ?? null,
    url: "https://www.youtube.com/watch?v=" + id,
  }));
}
function terms(list) {
  let counts = new Map();
  for (let x of list)
    for (let word of new Set(
      x.title.toLowerCase().match(/[\p{L}\p{M}\d]{3,}/gu) || [],
    ))
      if (
        !"the and for how you are this with from that what your shorts"
          .split(" ")
          .includes(word)
      )
        counts.set(word, (counts.get(word) || 0) + 1);
  return Array.from(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)
    .map(([word, n]) => word + " (" + n + ")");
}
async function google(topic) {
  if (!process.env.SERPAPI_KEY)
    fail("Google Trends unavailable. Configure SERPAPI_KEY.", 503);
  let { data } = await axios.get("https://serpapi.com/search.json", {
    params: {
      engine: "google_trends",
      q: topic,
      date: "today 1-m",
      data_type: "TIMESERIES",
      api_key: process.env.SERPAPI_KEY,
    },
    timeout: 20000,
  });
  let points = data.interest_over_time?.timeline_data
    ?.map((x) => ({ date: x.date, index: x.values[0].extracted_value }))
    .filter((x) => Number.isFinite(x.index));
  if (!points?.length) fail("No Google Trends data available");
  const avg = (a) => a.reduce((n, x) => n + x.index, 0) / a.length;
  let risingQueries;
  try {
    let related = await axios.get("https://serpapi.com/search.json", {
      params: {
        engine: "google_trends",
        q: topic,
        date: "today 1-m",
        data_type: "RELATED_QUERIES",
        api_key: process.env.SERPAPI_KEY,
      },
      timeout: 15000,
    });
    risingQueries = related.data.related_queries?.rising
      ?.slice(0, 8)
      .map((x) => ({ query: x.query, growth: x.value, source: x.link }));
  } catch {}
  return {
    risingQueries: risingQueries?.length
      ? risingQueries
      : "Rising queries unavailable",
    source:
      "https://trends.google.com/trends/explore?date=today%201-m&q=" +
      encodeURIComponent(topic),
    ...(points.length >= 14 && {
      changeInIndexPointsLast7VsPrior7: Math.round(
        avg(points.slice(-7)) - avg(points.slice(-14, -7)),
      ),
    }),
    points,
  };
}
export async function trend(topic) {
  let [a, b] = await Promise.allSettled([
    (async () =>
      videos(
        (
          await yt("search", {
            part: "snippet",
            q: topic,
            type: "video",
            order: "viewCount",
            maxResults: 10,
            publishedAfter: new Date(Date.now() - 604800000).toISOString(),
            ...(/shorts/i.test(topic) && { videoDuration: "short" }),
          })
        ).map((x) => x.id.videoId),
      ))(),
    google(topic),
  ]);
  if (!a.value && !b.value)
    fail(
      "Live trend data unavailable. Check provider keys, search term and quota.",
      503,
    );
  return {
    topic,
    updated: new Date().toISOString(),
    youtubeStatus: a.value ? "YouTube • last 7 days" : "YouTube unavailable",
    trendsStatus: b.value
      ? "Google Trends via SerpApi"
      : "Google Trends unavailable",
    keywords: terms(a.value || []),
    videos: a.value || [],
    interest: b.value,
  };
}
export async function competitor(ctx, raw, analyze) {
  let key = raw
    .replace(/^(https?:\/\/)?(www\.|m\.)?youtube\.com\//, "")
    .replace(/^channel\//, "")
    .split(/[/?#]/)[0];
  if (!key.match(/^(@[\p{L}\p{M}\d._-]+|UC[\w-]{22})$/u))
    fail("Use a YouTube @handle or UC channel ID URL.");
  let [c] = await yt("channels", {
    part: "snippet,statistics,contentDetails",
    ...(key.startsWith("@") ? { forHandle: key } : { id: key }),
  });
  if (!c) fail("Channel not found.", 404);
  let uploads = await yt("playlistItems", {
    playlistId: c.contentDetails.relatedPlaylists.uploads,
    part: "contentDetails",
    maxResults: 30,
  });
  let all = await videos(uploads.map((x) => x.contentDetails.videoId)),
    recent = all.slice(0, 10),
    popular = [...all]
      .sort((a, b) => Number(b.views) - Number(a.views))
      .slice(0, 6);
  let result = {
    channel: c.id,
    name: c.snippet.title,
    updated: new Date().toISOString(),
    subscribers: c.statistics.hiddenSubscriberCount
      ? "Hidden"
      : c.statistics.subscriberCount,
    views: c.statistics.viewCount,
    recent,
    popular,
    themes: terms(all),
    audienceDNA: {
      basis:
        "Title terms in top public videos within the latest " +
        all.length +
        " uploads. Interest hypothesis only.",
      interests: terms(popular),
    },
  };
  if (analyze)
    result.analysis = await ai(
      ctx,
      "Analyze public title patterns and propose specific gaps. Do not infer private demographics.",
      result,
      {
        themes: "string",
        patterns: "string",
        opportunities: "string",
        gaps: "string",
        topics: "string",
      },
    );
  return result;
}
