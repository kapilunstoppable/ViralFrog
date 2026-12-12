import "dotenv/config";
import mongoose from "mongoose";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
const { Schema } = mongoose,
  mixed = Schema.Types.Mixed,
  required = { type: String, required: true };
const models = {
  User: {
    email: { ...required, unique: true },
    hash: required,
    version: Number,
    generated: Number,
    digest: String,
    expiry: Number,
    guest: Boolean,
  },
  CreatorProfile: {
    name: required,
    channel: required,
    niche: required,
    audience: required,
    platform: String,
    language: String,
    format: String,
    reach: String,
    goal: String,
  },
  UserPreferences: { model: String, theme: String, notifications: String },
  GeneratedIdea: {
    title: required,
    concept: required,
    hook: String,
    audience: String,
    click: String,
    watch: String,
    structure: String,
    thumbnail: String,
    keywords: String,
    hashtags: String,
    difficulty: String,
    duration: String,
    curiosity: Number,
    relevance: Number,
    competition: Number,
    appeal: { type: Number, min: 0, max: 100 },
    inputs: mixed,
    source: String,
    platform: String,
    niche: String,
    format: String,
    notes: String,
    completed: Boolean,
    plan: mixed,
  },
  SavedIdea: {
    idea: { ...required, ref: "GeneratedIdea" },
    folder: String,
    tags: String,
  },
  TrendingTopic: {
    topic: required,
    videos: [mixed],
    interest: mixed,
    updated: String,
    youtubeStatus: String,
    trendsStatus: String,
    keywords: [String],
  },
  Competitor: {
    name: required,
    channel: required,
    subscribers: String,
    views: String,
    recent: [mixed],
    popular: [mixed],
    themes: [String],
    audienceDNA: mixed,
    analysis: mixed,
    updated: String,
  },
  ContentCalendar: {
    idea: { type: String, ref: "GeneratedIdea" },
    date: required,
    status: required,
    title: required,
    notes: String,
    reminder: String,
  },
  AIConversation: { question: required, answer: required },
};
const mongo = process.env.MONGODB_URI,
  file = process.env.DB_FILE || ".local.json";
if (!mongo && process.env.NODE_ENV === "production")
  throw Error("MONGODB_URI required");
if (mongo) await mongoose.connect(mongo, { serverSelectionTimeoutMS: 8000 });
const local =
  !mongo && fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : {};
function flush() {
  if (file !== ":memory:") {
    fs.writeFileSync(file + ".tmp", JSON.stringify(local), { mode: 0o600 });
    fs.renameSync(file + ".tmp", file);
  }
}
export const db = {};
for (const [name, shape] of Object.entries(models)) {
  const s = new Schema(
    {
      _id: String,
      ...(name !== "User" && { owner: { ...required, ref: "User" } }),
      ...shape,
    },
    { timestamps: true, versionKey: false },
  );
  if (name !== "User") s.index({ owner: 1, createdAt: -1 });
  if (["CreatorProfile", "UserPreferences"].includes(name))
    s.index({ owner: 1 }, { unique: true });
  if (name === "SavedIdea") s.index({ owner: 1, idea: 1 }, { unique: true });
  if (name === "ContentCalendar") s.index({ owner: 1, date: 1 });
  let m = mongoose.model(name, s),
    rows = (local[name] ??= []),
    match = (x, q) => Object.keys(q).every((k) => x[k] === q[k]);
  db[name] = {
    async add(v) {
      let doc = new m({ ...v, _id: randomUUID() });
      if (mongo) return (await doc.save()).toObject();
      let e = doc.validateSync();
      if (e) throw e;
      if (name === "User" && rows.some((x) => x.email === v.email))
        throw Object.assign(Error(), { code: 11000 });
      let row = {
        ...doc.toObject(),
        createdAt: v.createdAt || new Date().toISOString(),
      };
      rows.unshift(row);
      flush();
      return row;
    },
    async list(q, limit = 500) {
      return mongo
        ? m.find(q).sort({ createdAt: -1 }).limit(limit).lean()
        : rows.filter((x) => match(x, q)).slice(0, limit);
    },
    async one(q) {
      return mongo ? m.findOne(q).lean() : rows.find((x) => match(x, q));
    },
    async edit(q, v, upsert = false) {
      if (mongo)
        return m
          .findOneAndUpdate(
            q,
            { $set: v, ...(upsert && { $setOnInsert: { _id: randomUUID() } }) },
            { upsert, new: true, runValidators: true },
          )
          .lean();
      let row = rows.find((x) => match(x, q));
      if (!row) return upsert ? this.add({ ...q, ...v }) : null;
      Object.assign(row, v);
      flush();
      return row;
    },
    async increment(q, n) {
      if (mongo) return m.updateOne(q, { $inc: { generated: n } });
      let row = rows.find((x) => match(x, q));
      row.generated += n;
      flush();
    },
    async remove(q) {
      if (mongo) return m.deleteMany(q);
      for (let i = rows.length - 1; i >= 0; i--)
        if (match(rows[i], q)) rows.splice(i, 1);
      flush();
    },
  };
}
