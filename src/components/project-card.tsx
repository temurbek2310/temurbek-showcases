import Image from "next/image";

import { MagicCard } from "@/components/ui/magic-card";
import type { Language, Messages } from "@/data/i18n";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

interface Props {
  project: Project;
  language: Language;
  t: Messages;
}

function StatusBadge({ project, t }: { project: Project; t: Messages }) {
  const live = project.status === "live";
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] uppercase tracking-wide text-muted">
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", live ? "bg-emerald-400" : "bg-amber-400")} />
      {t.statuses[project.status]}
    </span>
  );
}

function Skeleton({ label }: { label: string }) {
  return (
    <div className="relative flex h-full flex-col gap-3 p-6">
      <div aria-hidden="true" className="flex animate-pulse flex-1 flex-col gap-3">
        <div className="h-3 w-1/4 rounded bg-white/[0.07]" />
        <div className="mt-4 h-7 w-3/4 rounded bg-white/[0.07]" />
        <div className="h-3 w-1/2 rounded bg-white/[0.05]" />
        <div className="mt-auto grid grid-cols-3 gap-3">
          <div className="h-14 rounded bg-white/[0.05]" />
          <div className="h-14 rounded bg-white/[0.05]" />
          <div className="h-14 rounded bg-white/[0.05]" />
        </div>
      </div>
      <span className="absolute inset-0 m-auto h-fit w-fit rounded-full border border-line bg-black px-3 py-1.5 font-mono text-xs text-muted">
        {label}
      </span>
    </div>
  );
}

export function ProjectCard({ project, language, t }: Props) {
  const live = project.status === "live";
  const body = (
    <div className="flex h-full flex-col">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-[#0f0f0f]">
        {live && project.screenshot ? (
          <Image
            src={project.screenshot}
            alt={`${project.name} ${t.card.screenshot}`}
            fill
            sizes="(min-width: 1152px) 552px, (min-width: 768px) 50vw, 100vw"
            className="object-cover object-top transition-transform duration-500 group-hover/card:scale-[1.02] motion-reduce:transform-none"
          />
        ) : (
          <Skeleton label={t.card.soon} />
        )}
      </div>
      <div className={cn("flex flex-1 flex-col gap-3 p-5 sm:p-6", !live && "opacity-70")}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold tracking-tight">{project.name}</h3>
            <p className="mt-0.5 text-sm text-muted">
              {project.city[language]} · {t.categories[project.category]}
            </p>
          </div>
          <StatusBadge project={project} t={t} />
        </div>
        <p className="text-sm leading-relaxed text-muted">{project.description[language]}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 font-mono text-xs">
          <span className="text-muted">
            Lighthouse{" "}
            <span className={cn("ml-1 text-sm", live ? "text-emerald-400" : "text-muted")}>
              {live ? project.lighthouse : "—"}
            </span>
          </span>
          {live && (
            <span className="text-foreground">
              {t.card.open} <span aria-hidden="true">↗</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );

  if (!live) {
    return <article className="h-full overflow-hidden rounded-xl border border-dashed border-line bg-background">{body}</article>;
  }

  return (
    <article className="h-full rounded-xl border border-line">
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group/card block h-full rounded-[11px]"
      >
        <MagicCard
          className="h-full [&>div:last-child]:h-full"
          gradientSize={260}
          gradientColor="#1f1f1f"
          gradientFrom="rgba(255,255,255,0.55)"
          gradientTo="rgba(255,255,255,0.15)"
        >
          {body}
        </MagicCard>
        <span className="sr-only">({t.card.newTab})</span>
      </a>
    </article>
  );
}
