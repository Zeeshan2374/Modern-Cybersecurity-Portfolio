"use client";
import {
  useState,
  useEffect,
  useRef,
  useCallback,
  Component,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import {
  ArrowUpRight,
  Download,
  Mail,
  MapPin,
  Menu,
  X,
  ArrowUp,
  ChevronDown,
  ArrowRight,
  Terminal,
  Pause,
  Play,
  Scan,
  RotateCcw,
  BriefcaseBusiness,
  Mouse,
  ChevronLeft,
  ChevronRight,
  AudioLines,
  Globe2,
  ShieldCheck,
  Trophy,
  GraduationCap,
  FileText,
} from "lucide-react";
import {
  profile as p,
  projects,
  jobs,
  certs,
  degree,
  wins,
  nav,
} from "../data/profile";
import { Analyst, ViewPicker, Explore } from "../components/Explore";
import { Skills, Projects } from "../components/Work";
import { Github, Console, Contact } from "../components/Tools";
const Scene = dynamic(() => import("../three/Scene"), { ssr: false });
const Lab = dynamic(() => import("../components/Lab"));
const links = Object.entries(nav);
class Boundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}
function Social() {
  return (
    <div className="social row">
      <a
        href={p.linkedin}
        aria-label="LinkedIn"
        target="_blank"
        rel="noreferrer"
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 3a2 2 0 1 0 0 4 2 2 0 1 0 0-4M2 9h4v13H2zM9 9h4v2c2-4 9-4 9 3v8h-4v-7c0-4-5-4-5 0v7H9z" />
        </svg>
      </a>
      <a href={p.github} aria-label="GitHub" target="_blank" rel="noreferrer">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 1A11 11 0 0 0 8.5 22.4c.6.1.8-.2.8-.5v-2c-3.1.7-3.8-1.4-3.8-1.4-.5-1.3-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 1.7 2.6 1.2 3.2.9.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.2-5.1-5.5 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.5.1-3 0 0 .9-.3 3.1 1.1a10.6 10.6 0 0 1 5.6 0C17 5 18 5.3 18 5.3c.6 1.5.2 2.7.1 3 .7.8 1.1 1.8 1.1 3 0 4.3-2.6 5.2-5.1 5.5.4.3.8 1 .8 2.1V22c0 .3.2.6.8.5A11 11 0 0 0 12 1" />
        </svg>
      </a>
      <a href={"mailto:" + p.email} aria-label="Email">
        <Mail />
      </a>
    </div>
  );
}
function DownloadLink() {
  return (
    <a className="btn" download href={p.pdf}>
      <Download /> Download Resume
    </a>
  );
}
function SceneView({ motion }: { motion: boolean }) {
  const [angle, turn] = useState(0),
    [full, enlarge] = useState(false),
    [ready, loaded] = useState(false),
    [gpu, setGpu] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    setGpu(!!gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") enlarge(false);
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  useEffect(() => {
    const el = wrap.current!;
    function lost() {
      setGpu(false);
    }
    function close() {
      enlarge(false);
    }
    el.addEventListener("webglcontextlost", lost, true);
    window.addEventListener("hashchange", close);
    return () => {
      el.removeEventListener("webglcontextlost", lost, true);
      window.removeEventListener("hashchange", close);
    };
  }, []);
  const show = useCallback(() => loaded(true), []);
  const active = motion && gpu;
  return (
    <div ref={wrap} className={"visual " + (full ? "expanded" : "")}>
      <div
        className="art"
        style={{
          backgroundImage: ready && active ? "none" : "url(/station.webp)",
        }}
      >
        {active && (
          <Boundary>
            <Scene angle={angle} onReady={show} />
          </Boundary>
        )}
      </div>
      <div className="sceneBar row">
        {active && ready && (
          <>
            <button
              aria-label="Rotate left"
              onClick={() => turn(Math.max(-4, angle - 2))}
            >
              <ChevronLeft />
            </button>
            <button aria-label="Reset camera" onClick={() => turn(0)}>
              <RotateCcw />
            </button>
            <button
              aria-label="Rotate right"
              onClick={() => turn(Math.min(4, angle + 2))}
            >
              <ChevronRight />
            </button>
          </>
        )}
        <button
          aria-label={full ? "Back to portfolio" : "Expand scene"}
          onClick={() => enlarge(!full)}
        >
          {full ? <X /> : <Scan />}
        </button>
      </div>
    </div>
  );
}
function Clock() {
  const [time, set] = useState("");
  useEffect(() => {
    function tick() {
      set(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata" }));
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span>{time} IST</span>;
}
function Boot({ stop }: { stop: () => void }) {
  const [i, set] = useState(0);
  useEffect(() => {
    const id = setInterval(() => set((v) => v + 1), 390);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (i >= 5) stop();
  }, [i, stop]);
  return (
    <div className="boot panel">
      <img alt="ZA" src="/za.svg" width="42" />
      <small>
        {
          [
            "Initializing security environment…",
            "Loading analyst profile…",
            "Connecting visualization modules…",
            "Loading investigation workspace…",
            "Portfolio ready.",
          ][i]
        }
      </small>
      <progress value={i + 1} max={5} />
      <button onClick={stop}>Skip intro</button>
    </div>
  );
}
export default function Page() {
  const [recruit, setRecruit] = useState(false),
    [animate, setMotion] = useState(false),
    [menu, toggle] = useState(false),
    [active, select] = useState("home"),
    [role, setRole] = useState(0),
    [intro, boot] = useState(false),
    [scene, setScene] = useState(false),
    [portrait, upload] = useState(p.photo),
    [pdf, preview] = useState(false);
  const motion = animate && !recruit;
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setRecruit(localStorage.recruit === "true");
      setMotion(!media.matches && localStorage.motion !== "false");
    };
    sync();
    media.addEventListener("change", sync);
    if (
      !sessionStorage.visited &&
      location.search.includes("intro=1") &&
      !media.matches &&
      localStorage.recruit !== "true"
    )
      boot(true);
    sessionStorage.visited = "1";
    function scroll() {
      select(
        Array.from(document.querySelectorAll("main > section"))
          .filter((e) => e.getBoundingClientRect().top < innerHeight * 0.36)
          .at(-1)?.id || "home",
      );
      document.documentElement.style.setProperty(
        "--progress",
        (scrollY / (document.documentElement.scrollHeight - innerHeight)) *
          100 +
          "%",
      );
    }
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
    }
    scroll();
    window.addEventListener("scroll", scroll);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", close);
      media.removeEventListener("change", sync);
    };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("moving", motion);
    if (!motion) return;
    const id = setInterval(
      () => setRole((i) => (i + 1) % p.roles.length),
      4800,
    );
    const io = new IntersectionObserver((entries) =>
      entries.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)),
    );
    document.querySelectorAll("section, .job").forEach((e) => io.observe(e));
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [motion]);
  useEffect(() => {
    if (portrait.startsWith("blob:"))
      return () => URL.revokeObjectURL(portrait);
  }, [portrait]);
  const sections = recruit
    ? [
        "experience",
        "skills",
        "certifications",
        "projects",
        "education",
        "achievements",
        "about",
        "resume",
        "contact",
      ]
    : links.slice(1).map(([id]) => id);
  const blocks: Record<string, ReactNode> = {
    about: (
      <div className="split">
        <div>
          <p>{p.about}</p>
          <p>{p.interests}</p>
          <p className="row">
            <Globe2 /> Open to relocation
          </p>
          <p>{p.regions}</p>
        </div>
        <aside className="panel identity">
          <img
            src={portrait || "/za.svg"}
            alt={portrait ? "Analyst portrait" : "ZA"}
            width="90"
          />
          <h3>{p.name}</h3>
          {p.title} · {p.company}
          <p>{p.city} / Sentinel · KQL · Incident response</p>
          <small>SC-200 &nbsp; / &nbsp; CEH v13</small>
          <details className="uploadPhoto">
            <summary>Preview another photo</summary>
            <label className="photo">
              Preview photo locally
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f && /^image\/(jpeg|png|webp)$/.test(f.type))
                    upload(URL.createObjectURL(f));
                }}
              />
            </label>
            <button onClick={() => upload(p.photo)}>Restore portrait</button>
          </details>
        </aside>
      </div>
    ),
    experience: (
      <div className="timeline">
        {jobs.map(([company, title, date, city, a, b, stack], i) => (
          <details className="job" key={company} open={i === 0 || recruit}>
            <summary>
              <small>{date}</small>
              <div>
                <h3>{title}</h3>
                {company} · {city}
              </div>
              <ChevronDown />
            </summary>
            <div>
              <p>
                {a} {b}
              </p>
              <small>{stack}</small>
            </div>
          </details>
        ))}
      </div>
    ),
    skills: <Skills simple={recruit} reduced={!motion} />,
    projects: <Projects simple={recruit} />,
    lab: <Lab motion={motion} />,
    certifications: (
      <div className="cards">
        {certs.map((c, index) => (
          <details
            id={"credential-" + index}
            key={c.code}
            className="panel cert"
          >
            <summary>
              <div className="row justify-between">
                <ShieldCheck />
                <small>{c.status}</small>
              </div>
              <h3>{c.code}</h3>
              {c.name}
              <p>
                {c.issuer} <ChevronDown />
              </p>
            </summary>
            {c.skills}
            <p>
              {c.issued} {c.expires}
            </p>
            {c.url && <a href={c.url}>Verify credential</a>}
            {c.pdf && <iframe src={c.pdf} title={c.name} />}
          </details>
        ))}
      </div>
    ),
    education: (
      <div className="row academic">
        <GraduationCap />
        <div>
          <small>{degree[3]}</small>
          <h3>
            {degree[0]} · {degree[1]}
          </h3>
          {degree[2]}
        </div>
        <strong>{degree[4]}</strong>
      </div>
    ),
    achievements: (
      <div className="split">
        <div>
          <Trophy className="award" />
          <h3>{wins[0]}</h3>
          <p>{wins[1]}</p>
        </div>
        <ul>
          {wins.slice(2).map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </div>
    ),
    github: <Github />,
    terminal: <Console />,
    resume: (
      <>
        <p>{p.about}</p>
        <p>
          {p.email} · {p.city}
        </p>
        <div className="row wrap">
          <DownloadLink />
          <a href={p.pdf} className="btn" target="_blank" rel="noreferrer">
            Open PDF <ArrowUpRight />
          </a>
          <button className="btn" onClick={() => preview(!pdf)}>
            <FileText />
            {pdf ? "Hide" : "Preview"} PDF
          </button>
          <button
            className="btn"
            onClick={() => {
              const f =
                document.querySelector<HTMLIFrameElement>("#resume iframe");
              if (f) {
                try {
                  f.contentWindow?.print();
                } catch {
                  window.open(p.pdf, "_blank", "noopener");
                }
              } else {
                const w = window.open(p.pdf, "_blank");
                if (w) {
                  w.opener = null;
                  w.addEventListener("load", () => w.print());
                } else preview(true);
              }
            }}
          >
            Print resume
          </button>
        </div>
        {pdf && <iframe title="Portfolio resume" src={p.pdf} />}
        <details>
          <summary>Accessible text version</summary>
          {[
            ...jobs.flat(),
            ...certs.map((c) => c.name + " · " + c.status),
            ...degree,
            ...p.roles,
            ...projects.map((x) => x.title + " — " + x.summary),
          ].map((s, i) => (
            <p key={i}>{s}</p>
          ))}
        </details>
      </>
    ),
    contact: (
      <div className="split">
        <div>
          <p>
            I’m open to cybersecurity opportunities, SOC roles, technical
            collaborations and international relocation.
          </p>
          <a className="direct" href={"mailto:" + p.email}>
            {p.email} ↗
          </a>
          {p.phone && <a href={"tel:" + p.phone}>{p.phone}</a>}
          <Social />
        </div>
        <Contact />
      </div>
    ),
  };
  return (
    <div className={recruit ? "recruit" : ""}>
      <a className="skip" href="#home">
        Skip to content
      </a>
      <header>
        <div className="container row">
          <a href="#home" className="brand row">
            <img src="/za.svg" width="49" height="32" alt="ZA" />
            <b>{p.name}</b>
          </a>
          <nav className="row">
            {[
              "home",
              "about",
              "experience",
              "projects",
              ...(recruit ? [] : ["lab"]),
              "contact",
            ].map((id) => (
              <a
                key={id}
                className={active === id ? "current" : ""}
                href={"#" + id}
              >
                {nav[id as keyof typeof nav]}
              </a>
            ))}
          </nav>
          <div className="row settings">
            <Explore recruit={recruit} scene={() => setScene(true)} />
            <button
              className="mode row"
              aria-pressed={recruit}
              onClick={() => {
                document.documentElement.classList.toggle("recruit", !recruit);
                localStorage.recruit = String(!recruit);
                setRecruit(!recruit);
                toggle(false);
                window.scrollTo(0, 0);
              }}
            >
              <BriefcaseBusiness />
              {recruit ? "Immersive View" : "Recruiter View"}
            </button>
            {!recruit && (
              <button
                className="icon"
                aria-label={motion ? "Pause animations" : "Enable animations"}
                title={motion ? "Pause animations" : "Enable animations"}
                onClick={() => {
                  localStorage.motion = String(!animate);
                  setMotion(!animate);
                }}
              >
                {motion ? <Pause /> : <Play />}
              </button>
            )}
            <button
              className="menu icon"
              aria-label="All sections"
              aria-expanded={menu}
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
          {menu && (
            <div className="dropdown panel" onClick={() => toggle(false)}>
              {["home", ...sections].map((k) => (
                <a href={"#" + k} key={k}>
                  {nav[k as keyof typeof nav]}
                </a>
              ))}
              {motion && (
                <button
                  onClick={() => {
                    boot(true);
                  }}
                >
                  Play intro
                </button>
              )}
            </div>
          )}
        </div>
      </header>
      <main>
        <section id="home">
          <div className="container hero">
            <div className="copy">
              <div className="eyebrow">
                <i /> Hello, I’m
              </div>
              <h1>
                {p.name}
                <em>.</em>
              </h1>
              <div className="title">{p.title}</div>
              <div className="role">
                <span>&gt;_</span>{" "}
                <span key={role}>{p.roles[motion ? role : 0]}</span>
                <i />
              </div>
              <h2>Turning security alerts into actionable intelligence.</h2>
              <p>{p.summary}</p>
              <div className="meta row wrap">
                <span className="row">
                  <MapPin />
                  {p.city}
                </span>
                <span className="available row">
                  <i />
                  {p.availability}
                </span>
              </div>
              <div className="actions row wrap">
                <a
                  className="btn primary"
                  href={recruit ? "#experience" : "#projects"}
                >
                  Explore My Work <ArrowRight />
                </a>
                <DownloadLink />
              </div>
              <div className="row socials">
                <Social />
                {!recruit ? (
                  <a className="labLink row" href="#lab">
                    <Terminal />
                    Enter SOC Lab <ArrowUpRight />
                  </a>
                ) : (
                  <a href={"mailto:" + p.email}>{p.email}</a>
                )}
              </div>
            </div>
            <div className={"heroMedia " + (scene ? "sceneOn" : "")}>
              {scene && !recruit ? (
                <SceneView motion={motion} />
              ) : (
                <Analyst src={portrait} motion={motion} />
              )}
              {!recruit && <ViewPicker scene={scene} set={setScene} />}
            </div>
          </div>
          {!recruit && (
            <div className="bar container row">
              <span className="row">
                <i /> System online
              </span>
              <a className="row" href="#about">
                <Mouse /> Scroll to explore <ChevronDown />
              </a>
              <span className="row">
                <AudioLines /> Bengaluru &nbsp; / &nbsp; <Clock />
              </span>
            </div>
          )}
        </section>
        {sections.map((key, i) => (
          <section key={key} id={key}>
            <div className="container">
              <div className="eyebrow">
                <i /> {String(i + 1).padStart(2, "0")} &nbsp; / &nbsp;{" "}
                {nav[key as keyof typeof nav]}
              </div>
              <h2>
                {
                  (
                    {
                      about: "Analyst profile",
                      experience: "Professional experience",
                      skills: "Technical arsenal",
                      projects: "Featured projects",
                      lab: "SOC command center",
                      certifications: "Certifications",
                      education: "Education",
                      achievements: "Achievements",
                      github: "Public repositories",
                      terminal: "Interactive terminal",
                      resume: "Resume",
                      contact: "Let’s Secure the Future Together.",
                    } as Record<string, string>
                  )[key]
                }
              </h2>
              {blocks[key]}
            </div>
          </section>
        ))}
      </main>
      <footer className="container row wrap">
        <a href="#home" className="row">
          <img src="/za.svg" width="40" alt="ZA" /> {p.name}
        </a>
        {motion && (
          <button
            onClick={() => {
              boot(true);
              window.scrollTo(0, 0);
            }}
          >
            Play intro
          </button>
        )}
        <a href="#home">Back to top ↑</a>
      </footer>
      {intro && motion && <Boot stop={() => boot(false)} />}{" "}
      {active !== "home" && (
        <a className="back" aria-label="Back to command center" href="#home">
          <ArrowUp />
        </a>
      )}
    </div>
  );
}
