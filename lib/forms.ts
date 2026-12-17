import { z } from "zod";
export const password = z
  .string()
  .min(14)
  .refine(
    (s) => new TextEncoder().encode(s).length <= 72,
    "Use at most 72 bytes",
  );
export const login = z.object({
  email: z.email().max(190),
  password: z.string().min(1).max(100),
});
export const enquiry = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(180),
  company: z.string().trim().max(140).optional(),
  serviceId: z.string().min(1, "Choose a service").max(120),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(4000),
  consent: z.boolean().refine((v) => v, "Consent is required"),
  website: z.string().max(0).optional(),
});
export const modules = {
  personalProfile: [
    "Personal information",
    "designation tagline intro objective summary email",
  ],
  profileImage: ["Profile photographs", "section! alt! image!"],
  homepageContent: [
    "Homepage content",
    "label supporting primary secondary hidden",
  ],
  aboutContent: ["About me", "body interests philosophy image"],
  skill: ["Technical skills", "category! icon image"],
  project: [
    "Projects",
    "slug! category! subtitle description industry role stage technologies features offerings challenges solutions image gallery url github",
  ],
  experience: [
    "Professional experience",
    "company! start end duration current mode description",
  ],
  education: [
    "Education",
    "institution! specialization duration score scoreType stage",
  ],
  certificate: [
    "Certifications",
    "category! issuer duration date description image pdf download",
  ],
  achievement: [
    "Achievements",
    "category! issuer date description rank image pdf download",
  ],
  service: ["Services", "icon description"],
  resume: ["Resume", "summary date pdf download"],
  socialLink: ["Social links", "url!"],
  seoSettings: ["SEO settings", "page! description image canonical indexable"],
  siteSettings: [
    "Website settings",
    "wordmark iconImage footer contactVisible introEnabled",
  ],
} as const;
export type Kind = keyof typeof modules;
export const kinds = Object.keys(modules) as Kind[];
export const isKind = (s: string): s is Kind => Object.hasOwn(modules, s);
export const singles: Kind[] = [
  "personalProfile",
  "homepageContent",
  "aboutContent",
  "siteSettings",
  "resume",
];
export const multi = [
  "intro",
  "objective",
  "summary",
  "supporting",
  "hidden",
  "body",
  "interests",
  "philosophy",
  "description",
  "challenges",
  "solutions",
  "features",
  "gallery",
  "offerings",
  "technologies",
  "footer",
];
export const toggles = [
  "current",
  "download",
  "contactVisible",
  "introEnabled",
  "indexable",
  "featured",
];
export const assets = ["iconImage", "image", "gallery", "pdf"];
export const sections = ["hero", "closeup", "about", "work", "contact"];
export const homeSections = [
  "about",
  "highlights",
  "projects",
  "skills",
  "experience",
  "services",
  "recognition",
  "contact",
];
export const lines = (val?: string) =>
  val
    ?.split("\n")
    .map((x) => x.trim())
    .filter(Boolean) || [];
export const fieldNames = (k: Kind) => [
  "title",
  ...modules[k][1].replaceAll("!", "").split(" "),
  "position",
  "featured",
  "status",
];
export type Row = {
  id: string;
  title: string;
  status: string;
  position: number;
  featured: boolean;
  current?: boolean;
  contactVisible?: boolean;
  introEnabled?: boolean;
  indexable?: boolean;
  download?: boolean;
} & Partial<
  Record<
    | "designation"
    | "tagline"
    | "intro"
    | "objective"
    | "summary"
    | "email"
    | "section"
    | "alt"
    | "image"
    | "label"
    | "supporting"
    | "primary"
    | "secondary"
    | "hidden"
    | "body"
    | "interests"
    | "philosophy"
    | "category"
    | "icon"
    | "slug"
    | "subtitle"
    | "description"
    | "industry"
    | "role"
    | "stage"
    | "technologies"
    | "features"
    | "offerings"
    | "challenges"
    | "solutions"
    | "gallery"
    | "url"
    | "github"
    | "company"
    | "start"
    | "end"
    | "duration"
    | "mode"
    | "institution"
    | "specialization"
    | "score"
    | "scoreType"
    | "issuer"
    | "date"
    | "pdf"
    | "rank"
    | "page"
    | "canonical"
    | "wordmark"
    | "iconImage"
    | "footer",
    string
  >
>;
export const publicUrl = z
  .url({ protocol: /^https$/ })
  .max(1400)
  .refine(
    (v) => URL.canParse(v) && !new URL(v).username && !new URL(v).password,
  );
export const media = z
  .string()
  .max(1400)
  .regex(
    /^(?:\/media\/[\w-]+\.(?:webp|pdf|jpg|png)|https:\/\/res\.cloudinary\.com\/[\w-]+\/(?:image|raw)\/upload\/[\w./-]+)$/,
  );
export function contentSchema(kind: Kind) {
  const shape: Record<string, z.ZodType> = {};
  for (const name of fieldNames(kind)) {
    let validator: z.ZodType = z
      .string()
      .trim()
      .max(multi.includes(name) ? 12000 : 190);
    if (name === "title" || modules[kind][1].includes(name + "!"))
      validator = z.string().trim().min(1).max(190);
    if (name === "slug")
      validator = z
        .string()
        .max(120)
        .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    if (name === "page")
      validator = z
        .string()
        .max(160)
        .regex(/^\/[a-z0-9/-]*$/);
    if (name === "section") validator = z.enum(sections);
    if (name === "status")
      validator = z.enum(["PUBLISHED", "DRAFT", "ARCHIVED"]);
    if (name === "position")
      validator = z.coerce.number().int().min(0).max(100000);
    if (toggles.includes(name)) validator = z.boolean();
    if (kind === "homepageContent" && name === "title")
      validator = z.string().trim().min(1).max(15);
    if (name === "email")
      validator = z.union([z.literal(""), z.email().max(190)]);
    if (["url", "canonical", "github"].includes(name))
      validator =
        kind === "socialLink" ? publicUrl : publicUrl.or(z.literal(""));
    if (["iconImage", "image", "pdf"].includes(name)) {
      const m = media.refine(
        (x) => x.endsWith(".pdf") === (name === "pdf"),
        "Check file format",
      );
      validator = kind === "profileImage" ? m : m.or(z.literal(""));
    }
    if (["gallery", "features", "technologies"].includes(name))
      validator = z
        .string()
        .max(12000)
        .refine(
          (s) =>
            lines(s).length <= 50 &&
            lines(s).every((x) =>
              name === "gallery"
                ? media.safeParse(x).success && !x.endsWith(".pdf")
                : x.length <= (name === "features" ? 1000 : 150),
            ),
        );
    shape[name] = validator;
  }
  return z.object(shape).strict();
}
export function prepare(kind: Kind, raw: Record<string, unknown>) {
  return contentSchema(kind).parse(
    Object.fromEntries(
      fieldNames(kind).map((f) => [
        f,
        raw[f] ??
          (f === "status"
            ? "DRAFT"
            : f === "position"
              ? 0
              : toggles.includes(f)
                ? false
                : ""),
      ]),
    ),
  );
}
export const nav = [
  ["Home", "/"],
  ["About", "/about"],
  ["Projects", "/projects"],
  ["Experience", "/experience"],
  ["Skills", "/skills"],
  ["Education", "/education"],
  ["Certifications", "/certifications"],
  ["Achievements", "/achievements"],
  ["Services", "/services"],
  ["Resume", "/resume"],
  ["Contact", "/contact"],
] as const;
