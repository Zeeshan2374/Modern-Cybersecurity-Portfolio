import * as T from "three";
import { feature } from "topojson-client";
import atlas from "world-atlas/land-110m.json";
import type { Topology, GeometryCollection } from "topojson-specification";
const topo = atlas as unknown as Topology;
const land = feature(topo, topo.objects.land as GeometryCollection);
function surface(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d")!;
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return { c, texture };
}
export function haze() {
  const { c, texture } = surface(128, 128);
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  [1, 0.48, 0.18, 0.07, 0].forEach((a, i) =>
    g.addColorStop(i / 4, "rgba(255,255,255," + a + ")"),
  );
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return texture;
}
function continents(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = "#fff";
  for (const f of land.features) {
    const geo = f.geometry;
    if (geo.type !== "MultiPolygon" && geo.type !== "Polygon") continue;
    for (const poly of geo.type === "MultiPolygon"
      ? geo.coordinates
      : [geo.coordinates]) {
      c.beginPath();
      for (const ring of poly)
        for (const [x, y] of ring)
          c.lineTo(((180 + x) / 360) * w, ((90 - y) / 180) * h);
      c.fill();
    }
  }
}
export function world() {
  const { c, texture } = surface(1600, 800);
  continents(c, 1600, 800);
  const pixels = c.getImageData(0, 0, 1600, 800).data;
  c.clearRect(0, 0, 1600, 800);
  c.fillStyle = "#001e50";
  c.fillRect(0, 0, 1600, 800);
  for (let y = 0; y < 800; y += 6)
    for (let x = 0; x < 1600; x += 6) {
      if (pixels[(y * 1600 + x) * 4]) {
        c.fillStyle = Math.random() < 0.18 ? "#f2ffff" : "#27eaff";
        c.fillRect(x, y, 4.6, 4.6);
      } else {
        c.fillStyle = "#0870aa";
        c.fillRect(x, y, 1.5, 1.5);
      }
    }
  c.fillStyle = "#0787c2";
  for (let x = 0; x < 1600; x += 1600 / 36) {
    c.fillRect(x, 0, 1, 800);
    c.fillRect(0, x, 1600, 1);
  }
  return texture;
}
export function display(n: number) {
  const { c, texture } = surface(1024, 560);
  function rect(x: number, y: number, w: number, h: number, color = "#185488") {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  const cyan = "#37ecff",
    blue = "#2589ff",
    white = "#ceefff",
    orange = "#ff874d";
  function label(s: string, x: number, y: number, size = 15, col = white) {
    c.fillStyle = col;
    c.font = "bold " + size + "px monospace";
    c.fillText(s, x, y);
  }
  function plot(x: number, y: number, w: number, h: number) {
    for (let i = 0; i < 6; i++) rect(x, y + (i * h) / 5, w, 1);
    for (let j = 0; j < 2; j++) {
      c.beginPath();
      for (let i = 0; i <= 160; i++) {
        const v =
          (Math.random() * 0.3 +
            0.22 +
            0.1 * Math.sin(i / 7) +
            0.08 * Math.cos(i / 3) +
            0.24 * Number(i % 37 === 0)) *
          (j ? 0.7 : 1);
        c.lineTo(x + (i * w) / 160, y + h - v * h);
      }
      c.strokeStyle = j ? cyan : blue;
      c.lineWidth = 3;
      c.stroke();
      c.lineTo(x + w, y + h);
      c.lineTo(x, y + h);
      c.fillStyle = j ? "#08ddff20" : "#126fff30";
      c.fill();
    }
  }
  rect(0, 0, 1024, 560, "#021026");
  rect(0, 0, 1024, 54, "#082851");
  rect(0, 0, 1024, 3, cyan);
  label(
    "◈  " +
      [
        "THREAT OVERVIEW",
        "EVENT ANALYTICS",
        "INCIDENT QUEUE",
        "ANALYST TERMINAL",
        "CREDENTIALS",
        "ZA    /    ANALYST",
        "COMMS",
      ][n],
    24,
    36,
    23,
    cyan,
  );
  label("●   SIMULATION    /    SOC-01", 720, 33, 16);
  for (let i = 0; i < 7; i++)
    rect(18, 80 + 64 * i, 16, 16, i === 1 ? cyan : blue);
  if (n === 0) {
    c.save();
    c.translate(55, 84);
    continents(c, 690, 358);
    c.globalCompositeOperation = "source-atop";
    c.restore();
    const pix = c.getImageData(55, 84, 690, 358).data;
    rect(55, 84, 690, 358, "#011832");
    for (let i = 0; i < 690; i += 4)
      for (let j = 0; j < 358; j += 4)
        if (pix[(j * 690 + i) * 4] > 100) rect(i + 55, j + 84, 3, 3, "#148cd6");
    for (let i = 0; i < 19; i++) {
      const x = 165 + Math.random() * 480,
        y = 180 + Math.random() * 143;
      c.beginPath();
      c.moveTo(525, 242);
      c.quadraticCurveTo((525 + x) / 2, 55 + Math.random() * 98, x, y);
      c.strokeStyle = i % 4 ? cyan : orange;
      c.lineWidth = 1.5;
      c.stroke();
      rect(x - 4, y - 4, 8, 8, i % 4 ? cyan : orange);
    }
    plot(58, 450, 680, 94);
    label("ALERTS BY RISK", 770, 100, 21);
    for (let i = 0; i < 4; i++) {
      label(["CRITICAL", "HIGH", "MEDIUM", "LOW"][i], 770, 155 + i * 53);
      rect(
        772,
        166 + i * 53,
        50 + i * 41,
        8,
        [orange, "#ffbd55", cyan, blue][i],
      );
    }
    plot(771, 370, 224, 166);
  } else if (n === 1) {
    plot(65, 109, 914, 190);
    label("AUTHENTICATION    /    LAST HOUR", 65, 93);
    for (let i = 0; i < 72; i++) {
      const h = Math.random() * 156 + 20;
      rect(63 + i * 8, 527 - h, 5, h, i % 3 ? blue : cyan);
    }
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(824, 427, 83, i * 2, i * 2 + 1.87);
      c.lineWidth = 27;
      c.strokeStyle = [blue, cyan, orange][i];
      c.stroke();
    }
    label("SOC", 793, 438, 32);
  } else if (n > 3) {
    label(
      ["", "", "", "", "SC-200   /   CEH", "ZA   /   ID", "CONTACT"][n],
      120,
      340,
      83,
      cyan,
    );
  } else {
    for (let i = 0; i < 14; i++) {
      const col = [cyan, blue, orange, cyan, white][i % 5];
      rect(64, 83 + i * 33, 12, 12, col);
      label(
        "10:" +
          String(i + 21) +
          "   " +
          [
            "Identity       Sign-in review",
            "Network        DNS activity",
            "Endpoint       Process created",
            "Exchange       New permission",
          ][i % 4],
        96,
        95 + i * 33,
        19,
        i % 3 ? white : cyan,
      );
      rect(591, 82 + i * 33, 183 * Math.random() + 55, 9, col);
      label("EVT–0" + (171 + i), 851, 95 + i * 33, 17);
    }
  }
  return texture;
}
