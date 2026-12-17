"use client";
import { useEffect, useState, useRef } from "react";
import {
  profile as p,
  jobs,
  skills,
  certs,
  wins,
  degree,
  projects,
} from "../data/profile";
import { Star, GitFork, Copy, Maximize2, Minimize2 } from "lucide-react";
const preview = process.env.NEXT_PUBLIC_STATIC === "1";
type Repo = {
  name: string;
  description: string;
  language: string;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
};
type Activity = { type: string; created_at: string; repo: { name: string } };
export function Github() {
  const [items, set] = useState<Repo[]>([]),
    [activity, update] = useState<Activity[]>([]),
    [status, show] = useState("Loading repositories…"),
    [q, search] = useState(""),
    [lang, filter] = useState(""),
    [sort, order] = useState("Recently updated"),
    [more, expand] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let alive = true;
    const get = async (url: string) => {
      const r = await fetch(url, { signal: AbortSignal.timeout(9500) });
      if (!r.ok) throw Error();
      return r.json();
    };
    const api = "https://api.github.com/users/Zeeshan2374/";
    async function load() {
      try {
        const data = preview
          ? {
              repos: await get(api + "repos?sort=updated&per_page=100"),
              events: await get(api + "events/public?per_page=6").catch(
                () => [],
              ),
            }
          : await get("/api/github");
        if (alive) {
          set(data.repos);
          update(data.events);
          show("");
        }
      } catch {
        if (alive)
          show(
            "GitHub is unavailable. Visit my public profile to browse repositories.",
          );
      }
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          load();
        }
      },
      { rootMargin: "260px" },
    );
    io.observe(ref.current!);
    return () => {
      alive = false;
      io.disconnect();
    };
  }, []);
  const list = items
    .filter(
      (r) =>
        (r.name + " " + (r.description || ""))
          .toLowerCase()
          .includes(q.toLowerCase()) &&
        (!lang || r.language === lang),
    )
    .sort((a, b) =>
      sort === "Stars"
        ? b.stargazers_count - a.stargazers_count
        : b.updated_at.localeCompare(a.updated_at),
    );
  return (
    <div ref={ref}>
      <a className="direct" href={p.github}>
        github.com/Zeeshan2374 ↗
      </a>
      {status ? (
        <p
          role="status"
          className={status.startsWith("Loading") ? "loading" : ""}
        >
          {status}
        </p>
      ) : (
        <>
          <div className="row wrap controls">
            <input
              aria-label="Search repositories"
              type="search"
              placeholder="Search repositories"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All languages</option>
              {Array.from(
                new Set(items.map((x) => x.language).filter(Boolean)),
              ).map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
            <select
              aria-label="Sort repositories"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              <option>Recently updated</option>
              <option>Stars</option>
            </select>
          </div>
          {!list.length && <p>No matching repositories.</p>}
          {list.slice(0, more ? 100 : 5).map((r) => (
            <div className="repo" key={r.name}>
              <a href={p.github + "/" + encodeURIComponent(r.name)}>
                {r.name} ↗
              </a>
              {r.name === "SOC-Alert-Investigation-Playbook" && (
                <small> Featured</small>
              )}
              <p>{r.description}</p>
              <span>
                {r.language} · <Star /> {r.stargazers_count} · <GitFork />{" "}
                {r.forks_count} · Updated {r.updated_at.slice(0, 10)}
              </span>
            </div>
          ))}
          {list.length > 5 && (
            <button className="btn" onClick={() => expand(!more)}>
              {more ? "Show fewer" : "Show all loaded repositories"}
            </button>
          )}
          {!!activity.length && (
            <details>
              <summary>Recent public activity</summary>
              {activity.map((a, i) => (
                <p key={i}>
                  {a.created_at.slice(0, 10)} · {a.type} · {a.repo.name}
                </p>
              ))}
            </details>
          )}
        </>
      )}
    </div>
  );
}
const commands: Record<string, string> = {
  whoami: [
    p.name,
    p.title,
    p.company,
    p.city,
    "Microsoft Sentinel | KQL | Incident investigation",
  ].join("\n"),
  about: p.about,
  experience: jobs.map((x) => x.slice(0, 3).join(" · ")).join("\n"),
  skills: skills.map((x) => x[1]).join("\n"),
  projects: projects.map((x) => x.title).join("\n"),
  certifications: certs.map((x) => x.code + " · " + x.status).join("\n"),
  education: degree.join(" · "),
  achievements: wins.join("\n"),
  github: p.github,
  linkedin: p.linkedin,
  contact: p.email,
  resume: p.pdf,
  soc: "Opening dashboard…",
  investigate: "Opening case simulator…",
  theme: "Terminal accent changed.",
  exit: "Minimized.",
  clear: "",
  help: "",
};
commands.help = Object.keys(commands).join("   ");
export function Console() {
  const [lines, show] = useState([
      "Type help for commands. Tab completes a command.",
    ]),
    [history, save] = useState<string[]>([]),
    [position, move] = useState(0),
    [input, set] = useState(""),
    [large, zoom] = useState(false),
    [hidden, hide] = useState(false),
    [green, theme] = useState(false),
    [copied, copy] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (end.current) end.current.scrollTop = end.current.scrollHeight;
  }, [lines]);
  function run() {
    const cmd = input.trim().toLowerCase();
    if (!cmd) return;
    const output = Object.hasOwn(commands, cmd)
      ? commands[cmd]
      : "Unknown command. Try help.";
    show(cmd === "clear" ? [] : [...lines.slice(-98), "$ " + cmd, output]);
    save([...history, cmd]);
    move(history.length + 1);
    set("");
    copy("");
    if (cmd === "theme") theme(!green);
    if (cmd === "exit") {
      hide(true);
      zoom(false);
    }
    if (cmd === "soc" || cmd === "investigate") {
      zoom(false);
      location.hash = cmd === "soc" ? "lab" : "investigate";
      window.dispatchEvent(new Event("hashchange"));
    }
  }
  return (
    <div
      className={
        "terminal panel " + (large ? "big " : "") + (green ? "green" : "")
      }
    >
      <div className="row wrap">
        <button
          onClick={() => {
            hide(!hidden);
            zoom(false);
          }}
        >
          {hidden ? "Restore" : "Minimize"}
        </button>
        <button
          aria-label="Expand or restore terminal"
          onClick={() => {
            hide(false);
            zoom(!large);
          }}
        >
          {large ? <Minimize2 /> : <Maximize2 />}
        </button>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(lines.join("\n"));
              copy("Copied");
            } catch {
              copy("Select output manually");
            }
          }}
        >
          <Copy /> {copied || "Copy output"}
        </button>
      </div>
      {!hidden && (
        <>
          <div ref={end} className="output" aria-live="polite">
            {lines.map((line, i) => (
              <div key={i}>
                {[p.github, p.linkedin, p.pdf, p.email].includes(line) ? (
                  <a href={line === p.email ? "mailto:" + line : line}>
                    {line} ↗
                  </a>
                ) : (
                  line
                )}
              </div>
            ))}
          </div>
          <form
            className="row wrap"
            onSubmit={(e) => {
              e.preventDefault();
              run();
            }}
          >
            <label htmlFor="cmd">zeeshan@soc-portfolio:~$</label>
            <input
              id="cmd"
              maxLength={100}
              autoComplete="off"
              autoCapitalize="off"
              value={input}
              onChange={(e) => set(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") zoom(false);
                if (e.key === "Tab" && !e.shiftKey && input) {
                  const match = Object.keys(commands).find((k) =>
                    k.startsWith(input),
                  );
                  if (match && match !== input) {
                    e.preventDefault();
                    set(match);
                  }
                }
                if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                  e.preventDefault();
                  const n = Math.min(
                    history.length,
                    Math.max(0, position + (e.key === "ArrowUp" ? -1 : 1)),
                  );
                  move(n);
                  set(history[n] || "");
                }
              }}
            />
            <button>Run ↵</button>
          </form>
        </>
      )}
    </div>
  );
}
export function Contact() {
  const [status, set] = useState(""),
    [busy, wait] = useState(false),
    [url, link] = useState("");
  return (
    <form
      className="contact"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget,
          data = Object.fromEntries(new FormData(form)) as Record<
            string,
            string
          >;
        if (data.website) return;
        const mail =
          "mailto:" +
          p.email +
          "?subject=" +
          encodeURIComponent(data.subject) +
          "&body=" +
          encodeURIComponent(
            [data.name, data.email, data.company, data.message].join("\n"),
          );
        link("");
        wait(true);
        set("");
        try {
          if (preview) throw Error();
          const r = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          if (r.status === 429) {
            set("Too many requests. Try again in a minute.");
            return;
          }
          if (r.status === 400) {
            set("Check the form fields and try again.");
            return;
          }
          if (!r.ok || !(await r.json()).sent) throw Error();
          set("Message accepted for delivery.");
          form.reset();
        } catch {
          set("No message sent. Open your email app to review and send.");
          link(mail);
        } finally {
          wait(false);
        }
      }}
    >
      {["name", "email", "company", "subject", "message"].map((name, i) => (
        <label key={name}>
          {
            [
              "Full name",
              "Email address",
              "Company (optional)",
              "Subject",
              "Message",
            ][i]
          }
          {i === 4 ? (
            <textarea
              rows={4}
              name={name}
              required
              minLength={10}
              maxLength={2500}
            />
          ) : (
            <input
              type={i === 1 ? "email" : "text"}
              name={name}
              required={i !== 2}
              minLength={i === 1 ? 3 : 2}
              maxLength={i === 1 ? 254 : 120}
            />
          )}
        </label>
      ))}
      <input hidden name="website" tabIndex={-1} autoComplete="off" />
      <button className="btn primary" disabled={busy}>
        {busy ? "Sending…" : preview ? "Prepare email" : "Send message"} ↗
      </button>
      <p role="status">{status}</p>
      {url && (
        <a className="direct" href={url}>
          Open email app ↗
        </a>
      )}
    </form>
  );
}
