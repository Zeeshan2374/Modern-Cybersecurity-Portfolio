"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Cloud,
  Network,
  BookOpen,
} from "lucide-react";
import { skills, projects } from "../data/profile";
import { books } from "../data/lab";
export function Skills({
  simple,
  reduced,
}: {
  simple: boolean;
  reduced: boolean;
}) {
  const [term, search] = useState(""),
    [group, filter] = useState(""),
    [list, view] = useState(false),
    [selected, pick] = useState("Microsoft Sentinel");
  const data = skills
    .flatMap(([name, items, usage, project]) =>
      items.split(",").map((item) => ({ name, item, usage, project })),
    )
    .filter(
      (x) =>
        (!group || x.name === group) &&
        x.item.toLowerCase().includes(term.toLowerCase()),
    );
  const focus = data.find((x) => x.item === selected) ?? data[0];
  return (
    <>
      {!simple && (
        <div className="row wrap controls">
          <input
            type="search"
            aria-label="Search skills"
            placeholder="Search skills"
            value={term}
            onChange={(e) => search(e.target.value)}
          />
          <select
            aria-label="Filter skills"
            value={group}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All categories</option>
            {skills.map(([name]) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          {!reduced && (
            <button className="btn" onClick={() => view(!list)}>
              {list ? "Network view" : "List view"}
            </button>
          )}
        </div>
      )}
      {!focus ? (
        <p>No matching skills.</p>
      ) : simple || list || reduced ? (
        <div>
          {skills.map(([name]) => {
            const items = simple
              ? skills.find((x) => x[0] === name)![1].split(",")
              : data.filter((x) => x.name === name).map((x) => x.item);
            return items.length ? (
              <div key={name} className="skillLine">
                <strong>{name}</strong>
                <div>
                  {items.map((s) => (
                    <button key={s} onClick={() => pick(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : null;
          })}
        </div>
      ) : (
        <div className="split">
          <div className="orbit">
            <img src="/za.svg" width="50" alt="Zeeshan Alam" />
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="spokes"
              aria-hidden="true"
            >
              {skills.map(([name], i) => {
                const a = (i * Math.PI * 2) / 7;
                return (
                  <line
                    key={name}
                    x1={50}
                    y1={50}
                    x2={50 + 34 * Math.sin(a)}
                    y2={50 - 36 * Math.cos(a)}
                    stroke={name === focus.name ? "#41ecff" : "#25527c"}
                    strokeWidth=".45"
                    strokeDasharray="1 1"
                  />
                );
              })}
            </svg>
            {skills.map(([name], i) => {
              const x = data.find((d) => d.name === name),
                a = (i * 2 * Math.PI) / 7;
              return (
                x && (
                  <button
                    key={name}
                    style={{
                      left: 50 + 34 * Math.sin(a) + "%",
                      top: 50 - 36 * Math.cos(a) + "%",
                    }}
                    onClick={() => pick(x.item)}
                    onMouseEnter={() => pick(x.item)}
                  >
                    {x.item}
                  </button>
                )
              );
            })}
          </div>
          <div>
            <h3>{focus.name}</h3>
            <div className="chips">
              {data
                .filter((x) => x.name === focus.name)
                .map((x) => (
                  <button
                    key={x.item}
                    className={x.item === focus.item ? "selected" : ""}
                    onClick={() => pick(x.item)}
                  >
                    {x.item}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
      {focus && (
        <div className="evidence">
          <strong>{focus.item}</strong> · {focus.usage}{" "}
          <a href={"#project-" + focus.project}>Related work ↗</a>
        </div>
      )}
    </>
  );
}
export function Books() {
  const [q, set] = useState("");
  const queryInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (queryInput.current?.value) set(queryInput.current.value);
  }, []);
  const filtered = books.filter((b) =>
    b.join(" ").toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="books">
      <input
        type="search"
        placeholder="Search playbooks"
        aria-label="Search playbooks"
        ref={queryInput}
        onChange={(e) => set(e.target.value)}
      />
      {!filtered.length && <p>No matching playbooks.</p>}
      {filtered.map(([name, desc, table, field, check, fp, escalate]) => (
        <details key={name}>
          <summary>{name} +</summary>
          <p>
            {desc} Start in {table}. {check}
          </p>
          <pre>
            {table +
              "\n| where " +
              (["EmailEvents", "DeviceNetworkEvents"].includes(table)
                ? "Timestamp"
                : "TimeGenerated") +
              " > ago(24h)\n| summarize Events=count() by " +
              field +
              "\n| order by Events desc".toString()}
          </pre>
          <p>
            Check for {fp.toLowerCase()}. Escalate if the following holds —{" "}
            {escalate.toLowerCase()}.
          </p>
          <small>Case notes</small>
          <p>
            UTC window / affected entities / supporting events / benign
            explanations tested / decision / owner and next action
          </p>
        </details>
      ))}
    </div>
  );
}
export function Architecture({ index }: { index: number }) {
  const p = projects[index],
    [step, set] = useState(0);
  return (
    <div className="architecture">
      <p>{p.problem}</p>
      <div className={index === 0 ? "pipeline" : "row wrap"}>
        {p.nodes.map((s, i) => (
          <button
            key={s}
            onClick={() => set(i)}
            className={"btn " + (step === i ? "selected" : "")}
          >
            {index === 0 && (
              <span className="machine" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            )}
            {i + 1} · {s}
          </button>
        ))}
      </div>
      <p className="evidence">{p.steps[step]}</p>
      <strong>Outcome & reflection</strong>
      <p>{p.result}</p>
      {p.url && (
        <>
          <a href={p.url} target="_blank" rel="noreferrer">
            View playbook repository ↗
          </a>
          <Books />
        </>
      )}
    </div>
  );
}
export function Projects({ simple }: { simple: boolean }) {
  const [open, set] = useState(-1);
  return (
    <>
      {projects.map((p, i) => {
        const Icon = [Cloud, Network, BookOpen][i];
        return (
          <article className="project" id={"project-" + i} key={p.title}>
            <div className="projectHead">
              <div className={"glyph glyph" + i}>
                <Icon />
              </div>
              <div>
                <small>Project 0{i + 1}</small>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
                <small>{p.stack}</small>
              </div>
              <div>
                <button
                  className="btn"
                  aria-expanded={open === i}
                  onClick={() => set(open === i ? -1 : i)}
                >
                  {open === i ? "Close" : "Explore"} <ChevronRight />
                </button>
                <a href={"/projects/" + i} className="row">
                  Case study <ArrowUpRight />
                </a>
              </div>
            </div>
            {open === i && !simple && <Architecture index={i} />}
            {open === i && simple && <p>{p.result}</p>}
          </article>
        );
      })}
    </>
  );
}
