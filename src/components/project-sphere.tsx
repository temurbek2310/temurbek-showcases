"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

import type { Language, Messages } from "@/data/i18n";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

interface Props {
  projects: Project[];
  language: Language;
  t: Messages;
}

interface SpherePoint {
  x: number;
  y: number;
  z: number;
  project: Project;
}

const MIN_NODES = 14;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const BASE_SPIN_SPEED = 0.22; // rad/s steady 360° rotation
const DRAG_THRESHOLD_PX = 6;

function buildSpherePoints(projects: Project[]): SpherePoint[] {
  const count = Math.max(MIN_NODES, projects.length);
  const liveProjects = projects.filter((p) => p.status === "live" && p.screenshot);
  const buildingProjects = projects.filter((p) => p.status !== "live");

  const slots: (Project | undefined)[] = new Array(count).fill(undefined);

  if (projects.length >= count) {
    for (let i = 0; i < count; i++) {
      slots[i] = projects[i];
    }
  } else {
    // Place building projects symmetrically around the sphere
    if (buildingProjects.length > 0) {
      for (let b = 0; b < buildingProjects.length; b++) {
        const idx = Math.min(
          count - 1,
          Math.round(((b + 0.5) * count) / buildingProjects.length)
        );
        // Find nearest empty slot if collision occurs
        let offset = 0;
        while (slots[(idx + offset) % count] !== undefined && offset < count) {
          offset++;
        }
        slots[(idx + offset) % count] = buildingProjects[b];
      }
    }

    // Fill remaining slots with live projects in round-robin
    let liveCursor = 0;
    for (let i = 0; i < count; i++) {
      if (slots[i] === undefined) {
        if (liveProjects.length > 0) {
          slots[i] = liveProjects[liveCursor % liveProjects.length];
          liveCursor++;
        } else {
          slots[i] = projects[i % projects.length];
        }
      }
    }
  }

  return slots.map((project, i) => {
    const y = 1 - ((i + 0.5) / count) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * i;

    return {
      x: Math.cos(theta) * radiusAtY,
      y,
      z: Math.sin(theta) * radiusAtY,
      project: project!,
    };
  });
}

export function ProjectSphere({ projects, language, t }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [radius, setRadius] = useState(148);
  const [isDragging, setIsDragging] = useState(false);

  const points = useMemo(() => buildSpherePoints(projects), [projects]);

  // Mutable animation state kept in refs for 60fps updates without React re-renders
  const animRef = useRef({
    rotX: 0.18,
    rotY: 0,
    velX: 0,
    velY: BASE_SPIN_SPEED,
    isDragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    dragDistance: 0,
    reducedMotion: false,
    radius: 148,
  });

  useEffect(() => {
    animRef.current.radius = radius;
  }, [radius]);

  // Responsive radius based on container size
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateRadius = () => {
      const width = el.clientWidth;
      if (width > 0) {
        // Leave room for card half-width and hover tooltips
        const nextRadius = Math.max(96, Math.min(168, Math.round(width * 0.34)));
        setRadius(nextRadius);
      }
    };

    updateRadius();
    const observer = new ResizeObserver(updateRadius);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      animRef.current.reducedMotion = mq.matches;
      if (mq.matches) {
        animRef.current.velX = 0;
        animRef.current.velY = 0;
      } else if (!animRef.current.isDragging) {
        animRef.current.velY = BASE_SPIN_SPEED;
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Main 3D projection & animation loop
  useEffect(() => {
    let frameId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const state = animRef.current;

      if (!state.isDragging) {
        if (!state.reducedMotion) {
          // Smoothly return angular velocity to steady 360° spin
          const blend = 1 - Math.exp(-3.5 * dt);
          state.velY += (BASE_SPIN_SPEED - state.velY) * blend;
          state.velX += (0 - state.velX) * blend;

          state.rotY += state.velY * dt;
          state.rotX = Math.max(-0.85, Math.min(0.85, state.rotX + state.velX * dt));
        }
      }

      const cosX = Math.cos(state.rotX);
      const sinX = Math.sin(state.rotX);
      const cosY = Math.cos(state.rotY);
      const sinY = Math.sin(state.rotY);

      const r = state.radius;
      const perspective = r * 3.2;

      for (let i = 0; i < points.length; i++) {
        const el = nodeRefs.current[i];
        if (!el) continue;

        const pt = points[i];
        const x0 = pt.x * r;
        const y0 = pt.y * r;
        const z0 = pt.z * r;

        // Rotate around Y axis (yaw)
        const x1 = x0 * cosY - z0 * sinY;
        const z1 = x0 * sinY + z0 * cosY;

        // Rotate around X axis (pitch)
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        const projScale = perspective / (perspective - z2);
        const px = x1 * projScale;
        const py = y2 * projScale;

        // Depth normalized: 0 (back) -> 1 (front)
        const depth = Math.max(0, Math.min(1, (z2 + r) / (2 * r)));
        const scale = 0.56 + 0.5 * depth;
        const opacity = 0.16 + 0.84 * Math.pow(depth, 1.35);

        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(depth * 100));
        el.style.pointerEvents = depth > 0.35 ? "auto" : "none";
      }

      frameId = requestAnimationFrame(renderFrame);
    };

    frameId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(frameId);
  }, [points]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only primary mouse button or touch/pen
    if (e.pointerType === "mouse" && e.button !== 0) return;

    const state = animRef.current;
    state.isDragging = true;
    state.lastPointerX = e.clientX;
    state.lastPointerY = e.clientY;
    state.dragDistance = 0;
    state.velX = 0;
    state.velY = 0;
    setIsDragging(true);

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = animRef.current;
    if (!state.isDragging) return;

    const dx = e.clientX - state.lastPointerX;
    const dy = e.clientY - state.lastPointerY;

    state.lastPointerX = e.clientX;
    state.lastPointerY = e.clientY;
    state.dragDistance += Math.hypot(dx, dy);

    const sensitivity = 0.0065;
    state.rotY += dx * sensitivity;
    state.rotX = Math.max(-0.85, Math.min(0.85, state.rotX + dy * sensitivity));

    // Store instantaneous velocity for smooth release
    state.velY = dx * sensitivity * 18;
    state.velX = dy * sensitivity * 18;
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = animRef.current;
    if (!state.isDragging) return;

    state.isDragging = false;
    setIsDragging(false);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleCardClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (animRef.current.dragDistance >= DRAG_THRESHOLD_PX) {
      e.preventDefault();
    }
  };

  const cardWidth = radius < 125 ? 84 : 112;

  return (
    <div className="flex w-full flex-col items-center">
      <div
        ref={containerRef}
        role="region"
        aria-label={t.sphere.ariaLabel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={cn(
          "relative flex aspect-square w-full max-w-[340px] touch-none select-none items-center justify-center sm:max-w-[440px] lg:max-w-[470px]",
          isDragging ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        {/* Minimalist wireframe sphere backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div
            className="rounded-full border border-white/[0.07]"
            style={{
              width: radius * 2,
              height: radius * 2,
              background:
                "radial-gradient(circle, rgba(255,255,255,0.035) 0%, rgba(255,255,255,0.01) 45%, transparent 72%)",
            }}
          />
          <div
            className="absolute rounded-full border border-white/[0.05]"
            style={{
              width: radius * 2,
              height: Math.round(radius * 0.72),
            }}
          />
          <div
            className="absolute rounded-full border border-white/[0.05]"
            style={{
              width: Math.round(radius * 0.72),
              height: radius * 2,
            }}
          />
          <div className="absolute size-1.5 rounded-full bg-white/25" />
        </div>

        {/* 3D projected nodes */}
        <div className="pointer-events-none absolute inset-0">
          {points.map((pt, index) => {
            const { project } = pt;
            const isLive = project.status === "live" && Boolean(project.screenshot);

            return (
              <div
                key={`${project.slug}-${index}`}
                ref={(el) => {
                  nodeRefs.current[index] = el;
                }}
                className="group/node absolute top-1/2 left-1/2 will-change-transform"
                style={{ width: cardWidth }}
              >
                {isLive ? (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleCardClick}
                    draggable={false}
                    aria-label={`${project.name} — ${project.city[language]} (${t.card.newTab})`}
                    className="relative block aspect-[16/10] w-full overflow-visible rounded-lg border border-white/[0.12] bg-[#0a0a0a] shadow-[0_8px_24px_rgba(0,0,0,0.7)] transition-colors duration-200 hover:border-white/45 focus-visible:border-white"
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[7px]">
                      <Image
                        src={project.screenshot}
                        alt={`${project.name} ${t.card.screenshot}`}
                        fill
                        sizes="120px"
                        draggable={false}
                        className="pointer-events-none select-none object-cover object-top"
                      />
                    </div>

                    {/* Minimalist hover tooltip */}
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/[0.14] bg-black/95 px-2.5 py-1.5 opacity-0 shadow-xl backdrop-blur-sm transition-opacity duration-150 group-hover/node:opacity-100 group-focus-visible/node:opacity-100"
                    >
                      <span className="block text-[11px] font-medium leading-tight text-white">
                        {project.name} <span aria-hidden="true" className="text-muted">↗</span>
                      </span>
                      <span className="mt-0.5 block font-mono text-[10px] leading-tight text-muted">
                        {project.city[language]}
                      </span>
                    </span>
                  </a>
                ) : (
                  <div
                    tabIndex={0}
                    aria-label={`${project.name} — ${project.city[language]} (${t.statuses.building})`}
                    className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-visible rounded-lg border border-dashed border-white/[0.14] bg-black/80 p-2 shadow-[0_8px_24px_rgba(0,0,0,0.6)] transition-colors duration-200 hover:border-white/30 focus-visible:border-white/40"
                  >
                    <div aria-hidden="true" className="flex items-center justify-between">
                      <span className="h-1 w-5 rounded bg-white/15" />
                      <span className="size-1.5 rounded-full bg-amber-400/70" />
                    </div>
                    <div aria-hidden="true" className="space-y-1">
                      <span className="block h-1 w-3/4 rounded bg-white/10" />
                      <span className="block h-1 w-1/2 rounded bg-white/[0.06]" />
                    </div>

                    {/* Minimalist hover tooltip */}
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/[0.14] bg-black/95 px-2.5 py-1.5 opacity-0 shadow-xl backdrop-blur-sm transition-opacity duration-150 group-hover/node:opacity-100 group-focus-visible/node:opacity-100"
                    >
                      <span className="block text-[11px] font-medium leading-tight text-white">
                        {project.name}
                      </span>
                      <span className="mt-0.5 block font-mono text-[10px] leading-tight text-muted">
                        {project.city[language]} · {t.statuses.building}
                      </span>
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-1 font-mono text-[11px] text-muted/70">{t.sphere.dragHint}</p>
    </div>
  );
}
