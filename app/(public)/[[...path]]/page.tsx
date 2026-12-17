import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Layers,
  Globe,
  CodeXml,
  Database,
  ShoppingCart,
  PanelsTopLeft,
  BrainCircuit,
  Wrench,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { read, one, photo, contactEmail } from "@/lib/public";
import { nav, lines, type Kind, type Row } from "@/lib/forms";
import Hero from "@/components/hero";
import {
  Filter,
  Credential,
  ProjectCard,
  Skill,
  Gallery,
  DocumentView,
} from "@/components/cards";
import { Socials, Action } from "@/components/brand";
import Contact from "@/components/contact";
type Props = { params: Promise<{ path?: string[] }> };
const icons = {
  Layers,
  Globe,
  Code: CodeXml,
  Database,
  Cart: ShoppingCart,
  Panels: PanelsTopLeft,
  Brain: BrainCircuit,
  Wrench,
};
const getProject = async (slug: string) =>
  (await read("project")).find((p) => p.slug === slug);
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = (await params).path || [],
    route = "/" + path.join("/");
  const [settings, site, profile, project] = await Promise.all([
    read("seoSettings"),
    one("siteSettings"),
    one("personalProfile"),
    path[0] === "projects" && path[1] ? getProject(path[1]) : undefined,
  ]);
  const seo = settings.find((x) => x.page === route),
    base = settings.find((x) => x.page === "/");
  const name = site?.title || profile?.title || "Portfolio";
  const title =
    seo?.title ||
    [project?.title || nav.find(([, h]) => h === route)?.[0], name]
      .filter(Boolean)
      .join(" | ");
  const description =
    seo?.description ||
    project?.description?.slice(0, 170) ||
    base?.description ||
    profile?.intro;
  const image = seo?.image || lines(project?.gallery)[0] || base?.image;
  const url = seo?.canonical || route;
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL!),
    title,
    description,
    alternates: { canonical: url },
    robots: { index: seo?.indexable ?? base?.indexable ?? true, follow: true },
    icons: site?.iconImage ? { icon: site.iconImage } : undefined,
    openGraph: { title, description, url, images: image ? [image] : [] },
  };
}
function Structured({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...data,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
function Header({ title, label }: { title: string; label: string }) {
  return (
    <div className="pageHead">
      <div className="eyebrow">{label}</div>
      <h1>
        {title}
        <span>.</span>
      </h1>
    </div>
  );
}
function Heading({
  title,
  href,
  label,
}: {
  title: string;
  href: string;
  label: string;
}) {
  return (
    <div className="heading" data-enter>
      <div>
        <div className="eyebrow">{label}</div>
        <h2>{title}</h2>
      </div>
      <Link className="textLink" href={href}>
        View all <ArrowUpRight size={18} />
      </Link>
    </div>
  );
}
function Portrait({ p }: { p?: Row }) {
  return p?.image ? (
    <div className="portrait" data-enter>
      <Image
        src={p.image}
        width={1200}
        height={1200}
        alt={p.alt || p.title}
        unoptimized
      />
    </div>
  ) : null;
}
function Timeline({ items }: { items: Row[] }) {
  return (
    <ol className="timeline">
      {items.map((x) => (
        <li key={x.id} data-enter>
          <div>
            {x.duration || [x.start, x.end].filter(Boolean).join(" – ")}
            {x.current && <small>Currently working</small>}
            {x.stage && <small>{x.stage}</small>}
          </div>
          <div>
            <h3>{x.title}</h3>
            {x.specialization && <p>{x.specialization}</p>}
            <strong>{x.institution || x.company}</strong>
            {x.description && <p>{x.description}</p>}
            {x.current && x.end && /^\d{4}-\d{2}-\d{2}$/.test(x.end) && (
              <p>
                Scheduled through{" "}
                {new Date(x.end + "T00:00:00Z").toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC",
                })}
              </p>
            )}
          </div>
          <span>
            {x.mode || [x.scoreType, x.score].filter(Boolean).join(" ")}
          </span>
        </li>
      ))}
    </ol>
  );
}
function Services({ items }: { items: Row[] }) {
  return (
    <div className="serviceGrid">
      {items.map((x, i) => {
        const Icon = icons[x.icon as keyof typeof icons] || CodeXml;
        return (
          <article className="service tilt" key={x.id} data-enter>
            <div className="footrow">
              <Icon size={32} strokeWidth={1.4} />
              <small>{String(i + 1).padStart(2, "0")}</small>
            </div>
            <h3>{x.title}</h3>
            <p>{x.description}</p>
            <Link className="textLink" href={"/contact?service=" + x.id}>
              Get in touch <ArrowUpRight size={16} />
            </Link>
          </article>
        );
      })}
    </div>
  );
}
function List({ label, content }: { label: string; content?: string }) {
  return content ? (
    <section className="detailGroup" data-enter>
      <h2>{label}</h2>
      <ul>
        {lines(content).map((v, i) => (
          <li key={i}>{v}</li>
        ))}
      </ul>
    </section>
  ) : null;
}
async function Home() {
  const [
    profile,
    site,
    home,
    portrait,
    closeup,
    work,
    socials,
    projects,
    skills,
    experience,
    services,
    certs,
    awards,
  ] = await Promise.all([
    one("personalProfile"),
    one("siteSettings"),
    one("homepageContent"),
    photo("hero"),
    photo("closeup"),
    photo("work"),
    read("socialLink"),
    read("project"),
    read("skill"),
    read("experience"),
    read("service"),
    read("certificate"),
    read("achievement"),
  ]);
  const counts = {
    Projects: projects,
    Internships: experience,
    Services: services,
    Certifications: certs,
    Achievements: awards,
  };
  const show = (section: string) => !lines(home?.hidden).includes(section);
  const selected = skills.filter((s) => s.featured);
  return (
    <>
      <Structured
        data={{
          "@type": "Person",
          name: profile?.title,
          jobTitle: profile?.designation,
          image: closeup?.image,
          url: process.env.NEXT_PUBLIC_SITE_URL,
          sameAs: socials.map((s) => s.url),
        }}
      />
      <Hero
        {...{ profile, home, portrait, closeup, socials }}
        intro={site?.introEnabled}
      />
      <div className="wrap" id="explore">
        {show("about") && (
          <section className="block split">
            <Portrait p={work} />
            <div data-enter>
              <div className="eyebrow">About me</div>
              <h2>Computer Engineering Student</h2>
              <p>{home?.supporting || profile?.intro}</p>
              <Action href="/about">Explore About Me</Action>
            </div>
          </section>
        )}
        {show("highlights") && (
          <div className="highlights">
            {Object.entries(counts).map(([name, items]) => (
              <Link
                key={name}
                href={
                  "/" +
                  (name === "Internships" ? "experience" : name.toLowerCase())
                }
              >
                <b data-count={items.length}>
                  {String(items.length).padStart(2, "0")}
                </b>
                {name}
              </Link>
            ))}
          </div>
        )}
        {show("projects") && (
          <section className="block">
            <Heading
              title="Featured projects"
              label="Selected work"
              href="/projects"
            />
            {projects
              .filter((x) => x.featured)
              .map((item) => (
                <ProjectCard key={item.id} item={item} />
              ))}
          </section>
        )}
        {show("skills") && (
          <section className="block">
            <Heading
              title="Technical skills"
              label="Development toolkit"
              href="/skills"
            />
            <div className="marquee" tabIndex={0}>
              {[0, 1].map((i) => (
                <div key={i} aria-hidden={i === 1}>
                  {selected.map((item) => (
                    <Skill key={item.id} item={item} />
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}
        {show("experience") && (
          <section className="block">
            <Heading
              label="Internships"
              title="Experience"
              href="/experience"
            />
            <Timeline items={experience} />
          </section>
        )}
        {show("services") && (
          <section className="block">
            <Heading title="Services" label="What I do" href="/services" />
            <Services items={services} />
          </section>
        )}
        {show("recognition") && (
          <section className="block">
            <Heading
              label="Certificates & achievements"
              title="Recognition"
              href="/certifications"
            />
            <div className="certifications">
              {[...awards, ...certs]
                .filter((x) => x.featured)
                .map((item) => (
                  <Credential key={item.id} item={item} />
                ))}
            </div>
            <Action href="/achievements" secondary>
              All achievements
            </Action>
          </section>
        )}
        {show("contact") && (
          <section className="closing" data-enter>
            <h2>
              Let’s Build Something <em>Meaningful.</em>
            </h2>
            <div className="actions">
              <Action href="/contact">Contact me</Action>
              <Socials items={socials} />
            </div>
          </section>
        )}
      </div>
    </>
  );
}
async function Project({ slug }: { slug: string }) {
  const items = await read("project"),
    item = items.find((p) => p.slug === slug);
  if (!item) notFound();
  const idx = items.indexOf(item),
    prev = items[(idx + items.length - 1) % items.length],
    next = items[(idx + 1) % items.length];
  return (
    <div className="wrap inner">
      <Structured
        data={{
          "@type": ["mealbook", "fitpulse", "dynamic-website-portal"].includes(
            slug,
          )
            ? ["CreativeWork", "SoftwareApplication"]
            : "CreativeWork",
          name: item.title,
          description: item.description,
          url: item.url,
        }}
      />
      <Header label={item.category || "Project"} title={item.title} />
      {item.subtitle && <h2>{item.subtitle}</h2>}
      <Gallery item={item} />
      <div className="projectInfo">
        <aside>
          {item.image && (
            <Image src={item.image} alt={item.title} width={180} height={95} />
          )}
          <p>
            {[item.industry, item.role, item.stage].filter(Boolean).join(" · ")}
          </p>
          <div className="actions">
            {item.url && <Action href={item.url}>Visit Website</Action>}
            {item.github && (
              <Action href={item.github} secondary>
                GitHub
              </Action>
            )}
          </div>
        </aside>
        <div>
          <p>{item.description}</p>
          <List label="Technology" content={item.technologies} />
          <List label="Features" content={item.features} />
          <List label="Platform offerings" content={item.offerings} />
          <List label="Challenges" content={item.challenges} />
          <List label="Solutions" content={item.solutions} />
        </div>
      </div>
      {items.length > 1 && (
        <>
          <h2>Related projects</h2>
          <div className="related">
            <Link href={"/projects/" + prev.slug}>
              <ArrowLeft /> {prev.title}
            </Link>
            <Link href={"/projects/" + next.slug}>
              {next.title} <ArrowRight />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
export default async function Page({ params }: Props) {
  const path = (await params).path || [];
  if (!path.length) return <Home />;
  const [page, slug] = path;
  if (path.length === 2 && page === "projects") return <Project slug={slug} />;
  const index = nav.findIndex(([, href]) => href === "/" + page);
  if (index < 0 || path.length > 1) notFound();
  const [p, socials] = await Promise.all([
    one("personalProfile"),
    read("socialLink"),
  ]);
  const filterMap: Record<string, Kind> = {
    skills: "skill",
    projects: "project",
    certifications: "certificate",
    achievements: "achievement",
  };
  const titles: Record<string, string> = {
    about: "About me",
    skills: "Technical skills",
    experience: "Professional experience",
    contact: "Get in touch",
  };
  const head =
    (page === "about" ? (await one("aboutContent"))?.title : undefined) ||
    titles[page] ||
    nav[index][0];
  let content;
  if (["projects", "certifications", "achievements", "skills"].includes(page)) {
    content = (
      <Filter
        items={await read(filterMap[page])}
        mode={page as "projects" | "skills" | "certifications" | "achievements"}
      />
    );
  } else if (page === "about") {
    const about = await one("aboutContent"),
      skills = await read("skill");
    content = (
      <>
        <div className="split about">
          <Portrait
            p={
              about?.image
                ? { ...about, alt: about.title }
                : await photo("about")
            }
          />
          <div>
            <p className="lead">{about?.body}</p>
            <List label="Development philosophy" content={about?.philosophy} />
            <List label="Career objective" content={p?.objective} />
            <div className="actions">
              <Action href="/resume">View Resume</Action>
              <Socials items={socials} />
            </div>
          </div>
        </div>
        <div className="aboutLists">
          <List label="Interests" content={about?.interests} />
          <List
            label="Technical strengths"
            content={skills
              .filter((x) => x.featured)
              .map((x) => x.title)
              .join("\n")}
          />
          <List
            label="Soft skills"
            content={skills
              .filter((x) => x.category === "Soft Skills")
              .map((x) => x.title)
              .join("\n")}
          />
        </div>
        <h2>Professional journey</h2>
        <Timeline items={await read("experience")} />
      </>
    );
  } else if (page === "education" || page === "experience")
    content = <Timeline items={await read(page)} />;
  else if (page === "services")
    content = <Services items={await read("service")} />;
  else if (page === "contact") {
    const email = await contactEmail();
    content = (
      <div className="split contact">
        <div>
          <Portrait p={await photo("contact")} />
          <Socials items={socials} />
          {email && <a href={"mailto:" + email}>{email}</a>}
        </div>
        <Contact services={await read("service")} />
      </div>
    );
  } else if (page === "resume") {
    const cv = await one("resume");
    content = (
      <div className="resume">
        <div className="split">
          <div>
            <div className="eyebrow">{p?.title}</div>
            <h2>{p?.designation}</h2>
            <p>{cv?.summary || p?.summary}</p>
            {p?.intro && <p>{p.intro}</p>}
            {cv?.date && <small>Updated {cv.date}</small>}
          </div>
          <Portrait p={await photo("closeup")} />
        </div>
        {cv?.pdf ? (
          <DocumentView item={cv} resume />
        ) : (
          <>
            <p>A downloadable resume is currently unavailable.</p>
            <Action href="/contact">Request my resume</Action>
            <section className="block">
              <h2>Experience</h2>
              <Timeline items={await read("experience")} />
            </section>
            <h2>Education</h2>
            <Timeline items={await read("education")} />
          </>
        )}
      </div>
    );
  }
  return (
    <div className="wrap inner">
      <Header title={head} label={p?.title || "Portfolio"} />
      {content}
    </div>
  );
}
