"use client";
import { useEffect, useState, useMemo, Fragment, useRef } from "react";
import dynamic from "next/dynamic";
import {
  AreaChart,
  Area,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
import { levels, colors, cases, detections } from "../data/lab";
const Scene = dynamic(() => import("../three/Scene"), { ssr: false });
const cities = [
  ["London", 0, 51],
  ["Dubai", 55, 25],
  ["Singapore", 104, 1],
  ["Tokyo", 139, 35],
  ["Sydney", 151, -34],
  ["Berlin", 13, 52],
  ["Toronto", -79, 44],
] as const;
function event(id: number) {
  const type = (id * 7 + Math.floor(id / 4)) % 5,
    level = (id * 3 + Math.floor(id / 3)) % 5,
    site = id % 7;
  return {
    id,
    level,
    site,
    name: cases[type][0],
    kind: ["Auth", "Auth", "Email", "Endpoint", "DNS"][type],
    actor: cases[type][2],
    host: cases[type][3],
    ip: "192.0.2." + (1 + (id % 240)),
    evidence: cases[type][4],
    tech: ["T1078", "T1110", "T1566", "T1059.001", "T1071.004"][type],
    events: 3 + ((id * 13) % 71),
    closed: id % 3 === 0,
  };
}
function Dashboard({ motion }: { motion: boolean }) {
  const [tick, advance] = useState(48),
    [paused, pause] = useState(false),
    [range, change] = useState(24),
    [level, select] = useState(""),
    [q, search] = useState(""),
    [expanded, expand] = useState(-1),
    [sort, order] = useState("id"),
    [desc, reverse] = useState(true),
    [gpu, setGpu] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        const g = document.createElement("canvas").getContext("webgl2");
        setGpu(!!g);
        g?.getExtension("WEBGL_lose_context")?.loseContext();
        io.disconnect();
      }
    });
    io.observe(container.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      if (!document.hidden) advance((x) => x + 1);
    }, 7000);
    return () => clearInterval(id);
  }, [paused]);
  const rows = useMemo(
    () =>
      Array.from({ length: range }, (_, i) => event(tick - i))
        .filter(
          (r) =>
            (!level || levels[r.level] === level) &&
            [r.id, r.name, r.host, r.ip, r.actor, r.tech, cities[r.site][0]]
              .join(" ")
              .toLowerCase()
              .includes(q.toLowerCase()),
        )
        .sort(
          (a, b) =>
            (desc ? -1 : 1) *
            (sort === "id"
              ? a.id - b.id
              : sort === "level"
                ? a.level - b.level
                : a.name.localeCompare(b.name)),
        ),
    [tick, range, level, q, sort, desc],
  );
  const sites = useMemo(
    () =>
      rows.slice(0, 14).map((r) => ({
        longitude: cities[r.site][1],
        latitude: cities[r.site][2],
        color: colors[r.level],
      })),
    [rows],
  );
  const trend = Array.from({ length: 6 }, (_, i) => {
    const slice = rows.filter(
      (r) => Math.floor(((tick - r.id) * 6) / range) === 5 - i,
    );
    return {
      time: "−" + ((6 - i) * range * 5) / 6 + "m",
      Alerts: slice.length,
      Auth: slice.filter((r) => r.kind === "Auth").length,
      Endpoint: slice.filter((r) => r.kind === "Endpoint").length,
    };
  });
  const closed = rows.filter((x) => x.closed).length;
  return (
    <div ref={container}>
      <div className="row wrap controls">
        <select
          aria-label="Time range"
          value={range}
          onChange={(e) => change(+e.target.value)}
        >
          {[6, 12, 24, 48].map((n) => (
            <option value={n} key={n}>
              Last {n * 5} min
            </option>
          ))}
        </select>
        <select
          aria-label="Severity"
          value={level}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">All severities</option>
          {levels.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <input
          type="search"
          placeholder="Search incidents"
          aria-label="Search incidents"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <button className="btn" onClick={() => pause(!paused)}>
          {paused ? "Resume" : "Pause"} simulation
        </button>
      </div>
      <div className="stats">
        {["Security events", "Open incidents", "Investigated alerts"].map(
          (s, i) => (
            <div key={s}>
              {s}
              <h3>
                {
                  [
                    rows.reduce((a, b) => a + b.events, 0),
                    rows.length - closed,
                    closed,
                  ][i]
                }
              </h3>
            </div>
          ),
        )}
      </div>
      <div className="split">
        <div>
          <h3>Alert trends</h3>
          <p>All alerts · Authentication · Endpoint</p>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={trend}>
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#bfd1ea" }} />
              <YAxis width={25} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "#071327" }} />
              {["Alerts", "Auth", "Endpoint"].map((s, i) => (
                <Area
                  key={s}
                  type="monotone"
                  dataKey={s}
                  stroke={["#35dbff", "#30f5aa", "#c593ff"][i]}
                  fill={["#248deb", "#23cf80", "#9566ef"][i]}
                  fillOpacity={0.17}
                  isAnimationActive={motion && !paused}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div>
          <h3>Event origins</h3>
          <div className="earth">
            {gpu && motion && !paused ? (
              <Scene globe sites={sites} />
            ) : (
              <div className="chips">
                {cities.map(([c], i) => (
                  <span key={c}>
                    {c} · {rows.filter((x) => x.site === i).length}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="chips">
        {levels.map((s, i) => (
          <button
            style={{ color: colors[i] }}
            key={s}
            onClick={() => select(level === s ? "" : s)}
          >
            {s} · {rows.filter((r) => r.level === i).length}
          </button>
        ))}
      </div>
      <h3>Incident queue</h3>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {["id", "level", "name"].map((s, i) => (
                <th key={s}>
                  <button
                    onClick={() => {
                      order(s);
                      reverse(s === sort ? !desc : false);
                    }}
                  >
                    {["ID", "Severity", "Alert"][i]}{" "}
                    {sort === s ? (desc ? "↓" : "↑") : "↕"}
                  </button>
                </th>
              ))}
              <th>Origin</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <Fragment key={r.id}>
                <tr>
                  <td>#{r.id}</td>
                  <td style={{ color: colors[r.level] }}>{levels[r.level]}</td>
                  <td>
                    <button
                      aria-expanded={expanded === r.id}
                      onClick={() => expand(r.id === expanded ? -1 : r.id)}
                    >
                      {r.name} {expanded === r.id ? "−" : "+"}
                    </button>
                  </td>
                  <td>{cities[r.site][0]}</td>
                  <td>{r.closed ? "Reviewed" : "Open"}</td>
                </tr>
                {expanded === r.id && (
                  <tr>
                    <td colSpan={5}>
                      {r.actor}@example.org · {r.host} · {r.ip} · ATT&CK{" "}
                      {r.tech}
                      <p>
                        {(tick - r.id) * 5 + 2} min ago — {r.evidence}
                        <br />
                        {(tick - r.id) * 5 + 1} min ago — {r.events} events
                        correlated
                        <br />
                        {(tick - r.id) * 5} min ago —{" "}
                        {r.closed ? "Reviewed" : "Queued for triage"}
                      </p>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
        {!rows.length && <p>No matching incidents.</p>}
      </div>
      <small>Simulation clock advances five minutes every seven seconds.</small>
    </div>
  );
}
function template(i: number, spl: boolean) {
  const [, table, field, value, n] = detections[i];
  if (i === 1)
    return spl
      ? 'index=demo source=SigninLogs\n| stats count(eval(ResultType="Failure")) as failures max(eval(if(ResultType="Failure",_time,null()))) as lastFail max(eval(if(ResultType="Success",_time,null()))) as success by Account\n| where failures >= 5 AND success > lastFail'
      : 'SigninLogs\n| summarize failures=countif(ResultType == "Failure"), lastFail=maxif(Time, ResultType == "Failure"), success=maxif(Time, ResultType == "Success") by Account\n| where failures >= 5 and success > lastFail';
  return spl
    ? "index=demo source=" +
        table +
        " " +
        field +
        '="' +
        value +
        '"\n| stats count as hits by Account\n| where hits >= ' +
        n
    : table +
        "\n| where " +
        field +
        ' == "' +
        value +
        '"\n| summarize hits=count() by Account\n| where hits >= ' +
        n;
}
function Editor() {
  const [i, pick] = useState(0),
    [spl, language] = useState(false),
    [text, edit] = useState(template(0, false)),
    [result, set] = useState(""),
    [copied, copy] = useState("");
  const [name, table, field, value, , review, fp, tech] = detections[i];
  const records = Array.from({ length: 8 }, (_, j) => ({
    Account: j === 7 ? "sam" : "ivy",
    Time: "10:0" + j,
    entry:
      i === 1 ? (j === 6 ? "Success" : "Failure") : j === 6 ? "Other" : value,
  }));
  function choose(n: number, b: boolean) {
    pick(n);
    language(b);
    edit(template(n, b));
    set("");
    copy("");
  }
  function run() {
    const re = /(>=\s*)(\d{1,3})\b/,
      base = template(i, spl);
    if (
      !re.test(text) ||
      text.replace(re, ">= #") !== base.replace(re, ">= #")
    ) {
      set(
        "Unsupported edit. Reset the example and change only the numeric threshold.",
      );
      return;
    }
    const min = Number(text.match(re)![2]);
    const matches = ["ivy", "sam"].flatMap((user) => {
      const data = records.filter((x) => x.Account === user),
        hits = data.filter((x) => x.entry === (i === 1 ? "Failure" : value));
      return hits.length >= min &&
        hits.length > 0 &&
        (i !== 1 ||
          data.some((x) => x.entry === "Success" && x.Time > hits.at(-1)!.Time))
        ? [user + " · " + hits.length]
        : [];
    });
    set(matches.join(" / ") || "No matches");
  }
  return (
    <>
      <div className="row wrap controls">
        <select
          value={i}
          aria-label="Detection example"
          onChange={(e) => choose(+e.target.value, spl)}
        >
          {detections.map(([s], j) => (
            <option value={j} key={s}>
              {s}
            </option>
          ))}
        </select>
        {["KQL", "SPL"].map((s, j) => (
          <button
            key={s}
            className={"btn " + (+spl === j ? "selected" : "")}
            onClick={() => choose(i, !!j)}
          >
            {s}
          </button>
        ))}
      </div>
      <h3>{name}</h3>
      <small>
        {table} → {field} → Group by account → Threshold · ATT&CK {tech}
      </small>
      <p>
        Normalized synthetic fields in a single ten-minute window. Only the
        numeric threshold after ≥ is editable for simulation. No external
        execution.
      </p>
      <textarea
        aria-label="Query editor"
        className="code"
        spellCheck={false}
        value={text}
        onChange={(e) => {
          edit(e.target.value);
          set("");
          copy("");
        }}
      />
      <pre>
        {text
          .split(
            /(\b(?:where|stats|summarize|by|count|and|eval|index|source)\b|"[^"]*")/gi,
          )
          .map((s, j) => (j % 2 ? <em key={j}>{s}</em> : s))}
      </pre>
      <div className="row wrap">
        <button className="btn primary" onClick={run}>
          Run simulation
        </button>
        <button
          className="btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              copy("Copied");
            } catch {
              copy("Select text to copy");
            }
          }}
        >
          {copied || "Copy query"}
        </button>
        <button onClick={() => choose(i, spl)}>Reset query</button>
      </div>
      {result && (
        <div role="status" className="evidence">
          <strong>Result / account · {i === 1 ? "failures" : "hits"}</strong>
          <table>
            <tbody>
              {result.split(" / ").map((x) => (
                <tr key={x}>
                  {x.split(" · ").map((y) => (
                    <td key={y}>{y}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <details>
        <summary>Sample input & expected result</summary>
        <p>
          Default threshold matches Ivy with{" "}
          {i === 1
            ? "six failures followed by success"
            : "six matching records"}
          {i > 1 ? " and Sam with one matching record" : ""}.
        </p>
        <table>
          <thead>
            <tr>
              <th>Account</th>
              <th>Time</th>
              <th>{field}</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.Time}>
                <td>{r.Account}</td>
                <td>{r.Time}</td>
                <td>{r.entry}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <p>
        {review} Consider a benign explanation such as {fp.toLowerCase()}.
      </p>
    </>
  );
}
function Investigate() {
  const [i, choose] = useState(0),
    [step, next] = useState(0),
    [choice, decide] = useState(""),
    [notes, write] = useState("");
  const [name, risk, user, device, log, context, answer, response, reason] =
    cases[i];
  function reset() {
    next(0);
    decide("");
    write("");
  }
  return (
    <>
      <div className="row wrap controls">
        <select
          aria-label="Scenario"
          value={i}
          onChange={(e) => {
            choose(+e.target.value);
            reset();
          }}
        >
          {cases.map(([s], j) => (
            <option key={s} value={j}>
              {s}
            </option>
          ))}
        </select>
        <button className="btn" onClick={reset}>
          Reset scenario
        </button>
      </div>
      <small>
        Step {step + 1} / 8 ·{" "}
        {
          [
            "Receive alert",
            "Review severity",
            "Examine entities",
            "Analyze logs",
            "Correlate evidence",
            "Determine classification",
            "Recommend response",
            "Document findings",
          ][step]
        }
      </small>
      <h3>{name}</h3>
      <progress value={step + 1} max={8} />
      {step >= 1 && (
        <p>
          Initial priority · {risk}. Validate the impact before assigning a
          final disposition.
        </p>
      )}
      {step >= 2 && (
        <pre>
          {user}@example.org · {device} · 198.51.100.{i + 20}
        </pre>
      )}
      {step >= 3 && <p>10:02 UTC / {log}</p>}
      {step >= 4 && <p>10:06 UTC / {context}</p>}
      {step === 5 && (
        <div className="row wrap">
          {["Likely compromise", "Expected activity", "Inconclusive"].map(
            (s) => (
              <button
                className="btn"
                key={s}
                onClick={() => {
                  decide(s);
                  next(6);
                }}
              >
                {s}
              </button>
            ),
          )}
        </div>
      )}
      {step >= 6 && (
        <div className="evidence">
          <strong>
            {choice === answer
              ? "Supported by the evidence"
              : "Reconsider “" + choice + "”"}{" "}
            · {answer}
          </strong>
          <p>{reason}</p>
          {response}
        </div>
      )}
      {step === 7 ? (
        <>
          <label>
            Case notes
            <textarea
              className="w-full"
              value={notes}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          <h3>Investigation summary</h3>
          <p>
            {name} · {device} · {answer}. {reason} {response} {notes}
          </p>
        </>
      ) : (
        step !== 5 && (
          <button className="btn primary" onClick={() => next(step + 1)}>
            Continue →
          </button>
        )
      )}
    </>
  );
}
export default function Lab({ motion }: { motion: boolean }) {
  const [tab, set] = useState(0);
  useEffect(() => {
    const change = () => {
      if (location.hash === "#lab") set(0);
      if (location.hash === "#detections") {
        set(1);
        document.getElementById("lab")?.scrollIntoView();
      }
      if (location.hash === "#investigate") {
        set(2);
        document.getElementById("lab")?.scrollIntoView();
      }
    };
    change();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return (
    <div className="panel">
      <small>Interactive SOC Simulation — Synthetic Data</small>
      <div className="row wrap controls">
        {["Dashboard", "Detection engineering", "Investigate"].map((s, i) => (
          <button
            className={"btn " + (tab === i ? "selected" : "")}
            key={s}
            onClick={() => set(i)}
          >
            {s}
          </button>
        ))}
      </div>
      {tab === 0 ? (
        <Dashboard motion={motion} />
      ) : tab === 1 ? (
        <Editor />
      ) : (
        <Investigate />
      )}
    </div>
  );
}
