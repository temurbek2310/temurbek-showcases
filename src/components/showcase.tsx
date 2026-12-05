"use client";

import { MotionConfig } from "motion/react";

import { LanguageSwitch } from "@/components/language-switch";
import { ProjectGrid } from "@/components/project-grid";
import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";
import { DotPattern } from "@/components/ui/dot-pattern";
import { NumberTicker } from "@/components/ui/number-ticker";
import { messages } from "@/data/i18n";
import { projects } from "@/data/projects";
import { demoHours, siteName, telegramUrl } from "@/data/site";
import { useLanguage } from "@/lib/use-language";

const liveProjects = projects.filter((p) => p.status === "live");
const bestLighthouse = Math.max(...liveProjects.map((p) => p.lighthouse));

const primaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-black transition-colors hover:bg-neutral-200";
const secondaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line px-6 text-sm font-medium transition-colors hover:border-white/30 hover:bg-white/5";

export function Showcase() {
  const [language, setLanguage] = useLanguage();
  const t = messages[language];
  const stats = [
    { value: liveProjects.length, label: t.stats.live },
    { value: bestLighthouse, label: t.stats.lighthouse },
    { value: demoHours, label: t.stats.hours },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <header className="sticky top-0 z-50 border-b border-line bg-black/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
          <a href="#top" className="flex min-w-0 items-center gap-2 text-sm font-semibold tracking-tight">
            <span aria-hidden="true" className="text-xs">▲</span>
            <span className="truncate">{siteName}</span>
          </a>
          <div className="flex items-center gap-6">
            <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
              <a href="#projects" className="hover:text-white">{t.nav.projects}</a>
              <a href="#contact" className="hover:text-white">{t.nav.contact}</a>
            </nav>
            <LanguageSwitch value={language} label={t.nav.language} onChange={setLanguage} />
          </div>
        </div>
      </header>

      <main id="top">
        <section className="relative isolate overflow-hidden border-b border-line">
          <DotPattern
            width={22}
            height={22}
            className="-z-10 text-white/25 mask-[radial-gradient(ellipse_70%_65%_at_50%_40%,#000_10%,transparent_75%)]"
          />
          <div className="mx-auto flex max-w-4xl flex-col items-center px-5 py-24 text-center sm:px-8 sm:py-36">
            <BlurFade delay={0}>
              <p className="rounded-full border border-line bg-black px-3 py-1.5 font-mono text-xs text-muted">
                {t.hero.eyebrow}
              </p>
            </BlurFade>
            <BlurFade delay={0.1}>
              <h1 className="mt-7 text-balance text-4xl font-semibold leading-[1.08] tracking-tighter sm:text-6xl lg:text-7xl">
                {t.hero.title}
              </h1>
            </BlurFade>
            <BlurFade delay={0.2}>
              <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
                {t.hero.subtitle}
              </p>
            </BlurFade>
            <BlurFade delay={0.3} className="mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
              <a href="#projects" className={primaryButton}>{t.hero.primary}</a>
              <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
                {t.hero.secondary}
              </a>
            </BlurFade>
          </div>
        </section>

        <section aria-label={t.stats.label} className="border-b border-line bg-background">
          <dl className="mx-auto grid max-w-6xl divide-y divide-line px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8">
            {stats.map((stat, index) => (
              <BlurFade key={index} delay={0.4 + index * 0.08} className="flex flex-col-reverse items-center gap-2 py-8 text-center sm:py-12">
                <dt className="text-sm text-muted">{stat.label}</dt>
                <dd className="font-mono text-5xl font-medium tracking-tighter">
                  <NumberTicker value={stat.value} delay={0.4} className="tracking-tighter text-foreground dark:text-foreground" />
                </dd>
              </BlurFade>
            ))}
          </dl>
        </section>

        <ProjectGrid language={language} t={t} />

        <section id="contact" aria-labelledby="cta-title" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-20 sm:px-8 sm:pb-28">
          <div className="relative overflow-hidden rounded-2xl border border-line bg-background px-6 py-16 text-center sm:px-12 sm:py-20">
            <h2 id="cta-title" className="mx-auto max-w-2xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {t.cta.title}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-pretty text-muted">{t.cta.text}</p>
            <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={`${primaryButton} mt-8 w-full sm:w-auto`}>
              {t.cta.button} <span aria-hidden="true">↗</span>
            </a>
            <BorderBeam size={140} duration={9} colorFrom="#ffffff" colorTo="rgba(255,255,255,0.35)" className="motion-reduce:hidden" />
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>{t.footer.note}</p>
          <p className="font-mono">© {siteName}</p>
        </div>
      </footer>
    </MotionConfig>
  );
}
