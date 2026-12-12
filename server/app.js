import "dotenv/config";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import cors from "cors";
import cookies from "cookie-parser";
import jwt from "jsonwebtoken";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import mail from "nodemailer";
import { db } from "./db.js";
import { ai, generate, local, fail, titles } from "./creative.js";
import { trend, competitor } from "./research.js";
const {
  User,
  CreatorProfile: Profile,
  GeneratedIdea: Idea,
  SavedIdea: Saved,
  ContentCalendar: Calendar,
  AIConversation: Chat,
  TrendingTopic: Trend,
  Competitor,
  UserPreferences: Prefs,
} = db;
const env = process.env,
  prod = env.NODE_ENV === "production",
  secret = env.JWT_SECRET || randomBytes(48).toString("hex");
if (prod && (!env.APP_URL || !env.JWT_SECRET || secret.length < 32))
  throw Error("Configure APP_URL and a strong JWT_SECRET");
const config = {
  openai: !!env.OPENAI_API_KEY,
  youtube: !!env.YOUTUBE_API_KEY,
  trends: !!env.SERPAPI_KEY,
  email: !!(env.SMTP_URL && env.MAIL_FROM && env.APP_URL),
};
const text = z.string().trim().min(1).max(200),
  password = z.string().min(10).max(128),
  email = z.string().trim().email().max(254).toLowerCase(),
  notes = z.string().max(4000).optional();
const base = z.object({
  niche: text,
  audience: text,
  platform: z.enum(["YouTube", "Instagram", "TikTok"]),
  format: z.enum(["Long-form", "Shorts", "Reels"]),
  goal: text,
  language: text,
});
const profile = base.extend({ name: text, channel: text, reach: text }),
  prefs = z.object({
    theme: z.enum(["Dark", "Light"]),
    notifications: z.enum(["On", "Off"]),
    model: z.enum(["gpt-4o-mini", "gpt-4.1-mini"]),
  });
const sample = {
  name: "Kapil",
  channel: "Unstoppable Coding World",
  niche: "Technology",
  audience: "Students and aspiring developers",
  platform: "YouTube",
  language: "English",
  format: "Long-form",
  reach: "0–1K",
  goal: "Growth",
};
const opts = { theme: "Dark", notifications: "On", model: "gpt-4o-mini" };
const cal = z.object({
  idea: z.string().uuid().optional(),
  title: text,
  date: z.string().date(),
  status: z.enum([
    "Idea",
    "Researching",
    "Scripting",
    "Recording",
    "Editing",
    "Scheduled",
    "Published",
  ]),
  reminder: z.union([z.string().datetime(), z.literal("")]).optional(),
  notes,
});
const digest = (s) => createHash("sha256").update(s).digest("hex");
async function hash(p, salt = randomBytes(16).toString("hex")) {
  return (
    salt +
    ":" +
    (
      await promisify(scrypt)(p, salt, 64, {
        N: 32768,
        maxmem: 64 * 1024 * 1024,
      })
    ).toString("hex")
  );
}
const app = express(),
  api = express.Router();
export default app;
if (prod) app.set("trust proxy", 1);
app.use(
  helmet({ contentSecurityPolicy: prod ? undefined : false }),
  cors({ origin: env.APP_URL || false, credentials: true }),
  express.json({ limit: "100kb" }),
  cookies(),
);
app.get("/health", (_, r) => r.json({ ok: true }));
app.use("/api", api);
api.use(
  (req, res, next) => {
    res.set("Cache-Control", "no-store");
    console.info(req.method, req.path);
    if (req.get("X-ViralForge") !== "studio")
      return res.status(403).json({ error: "Missing studio header" });
    next();
  },
  rateLimit({
    windowMs: 60000,
    limit: 120,
    message: { error: "Too many requests. Wait a minute." },
  }),
);
api.use(
  "/auth",
  rateLimit({
    windowMs: 60000,
    limit: 15,
    message: { error: "Too many attempts. Wait a minute." },
  }),
);
function session(res, u) {
  res.cookie(
    "vf",
    jwt.sign({ sub: u._id, v: u.version }, secret, { expiresIn: "7d" }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: prod,
      maxAge: 604800000,
      path: "/",
    },
  );
}
async function register(e, h, f, guest = false) {
  let u = await User.add({
      email: e,
      hash: h,
      guest,
      version: 0,
      generated: 0,
    }),
    owner = u._id;
  await Profile.add({ ...f, owner });
  await Prefs.add({ ...opts, owner });
  return u;
}
api.post("/auth/register", async (req, res) => {
  let b = req.body,
    u = await register(
      email.parse(b.email),
      await hash(password.parse(b.password)),
      profile.parse(b),
    );
  session(res, u);
  res.status(201).json({ id: u._id });
});
api.post("/auth/login", async (req, res) => {
  let u = await User.one({ email: email.parse(req.body.email), guest: false }),
    h = await hash(password.parse(req.body.password), u?.hash.split(":")[0]);
  if (!u || !timingSafeEqual(Buffer.from(h), Buffer.from(u.hash)))
    fail("Invalid email or password", 401);
  session(res, u);
  res.json({ id: u._id });
});
api.post("/auth/forgot", async (req, res) => {
  if (!config.email)
    fail(
      "Password email unavailable. Configure SMTP_URL, MAIL_FROM and APP_URL.",
      503,
    );
  let u = await User.one({ email: email.parse(req.body.email), guest: false });
  if (u) {
    let token = randomBytes(32).toString("hex");
    await User.edit(
      { _id: u._id },
      { digest: digest(token), expiry: Date.now() + 900000 },
    );
    await mail
      .createTransport(env.SMTP_URL)
      .sendMail({
        from: env.MAIL_FROM,
        to: u.email,
        subject: "Reset your ViralForge password",
        text:
          "This link expires in 15 minutes. " +
          env.APP_URL +
          "/?reset=" +
          token,
      });
  }
  res.json({ message: "If registered, check your email." });
});
api.post("/auth/reset", async (req, res) => {
  let d = digest(text.parse(req.body.token)),
    u = await User.one({ digest: d });
  if (
    !u ||
    u.expiry < Date.now() ||
    !(await User.edit(
      { _id: u._id, digest: d },
      {
        hash: await hash(password.parse(req.body.password)),
        version: u.version + 1,
        digest: "",
        expiry: 0,
      },
    ))
  )
    fail("Invalid or expired reset link");
  res.json({ message: "Password changed. Sign in again." });
});
async function demo() {
  let u = await register(
      randomBytes(20).toString("hex") + "@example.invalid",
      "guest",
      sample,
      true,
    ),
    owner = u._id;
  let topics = [
    "AI coding tools",
    "React",
    "a no-code app",
    "ChatGPT",
    "Python",
    "CSS",
    "a portfolio site",
    "automation",
    "web design",
    "Figma",
    "AI agents",
    "JavaScript",
  ];
  for (let i = 11; i >= 0; i--) {
    let f = {
      ...sample,
      topic: topics[i],
      tone: "Conversational",
      count: "5",
      format: i % 2 ? "Shorts" : "Long-form",
    };
    let row = await Idea.add({
      ...local(f, i),
      inputs: f,
      niche: f.niche,
      format: f.format,
      platform: f.platform,
      owner,
      createdAt: new Date(
        Date.now() - 86400000 * [0, 0, 1, 1, 1, 1, 2, 3, 3, 4, 4, 6][i],
      ).toISOString(),
    });
    if (i % 3 === 0)
      await Saved.add({ owner, idea: row._id, folder: "Inspiration" });
    if (i === 1 || i === 2 || i === 11)
      await Calendar.add({
        owner,
        idea: row._id,
        title: row.title,
        status: i === 11 ? "Published" : "Scheduled",
        date: new Date(Date.now() + (i === 11 ? -1 : i) * 86400000)
          .toISOString()
          .slice(0, 10),
      });
  }
  await User.edit({ _id: owner }, { generated: 12 });
  return { ...u, generated: 12 };
}
api.use(async (req, res, next) => {
  let u;
  try {
    let t = jwt.verify(req.cookies.vf, secret);
    u = await User.one({ _id: t.sub, version: t.v });
  } catch (e) {
    if (e.name !== "JsonWebTokenError" && e.name !== "TokenExpiredError")
      throw e;
  }
  if (!u && req.path === "/workspace" && !prod) {
    u = await demo();
    session(res, u);
  }
  if (!u) fail("Sign in to continue.", 401);
  req.u = u;
  req.scope = { owner: u._id };
  req.ctx = {
    profile: await Profile.one(req.scope),
    prefs: await Prefs.one(req.scope),
  };
  next();
});
api.get("/auth/me", (r, s) =>
  s.json({ id: r.u._id, email: r.u.email, ...r.ctx }),
);
api.post("/auth/logout", async (r, s) => {
  await User.edit({ _id: r.u._id }, { version: r.u.version + 1 });
  s.clearCookie("vf");
  s.json({ ok: true });
});
api.get("/profile", (r, s) => s.json(r.ctx));
api.put("/profile", async (r, s) => {
  let f = profile.parse(r.body.profile),
    p = prefs.parse(r.body.prefs);
  await Profile.edit(r.scope, f);
  await Prefs.edit(r.scope, p);
  s.json({ ok: true });
});
async function list(scope) {
  let [ideas, saved] = await Promise.all([
      Idea.list(scope, 5000),
      Saved.list(scope, 5000),
    ]),
    map = new Map(saved.map((x) => [x.idea, x]));
  return ideas.map((x) => {
    let y = map.get(x._id);
    return { ...x, saved: !!y, folder: y?.folder, tags: y?.tags };
  });
}
api.get("/workspace", async (r, s) => {
  let [ideas, calendar, chat, trends, competitors] = await Promise.all([
    list(r.scope),
    Calendar.list(r.scope),
    Chat.list(r.scope, 20),
    Trend.list(r.scope, 1),
    Competitor.list(r.scope, 4),
  ]);
  s.json({
    ...r.ctx,
    guest: r.u.guest,
    generated: r.u.generated,
    config,
    ideas,
    calendar,
    chat,
    trends,
    competitors,
  });
});
const costly = rateLimit({
  windowMs: 60000,
  limit: 10,
  keyGenerator: (r) => r.u._id,
  message: { error: "Please wait a minute before requesting more." },
});
api.post("/ideas/generate", costly, async (r, s) => {
  let f = base
    .extend({
      tone: text,
      count: z.enum(["5", "10", "20", "30"]),
      topic: z.string().trim().max(200),
    })
    .parse(r.body);
  let rows = await generate(r.ctx, f),
    ids = [];
  for (let x of rows) ids.push((await Idea.add({ ...r.scope, ...x }))._id);
  await User.increment({ _id: r.u._id }, ids.length);
  s.json({ ids });
});
const ref = (r) => ({ ...r.scope, _id: z.string().uuid().parse(r.params.id) });
async function requireRow(m, q) {
  let row = await m.one(q);
  if (!row) fail("Record not found", 404);
  return row;
}
api.get("/ideas", async (r, s) => s.json(await list(r.scope)));
api.get("/ideas/:id", async (r, s) => s.json(await requireRow(Idea, ref(r))));
api.delete("/ideas/:id", async (r, s) => {
  await Idea.remove(ref(r));
  await Saved.remove({ ...r.scope, idea: r.params.id });
  s.json({ ok: true });
});
api.post("/ideas/:id/save", async (r, s) => {
  await requireRow(Idea, ref(r));
  let q = { ...r.scope, idea: r.params.id };
  if (r.body.saved === false) await Saved.remove(q);
  else if (!(await Saved.one(q)))
    await Saved.edit(q, { folder: "", tags: "" }, true);
  s.json({ ok: true });
});
api.put("/ideas/:id", async (r, s) => {
  let { folder, tags, ...v } = z
    .object({
      folder: notes,
      tags: notes,
      notes,
      completed: z.boolean().optional(),
    })
    .parse(r.body);
  if (!(await Idea.edit(ref(r), v))) fail("Idea not found", 404);
  if (folder !== undefined || tags !== undefined)
    await Saved.edit(
      { ...r.scope, idea: r.params.id },
      { folder: folder || "", tags: tags || "" },
      true,
    );
  s.json({ ok: true });
});
api.post("/ideas/:id/plan", costly, async (r, s) => {
  let x = await requireRow(Idea, ref(r)),
    plan = await ai(
      r.ctx,
      "Write a complete spoken script with shot cues, thumbnail layout and SEO package for this duration.",
      x,
      {
        script: "string",
        thumbnail: "string",
        seoTitle: "string",
        description: "string",
        keywords: "string",
        hashtags: "string",
      },
    );
  await Idea.edit(ref(r), { plan });
  s.json(plan);
});
api.post("/titles", costly, async (r, s) =>
  s.json(await titles(r.ctx, text.parse(r.body.topic))),
);
api.post("/battle", costly, async (r, s) =>
  s.json(
    await ai(
      r.ctx,
      "Compare both options against this audience. Explain trade-offs and choose a winner.",
      z.array(text).length(2).parse(r.body.pair),
      {
        first: "string",
        second: "string",
        winner: "string",
        revision: "string",
      },
    ),
  ),
);
api.get("/trends", costly, async (r, s) =>
  s.json(
    await Trend.add({
      ...r.scope,
      ...(await trend(text.parse(r.query.q || r.ctx.profile.niche))),
    }),
  ),
);
api.get("/trends/:id", async (r, s) => s.json(await requireRow(Trend, ref(r))));
api.get("/competitors", async (r, s) => s.json(await Competitor.list(r.scope)));
api.post("/competitors/analyze", costly, async (r, s) =>
  s.json(
    await Competitor.add({
      ...r.scope,
      ...(await competitor(
        r.ctx,
        text.parse(r.body.channel),
        r.body.analyze === true,
      )),
    }),
  ),
);
api.get("/calendar", async (r, s) => s.json(await Calendar.list(r.scope)));
api.post("/calendar", async (r, s) => {
  let b = cal.parse(r.body);
  if (b.idea) await requireRow(Idea, { ...r.scope, _id: b.idea });
  s.json(await Calendar.add({ ...r.scope, ...b }));
});
api.put("/calendar/:id", async (r, s) => {
  await requireRow(Calendar, ref(r));
  s.json(
    await Calendar.edit(
      ref(r),
      cal.omit({ idea: true }).partial().parse(r.body),
    ),
  );
});
api.delete("/calendar/:id", async (r, s) => {
  await Calendar.remove(ref(r));
  s.json({ ok: true });
});
api.post("/assistant/chat", costly, async (r, s) => {
  let question = z.string().trim().min(1).max(3000).parse(r.body.question),
    reply = await ai(
      r.ctx,
      "Answer the creator’s question with concrete examples.",
      {
        question,
        history: (await Chat.list(r.scope, 4)).reverse(),
        ideas: (await Idea.list(r.scope, 20)).map((x) => x.title),
      },
      { answer: "string" },
    );
  s.json(await Chat.add({ ...r.scope, question, ...reply }));
});
api.use((r, s) => s.status(404).json({ error: "Unknown endpoint" }));
app.use((e, r, s, next) => {
  let invalid = e instanceof z.ZodError;
  s.status(
    e.public
      ? e.status
      : invalid
        ? 400
        : e.code === 11000
          ? 409
          : e.status === 400
            ? 400
            : 500,
  ).json({
    error: e.public
      ? e.message
      : invalid
        ? e.issues[0].path.join(".") + " " + e.issues[0].message
        : e.code === 11000
          ? "Already registered or saved"
          : "Request failed. Check your input and server configuration.",
  });
});
app.use(express.static("dist"));
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  app.listen(Number(env.PORT || 4000), prod ? "0.0.0.0" : "127.0.0.1");
