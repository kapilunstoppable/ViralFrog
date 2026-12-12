import React, {
  useState as state,
  useEffect as effect,
  lazy,
  Suspense,
} from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Flame,
  LayoutDashboard,
  Sparkles,
  Bookmark,
  ChartNoAxesCombined,
  CalendarDays,
  Settings,
  Menu,
  Bell,
  Search,
  Compass,
  ScanSearch,
  MessageSquareText,
  Swords,
  Dna,
  LetterText,
  X,
  ChevronRight,
  ArrowRight,
  Lightbulb,
  Check,
  Copy,
  Trash2,
  RefreshCw,
  Download,
  Plus,
  ChevronLeft,
  Send,
  LogOut,
  PanelLeft,
  ArrowUpRight,
  Clock3,
  Clapperboard,
  WandSparkles,
  Play,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
const Activity = lazy(() => import("./Activity"));
const api = axios.create({
  baseURL: "/api",
  headers: { "X-ViralForge": "studio" },
});
const pages = [
  "Dashboard",
  "Idea Generator",
  "Saved Ideas",
  "Content Calendar",
  "Trend Radar",
  "Niche Explorer",
  "Competitor Research",
  "Audience DNA",
  "Titles & Hooks",
  "Idea Battle",
  "AI Strategist",
  "Settings",
];
const icons = [
  LayoutDashboard,
  Sparkles,
  Bookmark,
  CalendarDays,
  ChartNoAxesCombined,
  Compass,
  ScanSearch,
  Dna,
  LetterText,
  Swords,
  MessageSquareText,
  Settings,
];
const niches = [
  "Technology",
  "Education",
  "Finance",
  "Gaming",
  "Fitness",
  "Travel",
  "Lifestyle",
  "Entertainment",
  "Coding",
  "College Life",
  "Productivity",
  "AI and Automation",
];
const subs = [
  "Smartphones, creator gear",
  "Study systems, exam prep",
  "Budgeting, saving",
  "Speedruns, game reviews",
  "Mobility, home workouts",
  "Local food, budget trips",
  "Morning routines, minimalism",
  "Movie breakdowns, comedy",
  "React, Python",
  "Hostel life, placements",
  "Time blocking, focus",
  "AI agents, no-code workflows",
];
const platforms = ["YouTube", "Instagram", "TikTok"],
  formats = ["Long-form", "Shorts", "Reels"],
  statuses = [
    "Idea",
    "Researching",
    "Scripting",
    "Recording",
    "Editing",
    "Scheduled",
    "Published",
  ];
const defaults = {
  name: "Kapil",
  channel: "Unstoppable Coding World",
  niche: "Technology",
  audience: "Students and aspiring developers",
  platform: "YouTube",
  language: "English",
  format: "Long-form",
  reach: "0–1K",
  goal: "Growth",
  tone: "Conversational",
  count: "20",
  topic: "",
};
const profileFields = {
  name: "Creator name",
  channel: "Channel name",
  niche: "Content niche",
  audience: "Target audience",
  platform: platforms,
  language: "Language",
  format: formats,
  reach: ["0–1K", "1K–10K", "10K–100K", "100K+"],
  goal: ["Growth", "Education", "Entertainment", "Storytelling", "Tutorials"],
};
function Fields({ fields, value, set }) {
  return (
    <div className="fields">
      {Object.entries(fields).map(([k, v]: any) => {
        let props = {
          value: value[k] ?? "",
          onChange: (e) => set({ ...value, [k]: e.target.value }),
        };
        return (
          <label key={k}>
            {typeof v === "string" ? v : k[0].toUpperCase() + k.slice(1)}
            {Array.isArray(v) ? (
              <select {...props}>
                {v.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            ) : k === "notes" ? (
              <textarea {...props} />
            ) : (
              <input
                {...props}
                type={
                  k === "date"
                    ? "date"
                    : k === "reminder"
                      ? "datetime-local"
                      : k === "password"
                        ? "password"
                        : k === "email"
                          ? "email"
                          : "text"
                }
              />
            )}
          </label>
        );
      })}
    </div>
  );
}
const dateKey = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const shift = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fmt = (d) =>
  new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
function Waves() {
  return (
    <svg className="waves" viewBox="0 0 900 240" preserveAspectRatio="none">
      <defs>
        <linearGradient id="glow">
          <stop stopColor="#5839e5" stopOpacity="0" />
          <stop offset=".45" stopColor="#8c43ff" />
          <stop offset=".72" stopColor="#d89cff" />
          <stop offset="1" stopColor="#496fff" />
        </linearGradient>
      </defs>
      {Array.from({ length: 74 }, (_, i) => (
        <path
          key={i}
          d={`M0 190 Q240 ${-80 + i * 3} 440 ${106 + i * 1.7} T720 ${74 + i * 1.9} T990 ${70 + i}`}
          stroke="url(#glow)"
          opacity={0.32 + (i % 6) * 0.07}
          strokeWidth=".85"
          fill="none"
        />
      ))}
      {Array.from({ length: 66 }, (_, i) => (
        <circle
          key={i}
          cx={340 + ((i * 137) % 560)}
          cy={(i * i * 17) % 240}
          r={i % 6 === 0 ? 1.4 : 0.6}
          fill="white"
          opacity=".6"
        />
      ))}
    </svg>
  );
}
function Logo() {
  return (
    <strong className="logo">
      <i>
        <Flame fill="white" size={24} />
      </i>
      ViralForge <b>AI</b>
    </strong>
  );
}
function download(rows) {
  let keys = Object.keys(Object.assign({}, ...rows)),
    quote = (s: any) =>
      '"' +
      String(s ?? "")
        .replace(/^[\s]*[=+@-]/, "'$&")
        .replaceAll('"', '""') +
      '"';
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        "\ufeff" +
          [
            keys,
            ...rows.map((r) =>
              keys.map((k) =>
                typeof r[k] === "object" ? JSON.stringify(r[k]) : r[k],
              ),
            ),
          ]
            .map((r) => r.map(quote).join(","))
            .join("\r\n"),
      ],
      { type: "text/csv" },
    ),
  );
  a.download = "ViralForge.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function App() {
  const [data, D] = state<any>(),
    [p, P] = state(0),
    [form, F] = state<any>(defaults),
    [auth, A] = state(
      location.search.includes("reset=") ? "Reset password" : "",
    ),
    [creds, C] = state<any>({}),
    [drawer, M] = state(false),
    [toast, T] = state(""),
    [busy, B] = state(false),
    [modal, O] = state<any>(),
    [out, R] = state<any>(),
    [q, Q] = state(""),
    [filter, H] = state<any>({}),
    [cursor, U] = state(new Date()),
    [week, W] = state(false),
    [prefs, S] = state<any>({}),
    [pair, L] = state<string[]>([]),
    [clock, tick] = state(Date.now());
  const requestId = React.useRef(0);
  async function run(fn) {
    B(true);
    try {
      await fn();
    } catch (e: any) {
      T(e.response?.data?.error || e.message);
    } finally {
      B(false);
    }
  }
  function load(init = false) {
    return api.get("/workspace").then(({ data: d }) => {
      D(d);
      if (init) {
        F({ ...defaults, ...d.profile });
        S(d.prefs);
      }
    });
  }
  effect(() => {
    run(() =>
      load(true).catch((e) => {
        if (e.response?.status !== 401) throw e;
        D({
          ideas: [],
          profile: defaults,
          prefs: {},
          calendar: [],
          guest: true,
          config: {},
          chat: [],
          generated: 0,
          trends: [],
          competitors: [],
          locked: true,
        });
        A(auth || "Sign in");
      }),
    );
    let id = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);
  effect(() => {
    let id = setTimeout(() => T(""), 4500);
    return () => clearTimeout(id);
  }, [toast]);
  function go(n) {
    requestId.current++;
    P(n);
    M(false);
    R(null);
    Q("");
    H({});
    O(null);
    L([]);
    window.scrollTo(0, 0);
  }
  const note = toast && (
    <div role="alert" className="toast" onClick={() => T("")}>
      {toast}
    </div>
  );
  if (!data)
    return (
      <main>
        <Logo />
        {note}
        <div className="skeleton" />
        {!busy && (
          <button onClick={() => location.reload()}>Retry connection</button>
        )}
      </main>
    );
  let {
    ideas,
    profile,
    prefs: settings,
    calendar,
    guest,
    config,
    chat,
    generated,
  } = data;
  const saved = ideas.filter((x) => x.saved),
    due = calendar.filter(
      (x) =>
        x.reminder &&
        Date.parse(x.reminder) <= clock &&
        x.status !== "Published",
    );
  const activity = Array.from({ length: 7 }, (_, i) => {
    let day = shift(new Date(), i - 6);
    return {
      day: day.toLocaleDateString("en-US", { weekday: "short" }),
      Ideas: ideas.filter(
        (x) => dateKey(new Date(x.createdAt)) === dateKey(day),
      ).length,
    };
  });
  const count = activity.reduce((n, x) => n + x.Ideas, 0);
  const change = (url, body = {}, method = "post", message = "Saved") =>
    run(async () => {
      await api.request({ url, data: body, method });
      await load();
      O(null);
      T(message);
    });

  function ask(url, body = {}, method = "post") {
    let id = ++requestId.current;
    R(null);
    run(async () => {
      let { data } = await api.request({ url, data: body, method });
      if (id === requestId.current) R(data);
      await load();
    });
  }
  function generate(f = form) {
    go(1);
    ask("/ideas/generate", f);
  }
  function schedule(x: any = {}, date = dateKey()) {
    O({
      kind: "Schedule",
      title: x.title || "",
      idea: x._id,
      date,
      status: "Idea",
      notes: x.notes || "",
    });
  }
  function star(x) {
    change(
      "/ideas/" + x._id + "/save",
      { saved: !x.saved },
      "post",
      x.saved ? "Removed from saved ideas" : "Idea saved",
    );
  }
  const copy = async (s) => {
    try {
      await navigator.clipboard.writeText(s);
      T("Copied");
    } catch {
      T("Select the text to copy it manually");
    }
  };
  function cards(rows) {
    return rows.length ? (
      <div>
        {rows.map((x, i) => (
          <div className="idea" key={x._id}>
            <button className={"tile t" + (i % 4)} onClick={() => O(x)}>
              {React.createElement(
                [WandSparkles, Clapperboard, Play, Lightbulb][i % 4],
                { size: 23 },
              )}
            </button>
            <button className="desc" onClick={() => O(x)}>
              <strong>{x.title}</strong>
              <small>
                {x.platform || x.inputs.platform}　·　
                {x.format || x.inputs.format}　·　
                {x.completed ? "Completed" : x.niche || x.inputs.niche}
              </small>
            </button>
            <button
              className="score"
              title="Estimated audience appeal out of 100"
              onClick={() => O(x)}
            >
              {x.appeal}/100
            </button>
            <button aria-label="Bookmark" onClick={() => star(x)}>
              <Bookmark fill={x.saved ? "currentColor" : "none"} />
            </button>
          </div>
        ))}
      </div>
    ) : (
      <p>No ideas here yet. Generate a batch or adjust your filters.</p>
    );
  }
  function result(x) {
    return typeof x === "object" && x !== null ? (
      <div className="results">
        {Object.entries(x)
          .filter(([k]) => !["_id", "owner", "__v", "inputs"].includes(k))
          .map(([k, v]: any) => (
            <div key={k}>
              {!/^\d+$/.test(k) && (
                <small>{k.replace(/([A-Z])/g, " $1")}</small>
              )}
              {result(v)}
            </div>
          ))}
      </div>
    ) : String(x).startsWith("https://") ? (
      <a href={String(x)} target="_blank" rel="noreferrer">
        Open source ↗
      </a>
    ) : (
      String(x ?? "Unavailable")
    );
  }
  const aiWarning = !config.openai && (
    <p>OpenAI is offline. Add OPENAI_API_KEY on the server to enable AI.</p>
  );
  const search = (placeholder, action, label = "Search") => (
    <form
      className="row"
      onSubmit={(e) => {
        e.preventDefault();
        action();
      }}
    >
      <input
        placeholder={placeholder}
        required
        value={q}
        onChange={(e) => Q(e.target.value)}
      />
      <button className="primary" disabled={busy}>
        <Search />
        {label}
      </button>
    </form>
  );
  let rows = ideas.filter(
    (x) =>
      (p !== 2 || x.saved) &&
      [x.title, x.tags, x.notes, x.concept]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      ["platform", "folder", "niche"].every(
        (k) => !filter[k] || filter[k] === x[k],
      ),
  );
  if (filter.order === "Oldest") rows.reverse();
  const first = week
      ? cursor
      : new Date(cursor.getFullYear(), cursor.getMonth(), 1),
    start = shift(first, -first.getDay());
  const authSubmit = () =>
    run(async () => {
      let url = {
        "Sign in": "login",
        "Create account": "register",
        "Forgot password": "forgot",
        "Reset password": "reset",
      }[auth];
      let r = await api.post("/auth/" + url, {
        ...creds,
        token: new URLSearchParams(location.search).get("reset"),
      });
      if (url === "forgot" || url === "reset") {
        T(r.data.message);
        history.replaceState(null, "", location.pathname);
        A("Sign in");
      } else {
        await load(true);
        A("");
        go(0);
      }
      C({});
    });
  return (
    <div className={settings.theme === "Light" ? "light app" : "app"}>
      {note}
      {drawer && <div className="shade" onClick={() => M(false)} />}
      <aside hidden={data.locked} className={drawer ? "open" : ""}>
        <Logo />
        {pages.map((name, i) => (
          <React.Fragment key={name}>
            {[0, 4, 8].includes(i) && (
              <h6>
                {i === 0 ? "Workspace" : i === 4 ? "Research" : "AI tools"}
              </h6>
            )}
            <button className={p === i ? "active" : ""} onClick={() => go(i)}>
              {React.createElement(icons[i])}
              {name}
              {i === 2 && <em>{saved.length}</em>}
            </button>
          </React.Fragment>
        ))}
        <button
          className="account"
          onClick={() => (guest ? A("Sign in") : go(11))}
        >
          <i>{profile.name.slice(0, 1)}</i>
          <span>
            {profile.name}
            <small>{guest ? "Sample workspace" : profile.channel}</small>
          </span>
          <ChevronRight />
        </button>
      </aside>
      <section hidden={data.locked}>
        <header>
          <button className="mobile" onClick={() => M(true)}>
            <Menu />
          </button>
          <strong>{pages[p] || "All ideas"}</strong>
          <div className="spacer" />
          <button title="Search all ideas" onClick={() => go(12)}>
            <Search />
          </button>
          <button
            className="relative"
            aria-label="Reminders"
            onClick={() => O({ kind: "Reminders" })}
          >
            <Bell />
            {settings.notifications !== "Off" && due.length > 0 && (
              <em>{due.length}</em>
            )}
          </button>
          <button
            className="avatar"
            onClick={() => (guest ? A("Sign in") : go(11))}
          >
            {profile.name[0]}
          </button>
        </header>
        <main>
          {busy && <div className="skeleton" />}
          <motion.div
            key={p}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {p === 0 && (
              <>
                <div className="row wrap welcome">
                  <div>
                    <h1>
                      Welcome back, {profile.name.split(" ")[0]} <span>👋</span>
                    </h1>
                    <p>
                      {guest
                        ? "Sample workspace · Sign in for a separate personal library."
                        : "Here’s what’s happening in your creator workspace."}
                    </p>
                  </div>
                  <div className="spacer" />
                  <button className="outline" onClick={() => go(3)}>
                    <CalendarDays />
                    {fmt(new Date())}
                  </button>
                </div>
                <div className="hero">
                  <Waves />
                  <div>
                    <div className="eyebrow">
                      <Sparkles /> AI IDEA GENERATOR
                    </div>
                    <h2>What will you create today?</h2>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        go(1);
                      }}
                    >
                      <Lightbulb />
                      <input
                        value={form.topic}
                        onChange={(e) => F({ ...form, topic: e.target.value })}
                        placeholder="Enter a topic, niche, or keyword…"
                      />
                      <button className="primary">
                        <Sparkles />
                        Generate New Ideas
                      </button>
                    </form>
                  </div>
                </div>
                <div className="metrics">
                  {[
                    ["Ideas generated", generated, Lightbulb, 12],
                    ["Saved ideas", saved.length, Bookmark, 2],
                    [
                      "Scheduled",
                      calendar.filter((x) => x.status === "Scheduled").length,
                      CalendarDays,
                      3,
                    ],
                    [
                      "Published",
                      calendar.filter((x) => x.status === "Published").length,
                      Check,
                      3,
                    ],
                  ].map(([name, n, I, page]: any, i) => (
                    <button key={name} onClick={() => go(page)}>
                      <i className={"t" + i}>
                        <I />
                      </i>
                      <div>
                        <small>{name}</small>
                        <b>{n}</b>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="split">
                  <article>
                    <div className="row">
                      <h3>Recent ideas</h3>
                      <div className="spacer" />
                      <button className="link" onClick={() => go(12)}>
                        View all <ArrowRight />
                      </button>
                    </div>
                    {cards(ideas.slice(0, 4))}
                    <small>
                      Appeal scores are estimates, never performance
                      predictions.
                    </small>
                  </article>
                  <article>
                    <h3>Idea activity</h3>
                    <div className="row my-4">
                      <b className="text-3xl">{count}</b>
                      <small>ideas in the last 7 days</small>
                    </div>
                    <Suspense fallback={<p>Loading chart…</p>}>
                      <Activity data={activity} />
                    </Suspense>
                  </article>
                </div>
                <div className="split">
                  <article>
                    <h3>Recommended for {profile.channel}</h3>
                    {(
                      subs[niches.indexOf(profile.niche)] ||
                      profile.niche + ", " + profile.goal
                    )
                      .split(", ")
                      .map((x) => (
                        <button
                          key={x}
                          onClick={() => {
                            F({ ...form, topic: x });
                            go(1);
                          }}
                        >
                          {x}
                          <ArrowUpRight />
                        </button>
                      ))}
                    <p>Top niches in your workspace</p>
                    {[...new Set<string>(ideas.map((x) => x.niche))]
                      .map((x) => [
                        x,
                        ideas.filter((y) => y.niche === x).length,
                      ])
                      .sort((a: any, b: any) => b[1] - a[1])
                      .slice(0, 4)
                      .map(([k, n]) => (
                        <small key={k}>
                          {k} · {n}
                        </small>
                      ))}
                  </article>
                  <article>
                    <h3>Trend Radar</h3>
                    <p>
                      {data.trends[0]?.videos
                        ?.slice(0, 2)
                        .map((v) => v.title)
                        .join(" • ") || "No live trend results yet."}
                    </p>
                    {data.trends[0] && (
                      <small>Last checked {fmt(data.trends[0].updated)}</small>
                    )}
                    {data.competitors[0] && (
                      <p>
                        {data.competitors[0].name} · Most viewed in recent
                        uploads as of {fmt(data.competitors[0].updated)}
                        <br />
                        {data.competitors[0].popular[0]?.title} ·{" "}
                        {data.competitors[0].popular[0]?.views || "Unknown"}{" "}
                        views
                      </p>
                    )}
                    <button className="outline" onClick={() => go(4)}>
                      Explore trends <ArrowRight />
                    </button>
                    <button onClick={() => go(7)}>
                      Check channel performance <ArrowRight />
                    </button>
                  </article>
                </div>
              </>
            )}
            {p > 0 && <h1>{pages[p] || "All ideas"}</h1>}
            {p === 1 && (
              <article>
                <Fields
                  fields={{
                    topic: "Video topic or keyword",
                    niche: "Content niche",
                    audience: "Target audience",
                    platform: platforms,
                    format: formats,
                    language: "Language",
                    tone: "Content tone",
                    count: ["5", "10", "20", "30"],
                    goal: profileFields.goal,
                  }}
                  value={form}
                  set={F}
                />
                <p>
                  {config.openai
                    ? "AI-generated estimates. Actual performance will vary."
                    : "Local brainstorming templates · English only · illustrative scores. Connect OpenAI for personalized AI writing."}
                </p>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => generate()}
                >
                  <Sparkles />
                  Generate {form.count} ideas
                </button>
              </article>
            )}
            {p === 1 && out?.ids && (
              <article>
                <h3>{out.ids.length} new ideas</h3>
                {cards(ideas.filter((x) => out.ids.includes(x._id)))}
              </article>
            )}
            {(p === 2 || p === 12) && (
              <article>
                <input
                  placeholder="Search ideas, notes or tags"
                  value={q}
                  onChange={(e) => Q(e.target.value)}
                />
                <Fields
                  fields={{
                    platform: ["", ...platforms],
                    niche: ["", ...new Set(ideas.map((x) => x.niche))],
                    folder: [
                      "",
                      ...new Set(saved.map((x) => x.folder).filter(Boolean)),
                    ],
                    order: ["Newest", "Oldest"],
                  }}
                  value={filter}
                  set={H}
                />
                <button disabled={!rows.length} onClick={() => download(rows)}>
                  <Download />
                  Export CSV
                </button>
                {cards(rows)}
              </article>
            )}
            {p === 3 && (
              <article>
                <div className="row wrap">
                  <button
                    onClick={() =>
                      U(
                        week
                          ? shift(cursor, -7)
                          : new Date(
                              cursor.getFullYear(),
                              cursor.getMonth() - 1,
                              1,
                            ),
                      )
                    }
                  >
                    <ChevronLeft />
                  </button>
                  <h3>
                    {cursor.toLocaleDateString("en-US", {
                      month: "long",
                      year: "numeric",
                    })}
                  </h3>
                  <button
                    onClick={() =>
                      U(
                        week
                          ? shift(cursor, 7)
                          : new Date(
                              cursor.getFullYear(),
                              cursor.getMonth() + 1,
                              1,
                            ),
                      )
                    }
                  >
                    <ChevronRight />
                  </button>
                  <button className="outline" onClick={() => W(!week)}>
                    {week ? "Month" : "Week"} view
                  </button>
                  <button className="primary" onClick={() => schedule()}>
                    <Plus />
                    Add video
                  </button>
                </div>
                <p>
                  {calendar.filter((x) => x.status === "Published").length} of{" "}
                  {calendar.length} published · Drag a video to reschedule or
                  select a date.
                </p>
                <div className="grid grid-cols-7">
                  {"Sun Mon Tue Wed Thu Fri Sat".split(" ").map((d) => (
                    <small key={d}>{d}</small>
                  ))}
                  {Array.from({ length: week ? 7 : 42 }, (_, i) => {
                    let d = shift(start, i),
                      date = dateKey(d);
                    return (
                      <div
                        className={"day " + (date === dateKey() ? "today" : "")}
                        key={date}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          let id = e.dataTransfer.getData("text");
                          if (calendar.some((x) => x._id === id))
                            change("/calendar/" + id, { date }, "put");
                        }}
                      >
                        <button onClick={() => schedule({}, date)}>
                          {d.getMonth() !== cursor.getMonth()
                            ? d.getMonth() + 1 + "/"
                            : ""}
                          {d.getDate()}
                        </button>
                        {calendar
                          .filter((x) => x.date === date)
                          .map((x) => (
                            <button
                              key={x._id}
                              draggable
                              onDragStart={(e) =>
                                e.dataTransfer.setData("text", x._id)
                              }
                              onClick={() =>
                                O({
                                  ...x,
                                  kind: "Schedule",
                                  reminder: x.reminder
                                    ? new Date(
                                        Date.parse(x.reminder) -
                                          new Date(
                                            x.reminder,
                                          ).getTimezoneOffset() *
                                            60000,
                                      )
                                        .toISOString()
                                        .slice(0, 16)
                                    : "",
                                })
                              }
                            >
                              {x.title} · {x.status}
                            </button>
                          ))}
                      </div>
                    );
                  })}
                </div>
              </article>
            )}
            {p === 4 && (
              <article>
                <p>
                  Recent public videos ranked by views within your query. Short
                  videos may include standard uploads. Google interest is
                  relative to the last month.
                </p>
                {!config.youtube && !config.trends && (
                  <p>
                    Live trends unavailable. Configure YOUTUBE_API_KEY or
                    SERPAPI_KEY on the server.
                  </p>
                )}
                <div className="row wrap">
                  {[
                    "Technology",
                    "Education",
                    "Gaming",
                    "Lifestyle",
                    "Travel",
                    "Current events",
                    "Shorts",
                    profile.niche,
                  ].map((x, i) => (
                    <button key={i} className="outline" onClick={() => Q(x)}>
                      {x}
                    </button>
                  ))}
                </div>
                {search("Search a topic", () =>
                  ask("/trends?q=" + encodeURIComponent(q), {}, "get"),
                )}
                {out && (
                  <button
                    onClick={() => {
                      F({ ...form, topic: out.topic });
                      go(1);
                    }}
                  >
                    Use topic in generator <ArrowRight />
                  </button>
                )}
              </article>
            )}
            {p === 5 && (
              <div className="split">
                {niches.map((x, i) => (
                  <article key={x}>
                    <h3>{x}</h3>
                    <p>{subs[i]} · Suggested keywords</p>
                    <p>
                      Try a{" "}
                      {
                        [
                          "beginner walkthrough",
                          "budget comparison",
                          "seven-day experiment",
                        ][i % 3]
                      }{" "}
                      for people interested in{" "}
                      {subs[i].split(",")[0].toLowerCase()}.{" "}
                      {i % 2
                        ? "Shorts with a before and after"
                        : "Long-form tutorial with a live demo"}
                      .
                    </p>
                    <small>
                      Competition estimate ·{" "}
                      {i % 3
                        ? "High for broad topics"
                        : "Moderate for specialist angles"}{" "}
                      · editorial guidance
                    </small>
                    <button
                      onClick={() =>
                        generate({ ...form, niche: x, topic: subs[i] })
                      }
                    >
                      <Sparkles />
                      Generate ideas
                    </button>
                  </article>
                ))}
              </div>
            )}
            {(p === 6 || p === 7) && (
              <article>
                <p>
                  {p === 7
                    ? "Explore interests suggested by recurring topics in your most viewed recent uploads."
                    : "Compare recent uploads with popular videos and examine title patterns."}{" "}
                  Public data only. Private audience analytics are unavailable.
                </p>
                {!config.youtube && (
                  <p>
                    Live research unavailable. Set YOUTUBE_API_KEY on the
                    server.
                  </p>
                )}
                {search(
                  "YouTube channel URL, @handle or channel ID",
                  () =>
                    ask("/competitors/analyze", {
                      channel: q,
                      analyze: !!filter.ai,
                    }),
                  "Analyze",
                )}
                <label className="row">
                  <input
                    type="checkbox"
                    checked={!!filter.ai}
                    onChange={(e) => H({ ai: e.target.checked })}
                  />
                  Include AI analysis
                </label>
                {!out &&
                  data.competitors.map((x) => (
                    <button key={x._id} onClick={() => R(x)}>
                      {x.name} · {fmt(x.createdAt)}
                    </button>
                  ))}
              </article>
            )}
            {p === 8 && (
              <article>
                {aiWarning}
                {search(
                  "What is your video about?",
                  () => ask("/titles", { topic: q }),
                  "Generate 70 options",
                )}
                <p>Select two titles to compare their AI estimates.</p>
                {pair.length === 2 && (
                  <button
                    className="primary"
                    onClick={() => {
                      go(9);
                      L(pair);
                    }}
                  >
                    Compare titles
                  </button>
                )}
                {out?.titles?.map((x) => (
                  <button
                    key={x.title}
                    className={
                      "idea " + (pair.includes(x.title) ? "active" : "")
                    }
                    onClick={() =>
                      L(
                        pair.includes(x.title)
                          ? pair.filter((t) => t !== x.title)
                          : [...pair.slice(-1), x.title],
                      )
                    }
                  >
                    <div>
                      {x.title}
                      <small>
                        {x.type} · Clarity {x.clarity} · Curiosity {x.curiosity}{" "}
                        · Relevance {x.relevance} · Specificity {x.specificity}{" "}
                        · Appeal {x.appeal}
                      </small>
                    </div>
                  </button>
                ))}
              </article>
            )}
            {p === 9 && (
              <article>
                {aiWarning}
                <datalist id="titles">
                  {ideas.map((x) => (
                    <option key={x._id}>{x.title}</option>
                  ))}
                </datalist>
                {[0, 1].map((i) => (
                  <input
                    className="my-2"
                    key={i}
                    list="titles"
                    placeholder={"Idea " + (i + 1)}
                    value={pair[i] || ""}
                    onChange={(e) => {
                      let a = [...pair];
                      a[i] = e.target.value;
                      L(a);
                    }}
                  />
                ))}
                <button
                  className="primary"
                  onClick={() => ask("/battle", { pair })}
                >
                  <Swords />
                  Compare ideas
                </button>
              </article>
            )}
            {p === 10 && (
              <article>
                {aiWarning}
                {chat
                  .slice()
                  .reverse()
                  .map((x) => (
                    <div key={x._id}>
                      <h3>{x.question}</h3>
                      <p className="whitespace-pre-wrap">{x.answer}</p>
                    </div>
                  ))}
                {search(
                  "What should I upload this week?",
                  () => {
                    ask("/assistant/chat", { question: q });
                    Q("");
                  },
                  "Ask",
                )}
              </article>
            )}
            {[4, 6, 7, 9].includes(p) && out && (
              <article>{result(out)}</article>
            )}
            {p === 11 && (
              <article>
                <h3>Creator profile</h3>
                <Fields
                  fields={profileFields}
                  value={prefs.profile || profile}
                  set={(profile) => S({ ...prefs, profile })}
                />
                <Fields
                  fields={{
                    theme: ["Dark", "Light"],
                    model: ["gpt-4o-mini", "gpt-4.1-mini"],
                    notifications: ["On", "Off"],
                  }}
                  value={prefs}
                  set={S}
                />
                <button
                  className="primary"
                  onClick={() =>
                    run(async () => {
                      await api.put("/profile", {
                        profile: prefs.profile || profile,
                        prefs,
                      });
                      await load(true);
                      T("Profile updated");
                    })
                  }
                >
                  Save changes
                </button>
                <h3 className="mt-6">API connections</h3>
                <p>
                  Configure provider keys in the server environment and restart.
                  Reminders appear in the app while it is open.
                </p>
                {Object.entries(config).map(([k, v]) => (
                  <p key={k}>
                    {k} · {v ? "Configured" : "Disconnected"}
                  </p>
                ))}
                <button
                  className="outline"
                  onClick={() =>
                    guest
                      ? A("Sign in")
                      : run(async () => {
                          await api.post("/auth/logout");
                          location.reload();
                        })
                  }
                >
                  <LogOut />
                  {guest ? "Sign in" : "Log out"}
                </button>
                {!guest && (
                  <button onClick={() => A("Forgot password")}>
                    Reset password
                  </button>
                )}
              </article>
            )}
          </motion.div>
        </main>
      </section>
      {(auth || modal) && (
        <div
          className="shade center"
          onMouseDown={(e) => {
            if (!data.locked && e.target === e.currentTarget) {
              O(null);
              A("");
            }
          }}
        >
          <article className="modal">
            <button
              hidden={data.locked}
              className="float-right"
              onClick={() => {
                O(null);
                A("");
              }}
            >
              <X />
            </button>
            {auth ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  authSubmit();
                }}
              >
                <Logo />
                <h2>{auth}</h2>
                <p>Discover Ideas. Create Content. Grow Faster.</p>
                <Fields
                  fields={{
                    ...(auth !== "Reset password" && { email: "Email" }),
                    ...(auth !== "Forgot password" && {
                      password: "Password (10+ characters)",
                    }),
                    ...(auth === "Create account" && profileFields),
                  }}
                  value={creds}
                  set={C}
                />
                <button className="primary" disabled={busy}>
                  {auth}
                </button>
                {["Sign in", "Create account", "Forgot password"]
                  .filter((x) => x !== auth)
                  .map((x) => (
                    <button
                      key={x}
                      type="button"
                      onClick={() => {
                        C(
                          x === "Create account"
                            ? { ...defaults, name: "", channel: "" }
                            : {},
                        );
                        A(x);
                      }}
                    >
                      {x}
                    </button>
                  ))}
              </form>
            ) : modal.kind === "Reminders" ? (
              <>
                <h2>Reminders</h2>
                {settings.notifications === "Off"
                  ? "Notifications off"
                  : due.length
                    ? due.map((x) => (
                        <p key={x._id}>
                          {x.title} · {new Date(x.reminder).toLocaleString()}
                        </p>
                      ))
                    : "You’re all caught up."}
                <button onClick={() => go(3)}>Open calendar</button>
              </>
            ) : modal.kind === "Schedule" ? (
              <>
                <h2>Schedule video</h2>
                <Fields
                  fields={{
                    title: "Video title",
                    date: "Publish date",
                    status: statuses,
                    reminder: "Reminder (local time)",
                    notes: "Notes",
                  }}
                  value={modal}
                  set={O}
                />
                <button
                  className="primary"
                  onClick={() =>
                    change(
                      "/calendar" + (modal._id ? "/" + modal._id : ""),
                      {
                        ...modal,
                        reminder: modal.reminder
                          ? new Date(modal.reminder).toISOString()
                          : "",
                      },
                      modal._id ? "put" : "post",
                    )
                  }
                >
                  Save video
                </button>
                {modal._id && (
                  <button
                    onClick={() =>
                      change("/calendar/" + modal._id, {}, "delete", "Removed")
                    }
                  >
                    Remove
                  </button>
                )}
              </>
            ) : (
              <>
                <h2>{modal.title}</h2>
                <p>
                  {modal.source} · Viral Scorecard estimates out of 100. Higher
                  competition means more competing content. No guarantee of
                  views.
                </p>
                <div className="row wrap">
                  {["curiosity", "relevance", "competition", "appeal"].map(
                    (k) => (
                      <span className="score" key={k}>
                        {k} {modal[k]}
                      </span>
                    ),
                  )}
                </div>
                <div className="row wrap my-4">
                  <button onClick={() => copy(modal.title)}>
                    <Copy />
                    Copy
                  </button>
                  <button onClick={() => star(modal)}>
                    <Bookmark />
                    {modal.saved ? "Unsave" : "Save"}
                  </button>
                  <button onClick={() => schedule(modal)}>
                    <CalendarDays />
                    Schedule
                  </button>
                  <button onClick={() => download([modal])}>
                    <Download />
                    CSV
                  </button>
                  <button
                    onClick={() => generate({ ...modal.inputs, count: "5" })}
                  >
                    <RefreshCw />5 variations
                  </button>
                  <button
                    onClick={() =>
                      confirm("Delete this idea?") &&
                      change("/ideas/" + modal._id, {}, "delete", "Deleted")
                    }
                  >
                    <Trash2 />
                    Delete
                  </button>
                </div>
                {result(
                  Object.fromEntries(
                    [
                      "concept",
                      "hook",
                      "audience",
                      "click",
                      "watch",
                      "structure",
                      "thumbnail",
                      "keywords",
                      "hashtags",
                      "difficulty",
                      "duration",
                    ].map((k) => [k, modal[k]]),
                  ),
                )}
                <Fields
                  fields={{
                    notes: "Personal notes",
                    folder: "Saved folder",
                    tags: "Tags",
                  }}
                  value={modal}
                  set={O}
                />
                <label className="row">
                  <input
                    type="checkbox"
                    checked={!!modal.completed}
                    onChange={(e) =>
                      O({ ...modal, completed: e.target.checked })
                    }
                  />
                  Completed
                </label>
                <button
                  className="outline"
                  onClick={() => change("/ideas/" + modal._id, modal, "put")}
                >
                  Save changes
                </button>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      let r = await api.post("/ideas/" + modal._id + "/plan");
                      O({ ...modal, plan: r.data });
                      await load();
                    })
                  }
                >
                  One-click content plan
                </button>
                {modal.plan && result(modal.plan)}
              </>
            )}
          </article>
        </div>
      )}
    </div>
  );
}
class Boundary extends React.Component<any, any> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <button onClick={() => location.reload()}>
        Something went wrong. Reload workspace
      </button>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById("root")!).render(
  <Boundary>
    <App />
  </Boundary>,
);
