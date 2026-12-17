import { after } from "next/server";
import { db } from "@/lib/db";
import { handle, origin, json, limit, ok, HttpError } from "@/lib/security";
import { enquiry } from "@/lib/forms";
export async function POST(req: Request) {
  return handle(async () => {
    origin(req);
    await limit(req, "contact", 6, 600);
    const { website, ...input } = enquiry.parse(await json(req));
    if (website) throw new HttpError(400, "Invalid input.");
    await limit(req, "email", 4, 900, input.email.toLowerCase());
    const service = await db.service.findFirst({
      where: { id: input.serviceId, status: "PUBLISHED" },
    });
    if (!service) throw new HttpError(400, "Select an available service.");
    await db.$transaction([
      db.contactEnquiry.create({
        data: { ...input, serviceName: service.title },
      }),
      db.analyticsEvent.create({ data: { name: "enquiry" } }),
    ]);
    const {
      SMTP_HOST: host,
      SMTP_PORT: port,
      SMTP_USER: user,
      SMTP_PASSWORD: pass,
      CONTACT_NOTIFICATION_EMAIL: to,
    } = process.env;
    if (host && Number(port) && user && pass && to)
      after(async () => {
        try {
          const { createTransport } = await import("nodemailer");
          const mail = createTransport({
            host,
            port: Number(port),
            secure: port === "465",
            requireTLS: true,
            auth: { user, pass },
          });
          await mail.sendMail({
            from: user,
            to,
            subject: "New portfolio enquiry",
            text: "A new enquiry is waiting in the portfolio dashboard.",
          });
        } catch {
          console.error("Enquiry stored. Email notification unavailable.");
        }
      });
    return ok(true, 201);
  });
}
