"use client";
import { useState } from "react";
import { useForm, useWatch, type Control } from "react-hook-form";
import { Dialog } from "radix-ui";
import { toast } from "sonner";
import { X } from "lucide-react";
import Image from "next/image";
import {
  modules,
  prepare,
  assets,
  sections,
  lines,
  homeSections,
  media,
  fieldNames,
  multi,
  toggles,
  singles,
  type Kind,
  type Row,
} from "@/lib/forms";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { request } from "./request";
const labels: Record<string, string> = {
  url: "Website URL",
  github: "GitHub URL",
  position: "Display order",
  stage: "Status text",
  iconImage: "Favicon",
  introEnabled: "Play introduction",
  contactVisible: "Show approved email",
  primary: "Projects button",
  secondary: "Resume button",
  hidden: "Hidden homepage sections",
  alt: "Alternative text",
  page: "Page path",
  canonical: "Canonical URL",
  body: "About text",
  email: "Approved public email",
  current: "Currently working",
  download: "Enable download link",
  pdf: "Public PDF",
  section: "Placement",
  indexable: "Allow indexing",
  featured: "Featured",
  scoreType: "Score type",
  image: "Image",
  wordmark: "Wordmark",
  technologies: "Technologies",
  start: "Start date",
  end: "End date",
};
const types = ["DRAFT", "PUBLISHED", "ARCHIVED"];
function Preview({
  control,
  name,
}: {
  control: Control<Record<string, unknown>>;
  name: string;
}) {
  const value = useWatch({ control, name });
  return (
    <div className="flex flex-wrap gap-3">
      {lines(String(value || ""))
        .filter((p) => media.safeParse(p).success)
        .map((p, i) => (
          <a key={i} href={p} target="_blank" rel="noopener noreferrer">
            {p.endsWith(".pdf") ? (
              "Open PDF ↗"
            ) : (
              <Image
                className="object-contain max-h-32"
                width={150}
                height={100}
                src={p}
                unoptimized
                alt="Media preview"
              />
            )}
          </a>
        ))}
    </div>
  );
}
export default function Editor({
  kind,
  row,
  close,
  done,
}: {
  kind: Kind;
  row?: Row;
  close: () => void;
  done: () => void;
}) {
  const fieldList = fieldNames(kind);
  const [uploading, upload] = useState(false),
    [confirm, ask] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { isSubmitting },
  } = useForm<Record<string, unknown>>({
    defaultValues: row ? prepare(kind, { ...row }) : empty(kind),
  });
  async function files(key: string, files: FileList | null) {
    if (!files?.length) return;
    upload(true);
    try {
      for (const file of Array.from(files)) {
        const data = new FormData();
        data.append("file", file);
        const url = await request<string>("admin/upload", data);
        setValue(
          key,
          key === "gallery"
            ? [getValues(key), url].filter(Boolean).join("\n")
            : url,
          { shouldDirty: true },
        );
      }
      toast.success("Uploaded. Save the record to apply.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      upload(false);
    }
  }
  async function submit(values: Record<string, unknown>, action = "save") {
    try {
      const payload = action === "delete" ? {} : prepare(kind, values);
      await request("admin/" + kind, { id: row?.id, action, values: payload });
      toast.success(action === "delete" ? "Deleted" : "Changes saved");
      done();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  return (
    <Dialog.Root
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="shade" />
        <Dialog.Content className="editor admin">
          <div className="footrow">
            <Dialog.Title>{modules[kind][0]}</Dialog.Title>
            <Dialog.Close aria-label="Close editor">
              <X />
            </Dialog.Close>
          </div>
          <Dialog.Description>
            {row ? "Edit record" : "New draft"} · Only publish approved public
            information.
          </Dialog.Description>
          <form
            className="form"
            onSubmit={handleSubmit((data) => submit(data))}
          >
            {fieldList.map((f) => {
              const select =
                f === "status"
                  ? types
                  : f === "section"
                    ? sections
                    : f === "icon" && kind === "service"
                      ? [
                          "Layers",
                          "Globe",
                          "Code",
                          "Database",
                          "Cart",
                          "Panels",
                          "Brain",
                          "Wrench",
                        ]
                      : null;
              const label =
                f === "title" && kind === "personalProfile"
                  ? "Full name"
                  : f === "image" && kind === "project"
                    ? "Logo"
                    : labels[f] || f[0].toUpperCase() + f.slice(1);
              const required =
                f === "title" || modules[kind][1].includes(f + "!");
              return (
                <div key={f}>
                  {toggles.includes(f) ? (
                    <label className="check">
                      <input type="checkbox" {...register(f)} />
                      {label}
                    </label>
                  ) : (
                    <label>
                      {label}
                      {select ? (
                        <select {...register(f)}>
                          {select.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      ) : multi.includes(f) ? (
                        <textarea rows={4} {...register(f)} />
                      ) : (
                        <Input
                          required={required}
                          type={f === "position" ? "number" : "text"}
                          {...register(f)}
                        />
                      )}
                    </label>
                  )}
                  {f === "hidden" && (
                    <small>
                      Enter one per line from {homeSections.join(", ")}.
                    </small>
                  )}
                  {[
                    "features",
                    "gallery",
                    "interests",
                    "technologies",
                    "offerings",
                  ].includes(f) && <small>One item per line.</small>}
                  {f === "category" && (
                    <small>Enter an existing or new category.</small>
                  )}
                  {f === "page" && (
                    <small>Use the route path, such as /projects.</small>
                  )}
                  {f === "section" && (
                    <small>
                      For the hero, upload a transparent chest-up portrait.
                    </small>
                  )}
                  {assets.includes(f) && (
                    <>
                      <Preview control={control} name={f} />
                      <small>
                        Cloudinary uploads are public, including for drafts. Use
                        approved files under 4 MB.
                      </small>
                      <input
                        aria-label={"Upload " + label}
                        type="file"
                        accept={
                          f === "pdf"
                            ? "application/pdf"
                            : "image/jpeg,image/png,image/webp"
                        }
                        multiple={f === "gallery"}
                        disabled={uploading}
                        onChange={(e) => files(f, e.target.files)}
                      />
                    </>
                  )}
                </div>
              );
            })}
            <div className="actions">
              <Button disabled={isSubmitting || uploading}>
                {uploading ? "Uploading…" : "Save changes"}
              </Button>
              <Button type="button" variant="outline" onClick={close}>
                Cancel
              </Button>
              {row && !singles.includes(kind) && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => (confirm ? submit({}, "delete") : ask(true))}
                >
                  {confirm ? "Confirm deletion" : "Delete"}
                </Button>
              )}
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
function empty(kind: Kind) {
  // Create starts blank. Required fields are validated on submission.
  const values: Record<string, unknown> = { status: "DRAFT", position: 0 };
  for (const f of fieldNames(kind)) if (toggles.includes(f)) values[f] = false;
  return values;
}
