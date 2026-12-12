import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import axios from "axios";
Object.assign(process.env, {
  DB_FILE: ":memory:",
  NODE_ENV: "test",
  MONGODB_URI: "",
  OPENAI_API_KEY: "",
  YOUTUBE_API_KEY: "",
  SERPAPI_KEY: "",
  SMTP_URL: "",
});
const app = (await import("../server/app.js")).default;
const agent = () => request.agent(app).set("X-ViralForge", "studio");
let a = agent(),
  b = agent(),
  idea,
  entry;
const f = {
  name: "A",
  email: "a@example.org",
  password: "samplePassword42",
  channel: "Studio",
  audience: "Students",
  language: "English",
  niche: "Coding",
  goal: "Growth",
  platform: "YouTube",
  format: "Long-form",
  reach: "0–1K",
  topic: "React",
  tone: "Friendly",
  count: "20",
};
test("unauthorized and missing header", async () => {
  await agent().get("/api/ideas").expect(401);
  await request(app).get("/api/ideas").expect(403);
});
test("registration and session", async () => {
  await a.post("/api/auth/register").send(f).expect(201);
  await b
    .post("/api/auth/register")
    .send({ ...f, email: "b@example.org" })
    .expect(201);
  assert.equal((await a.get("/api/auth/me")).body.profile.channel, "Studio");
});
test("logout and login", async () => {
  await a.post("/api/auth/logout").expect(200);
  await a.get("/api/ideas").expect(401);
  await a.post("/api/auth/login").send(f).expect(200);
});
test("validate generation and generate 20", async () => {
  await a
    .post("/api/ideas/generate")
    .send({ ...f, count: "99" })
    .expect(400);
  let { body } = await a.post("/api/ideas/generate").send(f).expect(200);
  assert.equal(body.ids.length, 20);
  idea = "/api/ideas/" + body.ids[0];
});
test("save, tag, notes and isolation", async () => {
  await a
    .post(idea + "/save")
    .send({})
    .expect(200);
  await a
    .put(idea)
    .send({
      folder: "Builds",
      tags: "app",
      notes: "Record Tuesday",
      completed: true,
    })
    .expect(200);
  await b.get(idea).expect(404);
  await b
    .post(idea + "/save")
    .send({})
    .expect(404);
  assert.equal(
    (await a.get("/api/workspace")).body.ideas.find((x) => x.saved).folder,
    "Builds",
  );
});
test("calendar create move and remove", async () => {
  let x = await a
    .post("/api/calendar")
    .send({ title: "Launch", date: "2026-12-15", status: "Idea" })
    .expect(200);
  entry = "/api/calendar/" + x.body._id;
  await b.put(entry).send({ date: "2026-12-20" }).expect(404);
  await a.put(entry).send({ date: "2026-12-22" }).expect(200);
  assert.equal((await a.get("/api/calendar")).body[0].date, "2026-12-22");
  await a.delete(entry).expect(200);
  assert.equal((await a.get("/api/calendar")).body.length, 0);
});
test("unavailable services are explicit", async () => {
  await a.get("/api/trends").expect(503);
  await a.post("/api/assistant/chat").send({ question: "hello" }).expect(503);
  await a
    .post("/api/competitors/analyze")
    .send({ channel: "@test" })
    .expect(503);
});
test("provider fixtures for public video and trend evidence", async () => {
  process.env.YOUTUBE_API_KEY = "fixture";
  process.env.SERPAPI_KEY = "fixture";
  axios.get = async (url) => ({
    data: url.includes("serpapi")
      ? {
          interest_over_time: {
            timeline_data: [
              { date: "Today", values: [{ extracted_value: 20 }] },
            ],
          },
        }
      : {
          items: [
            {
              id: url.endsWith("search") ? { videoId: "abc" } : "abc",
              snippet: { title: "React project", channelTitle: "Studio" },
              statistics: { viewCount: "123" },
              contentDetails: {
                relatedPlaylists: { uploads: "uploads" },
                videoId: "abc",
              },
            },
          ],
        },
  });
  let c = await a
    .post("/api/competitors/analyze")
    .send({ channel: "https://youtube.com/@studio" })
    .expect(200);
  assert.equal(c.body.popular[0].views, "123");
  let t = await a.get("/api/trends?q=react").expect(200);
  assert.equal(t.body.interest.points[0].index, 20);
  await b.get("/api/trends/" + t.body._id).expect(404);
});
test("structured strategist and rate limit", async () => {
  process.env.OPENAI_API_KEY = "fixture";
  axios.post = async () => ({
    data: {
      choices: [{ message: { content: '{"answer":"Try a tutorial"}' } }],
    },
  });
  await a
    .post("/api/assistant/chat")
    .send({ question: "Next topic?" })
    .expect(200);
  assert.equal(
    (await a.get("/api/workspace")).body.chat[0].answer,
    "Try a tutorial",
  );
  axios.post = async () => {
    throw { response: { status: 429 } };
  };
  await a
    .post("/api/assistant/chat")
    .send({ question: "Next topic?" })
    .expect(429);
});
test("deletion", async () => {
  await a.delete(idea).expect(200);
  await a.get(idea).expect(404);
  assert.equal((await a.get("/api/ideas")).body.length, 19);
});
test("sample workspace includes metadata", async () => {
  let x = await agent().get("/api/workspace").expect(200);
  assert.equal(x.body.ideas[0].platform, "YouTube");
});
test("AI batch, battle, packaging and 70 title options using schema fixtures", async () => {
  axios.post = async (url, payload) => {
    const schema = payload.response_format.json_schema.schema;
    const n = Number(payload.messages[0].content.match(/exactly (\d+)/)?.[1]);
    function fixture(node) {
      if (node.type === "integer") return 81;
      if (node.type === "string") return "Example";
      if (node.type === "array")
        return Array.from({ length: n }, () => fixture(node.items));
      return Object.fromEntries(
        Object.entries(node.properties).map(([k, v]) => [k, fixture(v)]),
      );
    }
    return {
      data: {
        choices: [{ message: { content: JSON.stringify(fixture(schema)) } }],
      },
    };
  };
  let batch = await b
    .post("/api/ideas/generate")
    .send({ ...f, count: "30" })
    .expect(200);
  assert.equal(batch.body.ids.length, 30);
  let pack = await b
    .post("/api/ideas/" + batch.body.ids[0] + "/plan")
    .send({})
    .expect(200);
  assert.ok(pack.body.script);
  let t = await b.post("/api/titles").send({ topic: "React" }).expect(200);
  assert.equal(t.body.titles.length, 70);
  await b
    .post("/api/battle")
    .send({ pair: ["Learn React", "Build a game"] })
    .expect(200);
});
