"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import type { Language, Messages } from "@/data/i18n";
import type { Project } from "@/data/projects";
import { createEarthCanvasTexture, createPlaceholderPatchCanvas } from "@/lib/earth-texture";
import { cn } from "@/lib/utils";

interface Props {
  projects: Project[];
  language: Language;
  t: Messages;
}

interface PatchPlacement {
  lat: number;
  lon: number;
  project: Project;
}

interface HoveredInfo {
  project: Project;
  x: number;
  y: number;
}

const GLOBE_RADIUS = 1.9;
const PATCH_RADIUS = GLOBE_RADIUS + 0.018;
const BORDER_RADIUS = GLOBE_RADIUS + 0.014;
const BASE_SPIN_SPEED = 0.16; // rad/s steady 360° rotation
const DRAG_THRESHOLD_PX = 6;

const PRESET_COORDS: [number, number][] = [
  [28, 0],
  [-28, 45],
  [28, 90],
  [-28, 135],
  [0, 22],
  [28, 180],
  [-28, -135],
  [28, -90],
  [-28, -45],
  [0, -158],
];

function buildPatchPlacements(projects: Project[]): PatchPlacement[] {
  const liveProjects = projects.filter((p) => p.status === "live" && p.screenshot);
  const buildingProjects = projects.filter((p) => p.status !== "live");

  if (projects.length > PRESET_COORDS.length) {
    // Dynamically distribute if more than 10 projects are added in the future
    const count = projects.length;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    return projects.map((project, i) => {
      const t = (i + 0.5) / count;
      const lat = (1 - 2 * t) * 42; // clamp within [-42°, 42°]
      const lon = (((goldenAngle * i * 180) / Math.PI) % 360) - 180;
      return { lat, lon, project };
    });
  }

  const totalSlots = PRESET_COORDS.length;
  const slots: (Project | undefined)[] = new Array(totalSlots).fill(undefined);

  // Place building projects on opposite sides (indices 4 and 9)
  if (buildingProjects.length > 0) {
    const buildingIndices = [4, 9, 2, 7];
    buildingProjects.forEach((proj, bIdx) => {
      const slotIdx = buildingIndices[bIdx % buildingIndices.length];
      slots[slotIdx] = proj;
    });
  }

  // Fill remaining slots with live projects in round-robin
  let liveCursor = 0;
  for (let i = 0; i < totalSlots; i++) {
    if (!slots[i]) {
      if (liveProjects.length > 0) {
        slots[i] = liveProjects[liveCursor % liveProjects.length];
        liveCursor++;
      } else if (projects.length > 0) {
        slots[i] = projects[i % projects.length];
      }
    }
  }

  return PRESET_COORDS.map(([lat, lon], i) => ({
    lat,
    lon,
    project: slots[i]!,
  }));
}

export function ProjectSphere({ projects, language, t }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hovered, setHovered] = useState<HoveredInfo | null>(null);

  const placements = useMemo(() => buildPatchPlacements(projects), [projects]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const disposables: {
      geometries: THREE.BufferGeometry[];
      materials: THREE.Material[];
      textures: THREE.Texture[];
    } = {
      geometries: [],
      materials: [],
      textures: [],
    };

    // Scene & Camera
    const scene = new THREE.Scene();
    const width = container.clientWidth || 560;
    const height = container.clientHeight || 560;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.85);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    // Lighting: top-left key light + soft rim light for clear 3D curvature
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(-4.5, 4.0, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4d4d8, 0.6);
    rimLight.position.set(5.0, -2.0, -3.5);
    scene.add(rimLight);

    // Upright globe group (no diagonal axial tilt) + Spin group (vertical Y-axis)
    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.z = 0;
    tiltGroup.rotation.x = 0;
    scene.add(tiltGroup);

    const spinGroup = new THREE.Group();
    tiltGroup.add(spinGroup);

    // 1. Monochrome 3D Earth Globe
    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 48);
    const earthTex = new THREE.CanvasTexture(createEarthCanvasTexture());
    earthTex.colorSpace = THREE.SRGBColorSpace;
    earthTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.88,
      metalness: 0.08,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    spinGroup.add(earthMesh);
    disposables.geometries.push(earthGeo);
    disposables.textures.push(earthTex);
    disposables.materials.push(earthMat);

    // 2. Faint atmospheric Fresnel rim glow
    const atmosGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.045, 64, 48);
    const atmosMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float rim = 1.0 - max(0.0, dot(vNormal, vViewDir));
          float intensity = pow(rim, 3.2) * 0.16;
          gl_FragColor = vec4(1.0, 1.0, 1.0, intensity);
        }
      `,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    spinGroup.add(atmosMesh);
    disposables.geometries.push(atmosGeo);
    disposables.materials.push(atmosMat);

    // 3. Physically Curved Project Stickers (SphereGeometry patches)
    const textureLoader = new THREE.TextureLoader();
    const loadedScreenshotCache = new Map<string, THREE.Texture>();
    const placeholderTex = new THREE.CanvasTexture(createPlaceholderPatchCanvas());
    placeholderTex.colorSpace = THREE.SRGBColorSpace;
    disposables.textures.push(placeholderTex);

    const patchMetaMap = new Map<
      THREE.Object3D,
      { project: Project; borderMat: THREE.MeshBasicMaterial }
    >();
    const raycastTargets: THREE.Object3D[] = [earthMesh];

    placements.forEach(({ lat, lon, project }) => {
      const isLive = project.status === "live" && Boolean(project.screenshot);

      const thetaCenter = Math.PI / 2 - THREE.MathUtils.degToRad(lat);
      const thetaLength = 0.36;
      const phiLength = (thetaLength * 1.6) / Math.max(0.25, Math.sin(thetaCenter));
      const thetaStart = thetaCenter - thetaLength / 2;
      const phiStart = THREE.MathUtils.degToRad(lon + 180) - phiLength / 2;

      // Crisp 1px-style subtle white border frame behind the curved sticker
      const padTheta = 0.009;
      const padPhi = (padTheta * 1.6) / Math.max(0.25, Math.sin(thetaCenter));
      const borderGeo = new THREE.SphereGeometry(
        BORDER_RADIUS,
        32,
        20,
        phiStart - padPhi,
        phiLength + 2 * padPhi,
        thetaStart - padTheta,
        thetaLength + 2 * padTheta
      );
      const borderMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: isLive ? 0.18 : 0.14,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const borderMesh = new THREE.Mesh(borderGeo, borderMat);
      spinGroup.add(borderMesh);
      disposables.geometries.push(borderGeo);
      disposables.materials.push(borderMat);

      // Curved screenshot patch tightly hugging the globe
      const patchGeo = new THREE.SphereGeometry(
        PATCH_RADIUS,
        32,
        20,
        phiStart,
        phiLength,
        thetaStart,
        thetaLength
      );

      let patchTex: THREE.Texture;
      if (isLive) {
        const cached = loadedScreenshotCache.get(project.screenshot);
        if (cached) {
          patchTex = cached;
        } else {
          patchTex = textureLoader.load(project.screenshot);
          patchTex.colorSpace = THREE.SRGBColorSpace;
          patchTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
          loadedScreenshotCache.set(project.screenshot, patchTex);
          disposables.textures.push(patchTex);
        }
      } else {
        patchTex = placeholderTex;
      }

      const patchMat = new THREE.MeshBasicMaterial({
        map: patchTex,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const patchMesh = new THREE.Mesh(patchGeo, patchMat);
      spinGroup.add(patchMesh);
      disposables.geometries.push(patchGeo);
      disposables.materials.push(patchMat);

      patchMetaMap.set(patchMesh, { project, borderMat });
      raycastTargets.push(patchMesh);
    });

    // Interaction & Animation State
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();

    const state = {
      isDragging: false,
      lastX: 0,
      lastY: 0,
      dragDistance: 0,
      velY: BASE_SPIN_SPEED,
      velX: 0,
      reducedMotion: false,
      activeBorderMat: null as THREE.MeshBasicMaterial | null,
      activeLive: false,
    };

    // Respect prefers-reduced-motion
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotionPref = () => {
      state.reducedMotion = mq.matches;
      if (mq.matches) {
        state.velY = 0;
        state.velX = 0;
      } else if (!state.isDragging) {
        state.velY = BASE_SPIN_SPEED;
      }
    };
    syncMotionPref();
    mq.addEventListener("change", syncMotionPref);

    const pickPatchAt = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;

      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(raycastTargets, false);
      if (hits.length === 0) return null;

      // earthMesh is in raycastTargets; if it's hit first, the patch is behind the globe
      const firstHit = hits[0].object;
      const meta = patchMetaMap.get(firstHit);
      if (!meta) return null;

      return {
        ...meta,
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    const clearHover = () => {
      if (state.activeBorderMat) {
        state.activeBorderMat.opacity = state.activeLive ? 0.18 : 0.14;
        state.activeBorderMat = null;
      }
      setHovered(null);
      renderer.domElement.style.cursor = state.isDragging ? "grabbing" : "grab";
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;

      state.isDragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.dragDistance = 0;
      state.velX = 0;
      state.velY = 0;
      setIsDragging(true);
      clearHover();

      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (state.isDragging) {
        const dx = e.clientX - state.lastX;
        const dy = e.clientY - state.lastY;
        state.lastX = e.clientX;
        state.lastY = e.clientY;
        state.dragDistance += Math.hypot(dx, dy);

        const sensitivity = 0.0055;
        spinGroup.rotation.y += dx * sensitivity;
        tiltGroup.rotation.x = THREE.MathUtils.clamp(
          tiltGroup.rotation.x + dy * sensitivity,
          -0.55,
          0.75
        );

        state.velY = dx * sensitivity * 16;
        state.velX = dy * sensitivity * 16;
        return;
      }

      const hit = pickPatchAt(e.clientX, e.clientY);
      if (!hit) {
        clearHover();
        return;
      }

      if (state.activeBorderMat && state.activeBorderMat !== hit.borderMat) {
        state.activeBorderMat.opacity = state.activeLive ? 0.18 : 0.14;
      }

      const isLive = hit.project.status === "live";
      hit.borderMat.opacity = 0.85;
      state.activeBorderMat = hit.borderMat;
      state.activeLive = isLive;

      renderer.domElement.style.cursor = isLive ? "pointer" : "default";
      setHovered({ project: hit.project, x: hit.x, y: hit.y });
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!state.isDragging) return;
      state.isDragging = false;
      setIsDragging(false);

      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }

      if (state.dragDistance < DRAG_THRESHOLD_PX) {
        const hit = pickPatchAt(e.clientX, e.clientY);
        if (hit && hit.project.status === "live" && hit.project.url) {
          window.open(hit.project.url, "_blank", "noopener,noreferrer");
        }
      }
    };

    const onPointerLeave = () => {
      if (!state.isDragging) {
        clearHover();
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);

    // ResizeObserver for crisp responsive scaling
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Render loop with IntersectionObserver pause when off-screen
    let frameId = 0;
    let lastTime = performance.now();
    let isInView = true;

    const animate = (now: number) => {
      if (!isInView) {
        frameId = 0;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!state.isDragging && !state.reducedMotion) {
        const blend = 1 - Math.exp(-3.0 * dt);
        state.velY += (BASE_SPIN_SPEED - state.velY) * blend;
        state.velX += (0 - state.velX) * blend;

        spinGroup.rotation.y += state.velY * dt;
        tiltGroup.rotation.x = THREE.MathUtils.clamp(
          tiltGroup.rotation.x + state.velX * dt,
          -0.55,
          0.75
        );
        // Gently damp vertical tilt back toward upright (0) after release
        tiltGroup.rotation.x += (0 - tiltGroup.rotation.x) * (1 - Math.exp(-2.2 * dt));
      }

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (!frameId) {
        lastTime = performance.now();
        frameId = requestAnimationFrame(animate);
      }
    };

    const stopLoop = () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        isInView = visible;
        if (visible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    startLoop();

    return () => {
      stopLoop();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      mq.removeEventListener("change", syncMotionPref);

      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);

      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((tex) => tex.dispose());
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [placements]);

  return (
    <div className="flex w-full flex-col items-center">
      <div
        ref={mountRef}
        role="region"
        aria-label={t.sphere.ariaLabel}
        className={cn(
          "relative aspect-square w-full max-w-[640px] touch-none select-none xl:max-w-[680px]",
          isDragging ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        {hovered && (
          <div
            role="tooltip"
            style={{
              left: hovered.x,
              top: hovered.y,
            }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-md border border-white/[0.16] bg-black/95 px-2.5 py-1.5 shadow-xl backdrop-blur-sm"
          >
            <p className="text-xs font-medium leading-tight text-white">
              {hovered.project.name}{" "}
              {hovered.project.status === "live" && (
                <span aria-hidden="true" className="text-muted">
                  ↗
                </span>
              )}
            </p>
            <p className="mt-0.5 font-mono text-[10px] leading-tight text-muted">
              {hovered.project.city[language]}
              {hovered.project.status !== "live" ? ` · ${t.statuses.building}` : ""}
            </p>
          </div>
        )}
      </div>

      <p className="-mt-2 font-mono text-[11px] text-muted/70">{t.sphere.dragHint}</p>
    </div>
  );
}
