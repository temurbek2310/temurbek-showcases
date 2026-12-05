"use client";

import { useState } from "react";

import { ProjectCard } from "@/components/project-card";
import { BlurFade } from "@/components/ui/blur-fade";
import type { Language, Messages } from "@/data/i18n";
import { categories, projects, statuses, type Category, type Status } from "@/data/projects";
import { cn } from "@/lib/utils";

interface FilterRowProps<T extends string> {
  label: string;
  value: T | "all";
  options: readonly (T | "all")[];
  text: (option: T | "all") => string;
  onChange: (option: T | "all") => void;
}

function FilterRow<T extends string>({ label, value, options, text, onChange }: FilterRowProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <span className="w-28 shrink-0 font-mono text-xs uppercase tracking-wider text-muted">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={cn(
              "h-10 cursor-pointer rounded-full border px-4 text-sm transition-colors sm:h-9",
              value === option
                ? "border-white bg-white text-black"
                : "border-line text-muted hover:border-white/30 hover:text-white",
            )}
          >
            {text(option)}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProjectGrid({ language, t }: { language: Language; t: Messages }) {
  const [category, setCategory] = useState<Category | "all">("all");
  const [status, setStatus] = useState<Status | "all">("all");
  const visible = projects.filter(
    (p) => (category === "all" || p.category === category) && (status === "all" || p.status === status),
  );

  return (
    <section id="projects" aria-labelledby="projects-title" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="projects-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {t.projects.title}
        </h2>
        <p aria-live="polite" className="font-mono text-xs text-muted">
          {visible.length} {t.projects.count}
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4 border-y border-line py-5">
        <FilterRow
          label={t.filters.category}
          value={category}
          options={["all", ...categories]}
          text={(o) => (o === "all" ? t.filters.all : t.categories[o])}
          onChange={setCategory}
        />
        <FilterRow
          label={t.filters.status}
          value={status}
          options={["all", ...statuses]}
          text={(o) => (o === "all" ? t.filters.all : t.statuses[o])}
          onChange={setStatus}
        />
      </div>

      {visible.length > 0 ? (
        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {visible.map((project, index) => (
            <li key={project.slug}>
              <BlurFade className="h-full" delay={index * 0.08} direction="up" inView>
                <ProjectCard project={project} language={language} t={t} />
              </BlurFade>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 flex flex-col items-center gap-4 rounded-xl border border-dashed border-line px-6 py-16 text-center">
          <p className="text-muted">{t.projects.empty}</p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setStatus("all");
            }}
            className="h-10 cursor-pointer rounded-full border border-line px-4 text-sm hover:border-white/30"
          >
            {t.projects.reset}
          </button>
        </div>
      )}
    </section>
  );
}
