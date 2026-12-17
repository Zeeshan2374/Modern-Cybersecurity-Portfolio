"use client";
import { useEffect, useRef, useState } from "react";
import {
  Search,
  ArrowUpRight,
  X,
  ShieldCheck,
  Fingerprint,
  UserRound,
  Box,
  CornerDownLeft,
  ChevronRight,
} from "lucide-react";
import { profile, nav, certs, projects, jobs, skills } from "../data/profile";

export function Analyst({ src, motion }: { src: string; motion: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  return (
    <div
      className="analyst"
      ref={frame}
      onPointerMove={(e) => {
        if (!motion || e.pointerType !== "mouse") return;
        const b = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--rx",
          (e.clientX - b.x - b.width / 2) * 0.026 + "px",
        );
        e.currentTarget.style.setProperty(
          "--ry",
          (e.clientY - b.y - b.height / 2) * 0.026 + "px",
        );
      }}
      onPointerLeave={() => {
        frame.current?.style.removeProperty("--rx");
        frame.current?.style.removeProperty("--ry");
      }}
    >
      <div className="disc">
        <div className="reticle" aria-hidden="true">
          <div />
          <i />
          <i />
          <i />
        </div>
        <div className="photoFrame">
          <img
            src={src || "/za.svg"}
            alt={profile.name}
            width={1254}
            height={1254}
            fetchPriority="high"
          />
        </div>
        {certs.slice(0, 2).map((c, i) => {
          const Icon = i ? Fingerprint : ShieldCheck;
          return (
            <a
              href={"#credential-" + i}
              key={c.code}
              className={"seal seal" + i}
              onClick={() => {
                const d = document.getElementById(
                  "credential-" + i,
                ) as HTMLDetailsElement | null;
                if (d) d.open = true;
              }}
            >
              <Icon />
              <span>
                <strong>{c.code}</strong>
                <span>{c.issuer}</span>
              </span>
              <ArrowUpRight />
            </a>
          );
        })}
      </div>
    </div>
  );
}
export function ViewPicker({
  scene,
  set,
}: {
  scene: boolean;
  set: (v: boolean) => void;
}) {
  return (
    <div className="picker" role="group" aria-label="Hero view">
      <button aria-pressed={!scene} onClick={() => set(false)}>
        <UserRound /> Profile
      </button>
      <button aria-pressed={scene} onClick={() => set(true)}>
        <Box /> 3D SOC
      </button>
    </div>
  );
}
export function Explore({
  recruit,
  scene,
}: {
  recruit: boolean;
  scene: () => void;
}) {
  const modal = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  const [q, search] = useState(""),
    [pos, move] = useState(0);
  const open = () => {
    search("");
    move(0);
    modal.current?.showModal();
    input.current?.focus();
  };
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (modal.current?.open) modal.current.close();
        else open();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const items = [
    ...(recruit
      ? []
      : [
          ["Open 3D workstation", "#home", "Interactive", "scene globe"],
          [
            "Investigate an incident",
            "#investigate",
            "SOC Lab",
            "simulator phishing",
          ],
          [
            "Detection engineering",
            "#detections",
            "SOC Lab",
            "KQL SPL queries",
          ],
        ]),
    ["Download resume", profile.pdf, "PDF", "CV"],
    ...projects.map((p, i) => [
      p.title,
      "/projects/" + i,
      "Case study",
      p.stack + " " + p.summary,
    ]),
    ...Object.entries(nav)
      .filter(([id]) => !recruit || !["lab", "terminal", "github"].includes(id))
      .map(([id, s]) => [
        s,
        "#" + id,
        "Section",
        id === "experience"
          ? jobs.flat().join(" ")
          : id === "skills"
            ? skills.flat().join(" ")
            : id === "certifications"
              ? certs.map((c) => c.code + " " + c.name).join(" ")
              : "",
      ]),
  ].filter((row) =>
    q
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((w) => row.join(" ").toLowerCase().includes(w)),
  );
  function choose(i: number) {
    modal.current?.close();
    if (items[i][0] === "Open 3D workstation") scene();
    if (location.hash === items[i][1])
      window.dispatchEvent(new Event("hashchange"));
  }
  return (
    <>
      <button
        className="icon find"
        aria-label="Search portfolio"
        title="Search portfolio (Ctrl K)"
        onClick={open}
      >
        <Search />
      </button>
      <dialog
        ref={modal}
        aria-label="Search portfolio"
        className="palette"
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        <div>
          <div className="row finder">
            <Search />
            <input
              ref={input}
              placeholder="Find projects, skills, labs…"
              aria-label="Search portfolio content"
              autoComplete="off"
              value={q}
              onChange={(e) => {
                search(e.target.value);
                move(0);
              }}
              onKeyDown={(e) => {
                if (!items.length) return;
                if (e.key === "Enter") {
                  e.preventDefault();
                  document.getElementById("jump-" + pos)?.click();
                }
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  const next =
                    (pos + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
                    items.length;
                  move(next);
                  document
                    .getElementById("jump-" + next)
                    ?.scrollIntoView({ block: "nearest" });
                }
              }}
            />
            <button
              aria-label="Close search"
              onClick={() => modal.current?.close()}
            >
              <X />
            </button>
          </div>
          <div className="hits">
            {items.map(([title, url, label], i) => (
              <a
                key={title}
                href={url}
                download={url === profile.pdf}
                id={"jump-" + i}
                className={pos === i ? "picked" : ""}
                onClick={() => choose(i)}
                onFocus={() => move(i)}
              >
                <ChevronRight />
                <span>{title}</span>
                <small>{label}</small>
              </a>
            ))}
            {!items.length && <p>No matches. Try “Sentinel” or “Cloud”.</p>}
          </div>
          <div className="row hint">
            <span>↑ ↓ Select</span>
            <span>
              <CornerDownLeft /> Open
            </span>
            <span>Esc Close</span>
          </div>
        </div>
      </dialog>
    </>
  );
}
