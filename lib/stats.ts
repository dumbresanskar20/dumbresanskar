import { db } from "./db";
export async function stats() {
  const [
    projects,
    skills,
    certificates,
    achievements,
    services,
    enquiries,
    unread,
    activity,
    views,
    visitors,
    downloads,
    daily,
    monthly,
    pages,
    projectsViewed,
    referrers,
    statuses,
  ] = await Promise.all([
    db.project.groupBy({ by: ["status"], _count: true }),
    db.skill.count(),
    db.certificate.count(),
    db.achievement.count(),
    db.service.count(),
    db.contactEnquiry.count(),
    db.contactEnquiry.count({ where: { unread: true } }),
    db.adminActivityLog.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      select: { action: true, createdAt: true },
    }),
    db.pageView.count(),
    db.$queryRaw<
      { n: bigint }[]
    >`SELECT COUNT(DISTINCT visitor) AS n FROM PageView`,
    db.analyticsEvent.count({ where: { name: "resume" } }),
    db.$queryRaw<
      { name: string; n: bigint }[]
    >`SELECT DATE_FORMAT(createdAt,'%Y-%m-%d') AS name, COUNT(*) AS n FROM PageView WHERE createdAt >= UTC_DATE() - INTERVAL 29 DAY GROUP BY name ORDER BY name`,
    db.$queryRaw<
      { name: string; n: bigint }[]
    >`SELECT DATE_FORMAT(createdAt,'%Y-%m') AS name, COUNT(*) AS n FROM PageView GROUP BY name ORDER BY name DESC LIMIT 12`,
    db.pageView.groupBy({
      by: ["path"],
      _count: { path: true },
      orderBy: { _count: { path: "desc" } },
      take: 10,
    }),
    db.pageView.groupBy({
      by: ["path"],
      where: { path: { startsWith: "/projects/" } },
      _count: { path: true },
      orderBy: { _count: { path: "desc" } },
      take: 10,
    }),
    db.pageView.groupBy({ by: ["referrer"], _count: true }),
    db.contactEnquiry.groupBy({ by: ["state"], _count: true }),
  ] as const);
  const count = (state: string) =>
    projects.find((r) => r.status === state)?._count || 0;
  const convert = (arr: { name: string; n: bigint }[]) =>
    arr.map((r) => ({ name: r.name, value: Number(r.n) }));
  const paths = (arr: { path: string; _count: { path: number } }[]) =>
    arr.map((r) => ({ name: r.path, value: r._count.path }));
  return {
    counts: {
      Projects: projects.reduce((a, r) => a + r._count, 0),
      "Published projects": count("PUBLISHED"),
      "Draft projects": count("DRAFT"),
      Skills: skills,
      Certifications: certificates,
      Achievements: achievements,
      Services: services,
      Enquiries: enquiries,
      Unread: unread,
      "Page views": views,
      "Estimated visitors": Number(visitors[0].n),
      "Resume downloads": downloads,
    },
    activity,
    charts: {
      "Daily views": convert(daily),
      "Monthly views": convert(monthly.reverse()),
      "Popular pages": paths(pages as Parameters<typeof paths>[0]),
      "Project views": paths(projectsViewed as Parameters<typeof paths>[0]),
      Referrers: referrers.map((r) => ({ name: r.referrer, value: r._count })),
      Enquiries: statuses.map((r) => ({ name: r.state, value: r._count })),
    },
  };
}
