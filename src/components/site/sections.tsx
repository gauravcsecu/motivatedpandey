import Link from "next/link";
import type { ReactNode } from "react";
import { getAchievements, getExperiences, getInterests, getSkills } from "@/lib/content";
import type { Profile, Section, Settings, SocialLink } from "@/lib/types";
import { mediaUrl } from "@/lib/media";
import { ContactForm } from "./contact-form";
import { Marquee } from "./marquee";
import { Reveal } from "./reveal";
import { ScrollStory, type Scene } from "./scroll-story";
import { MediaImage } from "./media-image";
import { SocialIcon } from "./social-icon";
import { Paragraphs, t } from "./text";

type Ctx = { settings: Settings; profile: Profile | null; social: SocialLink[]; isFirst: boolean };

const bgClass: Record<Section["background"], string> = {
  default: "",
  muted: "bg-muted",
  card: "",
  accent: "bg-accent/10",
};

function Shell({ section, children, narrow = false }: { section: Section; children: ReactNode; narrow?: boolean }) {
  return (
    <section id={`s-${section.id.slice(0, 8)}`} className={`py-16 sm:py-24 ${bgClass[section.background] ?? ""}`}>
      <div className={`container-page ${narrow ? "max-w-3xl" : ""}`}><Reveal>{children}</Reveal></div>
    </section>
  );
}

function Heading({ section, as = "h2", center = false }: { section: Section; as?: "h1" | "h2"; center?: boolean }) {
  const H = as;
  if (!section.eyebrow && !section.heading && !section.subheading) return null;
  return (
    <div className={`mb-10 ${center ? "text-center" : ""}`}>
      {section.eyebrow && <p className="eyebrow">{section.eyebrow}</p>}
      {section.heading && <H className={`${as === "h1" ? "h-display" : "h-section"} mt-3`}>{section.heading}</H>}
      {section.subheading && <p className={`prose-body mt-4 max-w-2xl ${center ? "mx-auto" : ""}`}>{section.subheading}</p>}
    </div>
  );
}

function Cta({ section, variant = "primary" }: { section: Section; variant?: "primary" | "ghost" }) {
  if (!section.cta_label || !section.cta_href) return null;
  return (
    <Link href={section.cta_href} className={variant === "primary" ? "btn-primary" : "btn-ghost"}>
      {section.cta_label} <span aria-hidden>→</span>
    </Link>
  );
}

/* ---------- individual section types ---------- */

function Hero({ section, ctx }: { section: Section; ctx: Ctx }) {
  const p = ctx.profile;
  return (
    <section className="relative overflow-hidden">
      <div className="container-page grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:py-28">
        <div>
          {section.eyebrow && <p className="eyebrow">{section.eyebrow}</p>}
          <h1 className="h-display mt-4">{section.heading || p?.full_name || "Gaurav Pandey"}</h1>
          {(section.subheading || p?.tagline) && (
            <p className="mt-6 max-w-xl font-serif text-xl italic leading-relaxed text-ink sm:text-2xl">
              {section.subheading || p?.tagline}
            </p>
          )}
          <Paragraphs text={section.body || p?.short_intro} className="prose-body mt-6 max-w-xl" />
          <div className="mt-8 flex flex-wrap gap-3">
            <Cta section={section} />
            {ctx.social.length > 0 && (
              <ul className="flex items-center gap-2" aria-label="Social links">
                {ctx.social.map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer me" aria-label={s.label}
                       className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card text-ink-soft hover:border-accent hover:text-accent">
                      <SocialIcon platform={s.platform} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
          <div aria-hidden className="absolute -inset-3 -z-10 rotate-2 rounded-[2rem] bg-accent/15" />
          <MediaImage
            media={section.image ?? p?.photo}
            fallbackKind="portrait"
            fallbackLabel="Portrait illustration"
            className="aspect-[4/5] w-full rounded-[1.75rem] border border-line shadow-soft"
            sizes="(min-width: 1024px) 40vw, 90vw"
            priority
          />
        </div>
      </div>
    </section>
  );
}

function QuickLinks({ section }: { section: Section }) {
  return (
    <Shell section={section}>
      <Heading section={section} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {section.blocks.map((b) => (
          <li key={b.id}>
            <Link href={b.link_href || "#"} className="card group block h-full p-6 transition-transform hover:-translate-y-0.5">
              <p className="font-serif text-xl group-hover:text-accent">
                {b.heading} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
              </p>
              {b.body && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{b.body}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

function TextSection({ section, ctx }: { section: Section; ctx: Ctx }) {
  return (
    <Shell section={section} narrow>
      <Heading section={section} as={ctx.isFirst ? "h1" : "h2"} />
      <Paragraphs text={section.body} className="prose-body -mt-4" />
      {section.cta_label && <div className="mt-8"><Cta section={section} variant="ghost" /></div>}
    </Shell>
  );
}

function Quote({ section }: { section: Section }) {
  return (
    <Shell section={section} narrow>
      <figure className="text-center">
        <span aria-hidden className="font-serif text-6xl leading-none text-accent">“</span>
        <blockquote className="font-serif text-2xl leading-snug sm:text-3xl">{section.body || section.heading}</blockquote>
        {section.subheading && <figcaption className="mt-6 text-sm uppercase tracking-[0.2em] text-ink-soft">— {section.subheading}</figcaption>}
      </figure>
    </Shell>
  );
}

function StoryBlocks({ section }: { section: Section }) {
  return (
    <Shell section={section}>
      <Heading section={section} />
      <ol className="relative space-y-6 border-l border-line pl-6 sm:pl-10">
        {section.blocks.map((b) =>
          b.block_type === "quote" ? (
            <li key={b.id} className="py-4">
              <blockquote className="font-serif text-2xl italic text-accent">“{b.body}”</blockquote>
              {b.attribution && <p className="mt-2 text-sm text-ink-soft">— {b.attribution}</p>}
            </li>
          ) : (
            <li key={b.id} className="card relative grid gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto]">
              <span aria-hidden className="absolute -left-[31px] top-8 h-3 w-3 rounded-full border-2 border-bg bg-accent sm:-left-[47px]" />
              <div>
                {b.heading && <h3 className="font-serif text-2xl">{b.heading}</h3>}
                <Paragraphs text={b.body} className="mt-3 text-ink-soft leading-relaxed" />
              </div>
              {b.image && (
                <MediaImage media={b.image} className="aspect-[4/3] w-full rounded-xl md:w-56" sizes="(min-width: 768px) 224px, 100vw" />
              )}
            </li>
          ),
        )}
      </ol>
    </Shell>
  );
}

function ImageText({ section }: { section: Section }) {
  return (
    <Shell section={section}>
      <div className="grid items-center gap-10 md:grid-cols-2">
        <MediaImage media={section.image} className="aspect-[4/3] w-full rounded-2xl border border-line" />
        <div>
          <Heading section={section} />
          <Paragraphs text={section.body} className="prose-body -mt-4" />
          {section.cta_label && <div className="mt-8"><Cta section={section} variant="ghost" /></div>}
        </div>
      </div>
    </Shell>
  );
}

async function Timeline({ section, ctx }: { section: Section; ctx: Ctx }) {
  const items = await getExperiences();
  return (
    <Shell section={section}>
      <Heading section={section} />
      {items.length === 0 ? (
        <p className="text-ink-soft">{t(ctx.settings, "career.empty")}</p>
      ) : (
        <ol className="relative space-y-8 border-l border-line pl-6 sm:pl-10">
          {items.map((e) => (
            <li key={e.id} className="relative">
              <span aria-hidden className="absolute -left-[31px] top-2 h-3 w-3 rounded-full border-2 border-bg bg-accent sm:-left-[47px]" />
              <p className="eyebrow">{t(ctx.settings, `career.kind.${e.kind}`, e.kind)}{e.period_label ? ` · ${e.period_label}` : ""}</p>
              <h3 className="mt-2 font-serif text-2xl">{e.title}</h3>
              {e.organization && <p className="mt-1 text-ink">{e.organization}</p>}
              <Paragraphs text={e.description} className="mt-3 max-w-2xl text-ink-soft leading-relaxed" />
            </li>
          ))}
        </ol>
      )}
    </Shell>
  );
}

async function Achievements({ section, ctx }: { section: Section; ctx: Ctx }) {
  const items = await getAchievements();
  return (
    <Shell section={section}>
      <Heading section={section} />
      {items.length === 0 ? (
        <p className="text-ink-soft">{t(ctx.settings, "achievements.empty")}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((a) => (
            <li key={a.id} className="card p-6">
              <p className="eyebrow">{t(ctx.settings, `achievements.cat.${a.category}`, a.category)}{a.date_label ? ` · ${a.date_label}` : ""}</p>
              <h3 className="mt-2 font-serif text-xl">{a.title}</h3>
              <Paragraphs text={a.description} className="mt-2 text-sm text-ink-soft leading-relaxed" />
              {a.link_url && (
                <a href={a.link_url} target="_blank" rel="noopener noreferrer" className="link-accent mt-3 inline-block text-sm">
                  {t(ctx.settings, "common.read_more", "Read more")}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}

async function Skills({ section }: { section: Section }) {
  const cats = await getSkills();
  return (
    <Shell section={section}>
      <Heading section={section} />
      <div className="grid gap-6 md:grid-cols-2">
        {cats.map((c) => (
          <div key={c.id} className="card p-6 sm:p-8">
            <h3 className="font-serif text-2xl">{c.name}</h3>
            {c.description && <p className="mt-2 text-sm text-ink-soft">{c.description}</p>}
            <ul className="mt-5 space-y-3">
              {c.skills.map((s) => (
                <li key={s.id}>
                  <span className="inline-block rounded-full border border-line bg-bg px-3 py-1 text-sm">{s.name}</span>
                  {s.experience_note && <p className="mt-1.5 pl-1 text-sm leading-relaxed text-ink-soft">{s.experience_note}</p>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Shell>
  );
}

async function Interests({ section, ctx }: { section: Section; ctx: Ctx }) {
  const items = await getInterests();
  return (
    <Shell section={section}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading section={section} />
        {section.cta_label && <div className="mb-10"><Cta section={section} variant="ghost" /></div>}
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i) => (
          <li key={i.id}>
            <Link href={`/human-side/${i.slug}`} className="card group block h-full overflow-hidden">
              <MediaImage media={i.image} fallbackKind={i.slug} fallbackLabel={`${i.title} illustration`}
                className="aspect-[3/2] w-full" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
              <div className="p-6">
                <h3 className="font-serif text-xl group-hover:text-accent">{i.title}</h3>
                {i.summary && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{i.summary}</p>}
                <p className="mt-4 text-sm text-accent">{t(ctx.settings, "common.read_more", "Read more")} →</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

function Social({ section, ctx }: { section: Section; ctx: Ctx }) {
  if (ctx.social.length === 0) return null;
  return (
    <Shell section={section}>
      <Heading section={section} />
      <ul className="flex flex-wrap gap-3">
        {ctx.social.map((s) => (
          <li key={s.id}>
            <a href={s.url} target="_blank" rel="noopener noreferrer me" className="btn-ghost">
              <SocialIcon platform={s.platform} className="h-4 w-4" /> {s.label}
            </a>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

function ContactSection({ section, ctx }: { section: Section; ctx: Ctx }) {
  const s = ctx.settings;
  return (
    <Shell section={section} narrow>
      <Heading section={section} as={ctx.isFirst ? "h1" : "h2"} />
      <Paragraphs text={section.body} className="prose-body -mt-4 mb-10" />
      <ContactForm
        labels={{
          name: t(s, "contact.name_label", "Name"),
          email: t(s, "contact.email_label", "Email"),
          message: t(s, "contact.message_label", "Message"),
          modeLabel: t(s, "contact.mode_label", "How would you like to send this?"),
          modeNamed: t(s, "contact.mode_named", "With my name"),
          modeAnonymous: t(s, "contact.mode_anonymous", "Anonymously"),
          anonymousNote: t(s, "contact.anonymous_note", "Your name and email won't be asked for or stored."),
          submit: t(s, "contact.submit_label", "Send"),
          sending: t(s, "contact.sending_label", "Sending…"),
          success: t(s, "contact.success", "Thank you."),
          error: t(s, "contact.error", "Something went wrong."),
          privacy: t(s, "contact.privacy"),
        }}
      />
    </Shell>
  );
}

function CtaSection({ section }: { section: Section }) {
  return (
    <section className="py-16 sm:py-24">
      <div className="container-page">
        <div className="card flex flex-col items-start gap-6 p-8 sm:p-12 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            {section.heading && <h2 className="h-section">{section.heading}</h2>}
            <Paragraphs text={section.body} className="prose-body mt-3" />
          </div>
          <Cta section={section} />
        </div>
      </div>
    </section>
  );
}

const MOTIONS = new Set(["stand", "fall", "lie", "recline", "sit", "spin_sit", "peek", "slide"]);

function StorySection({ section }: { section: Section }) {
  const scenes: Scene[] = section.blocks
    .filter((b) => b.visible !== false)
    .map((b) => {
      const url = mediaUrl(b.image);
      return {
        id: b.id,
        motion: (MOTIONS.has(b.motion ?? "") ? b.motion : "stand") as Scene["motion"],
        eyebrow: b.eyebrow ?? null,
        heading: b.heading,
        body: b.body,
        band: b.attribution,
        ctaLabel: b.cta_label ?? null,
        ctaHref: b.link_href,
        image: b.image && url ? { url, alt: b.image.alt_text, width: b.image.width ?? 800, height: b.image.height ?? 1600 } : null,
      };
    });
  return <ScrollStory scenes={scenes} />;
}

export function SectionRenderer({ sections, ctx }: { sections: Section[]; ctx: Omit<Ctx, "isFirst"> }) {
  return (
    <>
      {sections.map((section, idx) => {
        const c = { ...ctx, isFirst: idx === 0 };
        switch (section.section_type) {
          case "hero": return <Hero key={section.id} section={section} ctx={c} />;
          case "quick_links": return <QuickLinks key={section.id} section={section} />;
          case "text": return <TextSection key={section.id} section={section} ctx={c} />;
          case "quote": return <Quote key={section.id} section={section} />;
          case "story_blocks": return <StoryBlocks key={section.id} section={section} />;
          case "image_text": return <ImageText key={section.id} section={section} />;
          case "timeline": return <Timeline key={section.id} section={section} ctx={c} />;
          case "achievements": return <Achievements key={section.id} section={section} ctx={c} />;
          case "skills": return <Skills key={section.id} section={section} />;
          case "interests": return <Interests key={section.id} section={section} ctx={c} />;
          case "social": return <Social key={section.id} section={section} ctx={c} />;
          case "contact_form": return <ContactSection key={section.id} section={section} ctx={c} />;
          case "cta": return <CtaSection key={section.id} section={section} />;
          case "scroll_story": return <StorySection key={section.id} section={section} />;
          case "marquee": return <Marquee key={section.id} text={section.heading || ""} tone={section.background === "accent" ? "accent" : "ink"} />;
          default: return null;
        }
      })}
    </>
  );
}
