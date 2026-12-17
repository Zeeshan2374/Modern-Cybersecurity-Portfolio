"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { display, haze, world } from "./textures";
import { nav } from "../data/profile";
type Key = keyof typeof nav;
type Props = {
  angle?: number;
  globe?: boolean;
  onReady?: () => void;
  sites?: { longitude: number; latitude: number; color: string }[];
};
function construct(single: boolean, sites: Props["sites"]) {
  const root = new T.Group(),
    targets: T.Object3D[] = [],
    packets: T.Mesh[] = [],
    paths: T.QuadraticBezierCurve3[] = [],
    halos: T.Sprite[] = [],
    scans: T.Mesh[] = [];
  const glow = haze();
  function mesh<G extends T.BufferGeometry, M extends T.Material>(
    parent: T.Object3D,
    g: G,
    m: M,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const a = new T.Mesh(g, m);
    a.position.set(x, y, z);
    parent.add(a);
    return a;
  }
  function box(
    p: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    lit = false,
    r = 0,
  ) {
    return mesh(
      p,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      lit
        ? new T.MeshBasicMaterial({ color })
        : new T.MeshStandardMaterial({
            color,
            roughness: 0.38,
            metalness: 0.55,
          }),
      x,
      y,
      z,
    );
  }
  const glowAt = (
    p: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color: string,
    opacity: number,
  ) => {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    p.add(sprite);
    sprite.position.set(x, y, z);
    sprite.scale.set(w, h, 1);
    return sprite;
  };
  function target(a: T.Object3D, k: Key) {
    a.userData.section = k;
    targets.push(a);
  }
  const sphere = new T.Group();
  root.add(sphere);
  sphere.position.set(0, single ? 0 : 3.88, -0.29);
  sphere.rotation.z = -0.14;
  const earth = mesh(
    sphere,
    new T.SphereGeometry(1, 80, 52),
    new T.MeshBasicMaterial({ map: world() }),
  );
  target(earth, "about");
  mesh(
    sphere,
    new T.SphereGeometry(1.015, 72, 48),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        "varying float rim; void main(){vec4 mv=modelViewMatrix*vec4(position,1.);rim=1.-abs(dot(normalize(normalMatrix*normal),normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}",
      fragmentShader:
        "varying float rim; void main(){gl_FragColor=vec4(0.05,0.8,1.,pow(rim,2.)*1.6);}",
    }),
  );
  glowAt(sphere, 0, 0, -0.16, 4.7, 4.7, "#008cff", 0.84);
  const geo = (lon: number, lat: number) =>
    new T.Vector3().setFromSphericalCoords(
      1.02,
      Math.PI / 2 - (lat * Math.PI) / 180,
      ((lon - 90) * Math.PI) / 180,
    );
  const hub = geo(77, 13);
  const cities =
    sites ??
    [
      [-74, 40],
      [12, 42],
      [2, 48],
      [139, 35],
      [104, 1],
      [55, 25],
      [36, -1],
      [121, 31],
      [90, 23],
      [151, -34],
      [29, 41],
      [18, -33],
    ].map(([longitude, latitude]) => ({
      longitude,
      latitude,
      color: "#53faff",
    }));
  for (const { longitude, latitude, color } of cities) {
    const pt = geo(longitude, latitude),
      mid = pt
        .clone()
        .add(hub)
        .normalize()
        .multiplyScalar(1.2 + pt.distanceTo(hub) * 0.56);
    const path = new T.QuadraticBezierCurve3(hub, mid, pt);
    paths.push(path);
    sphere.add(
      new T.Line(
        new T.BufferGeometry().setFromPoints(path.getPoints(48)),
        new T.LineBasicMaterial({ color, transparent: true, opacity: 0.72 }),
      ),
    );
    const packet = mesh(
      sphere,
      new T.SphereGeometry(0.017, 7, 6),
      new T.MeshBasicMaterial({ color }),
    );
    packets.push(packet);
    glowAt(packet, 0, 0, 0, 0.18, 0.18, color, 1);
    mesh(
      sphere,
      new T.SphereGeometry(0.024, 8, 6),
      new T.MeshBasicMaterial({ color }),
      ...pt.toArray(),
    );
    glowAt(sphere, ...pt.toArray(), 0.19, 0.19, color, 1);
  }
  if (single) sphere.scale.setScalar(1.65);
  if (!single) {
    const ice = "#45eeff",
      blue = "#0b98ff",
      dark = "#101c2c",
      steel = "#27384b";
    for (let i = 0; i < 3; i++) {
      const orbit = mesh(
        sphere,
        new T.TorusGeometry(1.17 + i * 0.18, 0.003, 4, 150),
        new T.MeshBasicMaterial({
          color: blue,
          transparent: true,
          opacity: 0.66,
        }),
      );
      orbit.rotation.set(1.32 + i * 0.27, 0.3, i * 0.5);
      orbit.rotation.y = 0.6 - i * 0.44;
    }
    for (let i = 0; i < 4; i++) {
      const ring = mesh(
        root,
        new T.TorusGeometry(0.47 + i * 0.15, 0.009, 4, 90),
        new T.MeshBasicMaterial({ color: i === 2 ? ice : blue }),
        0,
        2.7 + i * 0.04,
        -0.29,
      );
      ring.rotation.x = Math.PI / 2;
    }
    glowAt(root, 0, 2.82, -0.3, 3, 0.74, ice, 0.83);
    for (let i = -4; i <= 4; i++) {
      box(root, i * 1.78, 2, -4, 1.74, 11, 0.25, "#0a1527");
      box(root, i * 1.78 + 0.8, 3, -3.84, 0.019, 10, 0.02, "#084482", true);
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const rack = new T.Group();
        root.add(rack);
        rack.position.set(side * (3.55 + j * 1.48), 2.34, -2.88 + j * 0.61);
        rack.rotation.y = -side * 0.35;
        const frame = box(rack, 0, 0, 0, 1.36, 6.4, 1.12, dark, false, 0.06);
        target(frame, "lab");

        const c = document.createElement("canvas");
        c.width = 180;
        c.height = 960;
        const ctx = c.getContext("2d")!;
        for (let i = 0; i < 32; i++) {
          ctx.fillStyle = "#0b1d34";
          ctx.fillRect(0, i * 30, 180, 27);
          ctx.fillStyle = "#020813";
          ctx.fillRect(4, i * 30 + 4, 172, 18);
          for (let k = 0; k < 12; k++) {
            ctx.fillStyle =
              Math.random() < 0.23
                ? Math.random() < 0.12
                  ? "#ff9633"
                  : "#0caeff"
                : "#102743";
            ctx.fillRect(k * 14 + 6, i * 30 + 9, 8, 5);
          }
        }
        const map = new T.CanvasTexture(c);
        map.colorSpace = T.SRGBColorSpace;
        target(
          mesh(
            rack,
            new T.PlaneGeometry(1.18, 6.1),
            new T.MeshBasicMaterial({ map }),
            0,
            0,
            0.572,
          ),
          "lab",
        );
        box(rack, side * 0.63, 0, 0.59, 0.018, 6.24, 0.022, blue, true);
        glowAt(rack, side * 0.63, 0, 0.61, 0.47, 7, blue, 0.43);
      }
      for (let i = 0; i < 3; i++) {
        const lamp = box(
          root,
          side * (2.8 + i * 1.1),
          5.93,
          -1,
          0.071,
          0.061,
          7,
          ice,
          true,
        );
        lamp.rotation.x = -0.07;
        glowAt(lamp, 0, 0, 0, 0.65, 1.4, blue, 0.4);
      }
      glowAt(root, side * 2.7, 3, -2, 5, 7, "#055ace", 0.57);
    }
    const top = box(root, 0, -0.14, 0.79, 10.2, 0.23, 4.5, steel, false, 0.105);
    top.rotation.y = 0;
    box(root, 0, -0.15, 3.04, 9.98, 0.028, 0.02, ice, true);
    box(root, 0, -0.35, 0.75, 9.84, 0.28, 4.36, dark, false, 0.09);
    glowAt(root, 0, -0.13, 3.07, 10, 0.5, blue, 0.87);
    for (const s of [-1, 1]) {
      box(root, s * 3.68, -1.4, 0.62, 0.42, 2.3, 3, dark);
      box(root, s * 3.68, -1.4, 2.14, 0.037, 2.3, 0.04, blue, true);
    }
    function monitor(
      x: number,
      y: number,
      z: number,
      width: number,
      rot: number,
      index: number,
      k: Key,
    ) {
      const holder = new T.Group();
      root.add(holder);
      holder.position.set(x, y, z);
      holder.rotation.y = rot;
      const height = width * 0.55,
        curve = width > 0.95 ? 0.058 : 0.005;
      if (index < 3) {
        box(holder, 0, -y / 2, -0.14, 0.17, y, 0.21, steel);
        box(holder, 0, -y + 0.055, 0, 1.09, 0.09, 0.61, dark, false, 0.04);
        box(holder, 0, -y + 0.056, 0.307, 0.83, 0.018, 0.01, ice, true);
        glowAt(holder, 0, -y + 0.08, 0.12, 3.25, 0.51, blue, 0.6);
      } else holder.rotation.x = -0.55;
      function bend(g: T.BufferGeometry) {
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++)
          p.setZ(i, p.getZ(i) + p.getX(i) ** 2 * curve);
        return g;
      }
      const frame = mesh(
        holder,
        new RoundedBoxGeometry(width + 0.12, height + 0.14, 0.136, 2, 0.05),
        new T.MeshStandardMaterial({ color: steel, metalness: 0.6 }),
      );
      target(frame, k);
      const screen = mesh(
        holder,
        bend(new T.PlaneGeometry(width, height, 32, 1)),
        new T.MeshBasicMaterial({ map: display(index) }),
        0,
        0,
        0.074,
      );
      target(screen, k);
      const strip = mesh(
        holder,
        bend(new T.PlaneGeometry(width, 0.018, 32, 1)),
        new T.MeshBasicMaterial({
          color: ice,
          opacity: 0.23,
          transparent: true,
        }),
        0,
        0,
        0.08,
      );
      strip.userData.height = height;
      scans.push(strip);
      box(
        holder,
        0,
        -height / 2 - 0.03,
        0.075,
        width * 0.21,
        0.012,
        0.012,
        ice,
        true,
      );
      if (index < 3) {
        const reflection = mesh(
          holder,
          new T.PlaneGeometry(width, 1.52),
          new T.MeshBasicMaterial({
            map: screen.material.map,
            transparent: true,
            opacity: 0.17,
          }),
          0,
          -y + 0.007,
          0.83,
        );
        reflection.rotation.x = -Math.PI / 2;
        reflection.scale.y = -1;
      }
    }
    monitor(0, 1.56, -0.18, 3.64, 0, 0, "experience");
    monitor(-3.24, 1.43, 0.46, 2.67, 0.51, 1, "skills");
    monitor(3.24, 1.43, 0.46, 2.67, -0.51, 2, "projects");
    monitor(-2.23, 0.4, 1.65, 1.24, 0.24, 3, "terminal");
    monitor(2.14, 0.44, 1.48, 1.21, -0.25, 4, "certifications");
    monitor(-3.61, 0.29, 1.87, 0.78, 0.36, 5, "about");
    monitor(3.39, 0.29, 1.93, 0.86, -0.4, 6, "contact");
    box(root, 0, 0.058, 2.02, 2.46, 0.107, 0.85, dark, false, 0.047);
    const keys = new T.InstancedMesh(
      new T.BoxGeometry(0.115, 0.045, 0.104),
      new T.MeshStandardMaterial({ color: "#304764", emissive: "#064683" }),
      85,
    );
    for (let i = 0; i < 85; i++)
      keys.setMatrixAt(
        i,
        new T.Matrix4().makeTranslation(
          ((i % 17) - 8) * 0.139,
          0.14,
          1.74 + Math.floor(i / 17) * 0.142,
        ),
      );
    root.add(keys);
    for (let i = 0; i < 5; i++)
      box(root, 0, 0.121, 1.8 + i * 0.142, 2.31, 0.009, 0.012, ice, true);
    box(root, 1.67, 0.016, 2.17, 0.86, 0.018, 0.89, dark);
    box(root, 1.67, 0.118, 2.17, 0.34, 0.2, 0.52, steel, false, 0.097);
    box(root, 1.67, 0.22, 2.11, 0.02, 0.015, 0.13, ice, true);
  }
  const dust = new T.BufferGeometry();
  dust.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 1650 }, () => Math.random() * 13 - 6.5),
      3,
    ),
  );
  const stars = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.022,
      color: "#77dcff",
      transparent: true,
      opacity: 0.64,
    }),
  );
  root.add(stars);
  const light = new T.PointLight("#1caaff", 52, 13);
  light.position.set(0, 3, 1.3);
  root.add(light, new T.AmbientLight("#d7eaff", 1.4));
  const rim = new T.DirectionalLight("#43baff", 3);
  rim.position.set(-4, 7, -4);
  root.add(rim);
  for (const obj of targets) {
    const halo = glowAt(obj, 0, 0, 0.03, 3, 2, "#33edff", 0.33);
    halo.visible = false;
    halos.push(halo);
  }
  return { root, targets, halos, sphere, stars, packets, paths, scans };
}
function Model({
  angle = 0,
  globe = false,
  sites,
  onReady,
  label,
}: { label: (s: string) => void } & Props) {
  const { scene, gl, camera } = useThree(),
    model = useRef<ReturnType<typeof construct> | null>(null),
    pointer = useRef(new T.Vector2()),
    start = useRef(0),
    zoom = useRef(0);
  useEffect(() => {
    const m = construct(globe, sites);
    model.current = m;
    scene.add(m.root);
    start.current = performance.now();
    const el = gl.domElement,
      ray = new T.Raycaster();
    function hit(e: PointerEvent | MouseEvent) {
      const b = el.getBoundingClientRect();
      pointer.current.set(
        ((e.clientX - b.left) / b.width) * 2 - 1,
        1 - ((e.clientY - b.top) / b.height) * 2,
      );
      ray.setFromCamera(pointer.current, camera);
      const obj = ray.intersectObjects(m.targets, false)[0]?.object;
      m.halos.forEach((h, i) => (h.visible = obj === m.targets[i]));
      el.style.cursor = obj ? "pointer" : "default";
      const key = obj?.userData.section as Key;
      label(
        key ? (obj === m.targets[0] ? "Global availability" : nav[key]) : "",
      );
      return key;
    }
    function leave() {
      label("");
      pointer.current.set(0, 0);
      m.halos.forEach((h) => (h.visible = false));
    }
    let timer = 0;
    function click(e: MouseEvent) {
      const key = hit(e);
      if (key) {
        zoom.current = 1;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          location.hash = key;
          zoom.current = 0;
          leave();
        }, 360);
      }
    }
    if (!globe) {
      el.addEventListener("pointermove", hit);
      el.addEventListener("pointerleave", leave);
      el.addEventListener("click", click);
    }
    const raf = requestAnimationFrame(() => onReady?.());
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      scene.remove(m.root);
      model.current = null;
      el.removeEventListener("pointermove", hit);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("click", click);
      const textures = new Set<T.Texture>();
      m.root.traverse((obj) => {
        if (
          obj instanceof T.Mesh ||
          obj instanceof T.Line ||
          obj instanceof T.Points ||
          obj instanceof T.Sprite
        ) {
          if (!(obj instanceof T.Sprite)) obj.geometry.dispose();
          if (obj.material.map) textures.add(obj.material.map);
          obj.material.dispose();
          if (obj instanceof T.InstancedMesh) obj.dispose();
        }
      });
      textures.forEach((t) => t.dispose());
    };
  }, [camera, gl, scene, sites, globe, label, onReady]);
  useFrame(() => {
    const m = model.current;
    if (!m) return;
    const t = (performance.now() - start.current) / 1000;
    m.sphere.rotation.y = -2.58 + t * (globe ? 0.12 : 0.056);
    m.stars.rotation.y = t * 0.01;
    m.packets.forEach((p, i) =>
      p.position.copy(m.paths[i].getPoint((t * 0.36 + i * 0.137) % 1)),
    );
    m.scans.forEach(
      (s) => (s.position.y = (0.5 - ((t * 0.22) % 1)) * s.userData.height),
    );
    if (globe) {
      camera.position.set(0, 0, 7);
      camera.lookAt(0, 0, 0);
      return;
    }
    const x = angle + pointer.current.x * 0.64,
      scroll = Math.min(1, window.scrollY / 800);
    const dest = new T.Vector3(
      x,
      5.4 + pointer.current.y * 0.28 + scroll,
      14.5 + Math.exp(-t * 2) * 1.2 - zoom.current * 2.3,
    );
    camera.position.lerp(dest, 0.076);
    camera.lookAt(
      pointer.current.x * zoom.current * 2,
      2.14 + pointer.current.y * zoom.current,
      0,
    );
  });
  return null;
}
export default function Scene(props: Props) {
  const [label, set] = useState(""),
    [active, run] = useState(true),
    ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => run(e.isIntersecting));
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div className="stage" ref={ref}>
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.45]}
        camera={{ fov: 36, position: [0, 5.4, 15] }}
        gl={{ alpha: true, antialias: true }}
      >
        <Model {...props} label={set} />
      </Canvas>
      {label && <span className="tip">{label} ↗</span>}
    </div>
  );
}
