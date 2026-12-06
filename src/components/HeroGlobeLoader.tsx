"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import type { Language, Messages } from "@/data/i18n";
import type { Project } from "@/data/projects";

interface Props {
  projects: Project[];
  language: Language;
  t: Messages;
}

const GLOBE_CONTAINER_CLASS =
  "relative flex aspect-square w-full max-w-[350px] items-center justify-center sm:max-w-[480px] lg:h-[620px] lg:w-[620px] lg:max-w-none xl:h-[660px] xl:w-[660px]";

function GlobePlaceholder({ dragHint }: { dragHint: string }) {
  return (
    <div className="flex w-full flex-col items-center">
      <div className={GLOBE_CONTAINER_CLASS} aria-hidden="true">
        <div className="h-[84%] w-[84%] rounded-full border border-white/10 bg-zinc-950/60" />
      </div>
      <p aria-hidden="true" className="-mt-2 font-mono text-[11px] text-transparent select-none">
        {dragHint}
      </p>
    </div>
  );
}

const DynamicProjectSphere = dynamic(
  () => import("@/components/project-sphere").then((mod) => mod.ProjectSphere),
  {
    ssr: false,
    loading: () => <GlobePlaceholder dragHint={"\u00A0"} />,
  }
);

export function HeroGlobeLoader({ projects, language, t }: Props) {
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const mount = () => setShouldMount(true);

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(mount, { timeout: 600 });
    } else {
      timerId = setTimeout(mount, 250);
    }

    return () => {
      if (idleId !== null && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        clearTimeout(timerId);
      }
    };
  }, []);

  if (!shouldMount) {
    return <GlobePlaceholder dragHint={t.sphere.dragHint} />;
  }

  return <DynamicProjectSphere projects={projects} language={language} t={t} />;
}
