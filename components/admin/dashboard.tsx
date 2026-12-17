"use client";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Pencil, Plus, LogOut, Menu } from "lucide-react";
import { Brand } from "../brand";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  modules,
  kinds,
  isKind,
  singles,
  password,
  type Row,
  type Kind,
} from "@/lib/forms";
import { request } from "./request";
import Editor from "./editor";
import Report, { type ReportData } from "./report";
type Message = {
  id: string;
  name: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
  serviceName: string;
  createdAt: string;
  state: string;
  notes: string;
  unread: boolean;
};
type Mail = { rows: Message[]; total: number };
const names = {
  overview: "Overview",
  ...Object.fromEntries(kinds.map((k) => [k, modules[k][0]])),
  enquiries: "Contact enquiries",
  analytics: "Website analytics",
  account: "Account settings",
} as Record<string, string>;
const states = ["New", "In progress", "Resolved", "Archived"];
function Account() {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<{ current: string; password: string }>();
  return (
    <form
      className="form panel"
      onSubmit={handleSubmit(async (values) => {
        if (!password.safeParse(values.password).success) {
          toast.error("Use at least 14 characters and at most 72 bytes.");
          return;
        }
        try {
          await request("auth/password", values);
          location.replace("/admin/login");
        } catch (e) {
          toast.error((e as Error).message);
        }
      })}
    >
      <h2>Change password</h2>
      <label>
        Current password
        <Input
          required
          type="password"
          autoComplete="current-password"
          {...register("current")}
        />
      </label>
      <label>
        New password
        <Input
          type="password"
          minLength={14}
          required
          autoComplete="new-password"
          {...register("password")}
        />
      </label>
      <p>Changing the password signs out all sessions.</p>
      <Button disabled={isSubmitting}>Change password</Button>
    </form>
  );
}
function Enquiry({
  message: m,
  reload,
}: {
  message: Message;
  reload: () => void;
}) {
  const { register, handleSubmit } = useForm({
    defaultValues: { state: m.state, notes: m.notes || "", unread: m.unread },
  });
  const [confirm, set] = useState(false);
  async function update(action: string, values: object) {
    try {
      await request("admin/enquiries", { id: m.id, action, values });
      toast.success("Inbox updated");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  return (
    <details className="panel mb-3">
      <summary>
        {m.unread ? "● " : ""}
        {m.name} · {m.subject} · {m.state}
      </summary>
      <p>
        {m.email} · {m.company} · {m.serviceName} ·{" "}
        {new Date(m.createdAt).toLocaleString()}
      </p>
      <p className="my-6">{m.message}</p>
      <form
        className="form"
        onSubmit={handleSubmit((values) => update("save", values))}
      >
        <label>
          Status
          <select {...register("state")}>
            {states.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="check">
          <input type="checkbox" {...register("unread")} />
          Unread
        </label>
        <label>
          Internal notes
          <textarea {...register("notes")} />
        </label>
        <div className="actions">
          <Button>Save enquiry</Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => (confirm ? update("delete", {}) : set(true))}
          >
            {confirm ? "Confirm deletion" : "Delete"}
          </Button>
        </div>
      </form>
    </details>
  );
}
function Module({ section }: { section: string }) {
  const [data, set] = useState<ReportData | Row[] | Mail>(),
    [query, search] = useState(""),
    [state, filter] = useState(""),
    [page, go] = useState(1),
    [revision, refresh] = useState(0),
    [error, fail] = useState("");
  const [editing, edit] = useState<{ kind: Kind; row?: Row }>();
  const params =
    section === "enquiries"
      ? "?" + new URLSearchParams({ q: query, state, page: String(page) })
      : "";
  useEffect(() => {
    if (section === "account") return;
    let active = true;
    const timer = setTimeout(
      () =>
        request<ReportData | Row[] | Mail>("admin/" + section + params)
          .then((d) => {
            if (active) {
              set(d);
              fail("");
            }
          })
          .catch((e) => {
            if (active) fail(e.message);
          }),
      params ? 220 : 0,
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [params, revision, section]);
  const reload = () => {
    edit(undefined);
    refresh((r) => r + 1);
  };
  if (section === "account") return <Account />;
  if (error)
    return (
      <div role="alert">
        {error} <Button onClick={reload}>Retry</Button>
      </div>
    );
  if (!data) return <p role="status">Loading…</p>;
  if ("charts" in data)
    return <Report data={data} analytics={section === "analytics"} />;
  const searchbox = (
    <Input
      aria-label="Search"
      type="search"
      placeholder="Search"
      value={query}
      onChange={(e) => {
        search(e.target.value);
        go(1);
      }}
    />
  );
  if ("rows" in data)
    return (
      <>
        <div className="adminBar">
          {searchbox}
          <select
            aria-label="Filter"
            value={state}
            onChange={(e) => {
              filter(e.target.value);
              go(1);
            }}
          >
            <option value="">All enquiries</option>
            {["Unread", ...states].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <Button variant="outline" asChild>
            <a href={"/api/admin/export" + params}>Export CSV</a>
          </Button>
        </div>
        {data.rows.map((m) => (
          <Enquiry key={m.id + revision} message={m} reload={reload} />
        ))}
        <div className="actions">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => go(page - 1)}
          >
            Previous
          </Button>
          {data.total} enquiries
          <Button
            variant="outline"
            disabled={data.total <= page * 30}
            onClick={() => go(page + 1)}
          >
            Next
          </Button>
        </div>
      </>
    );
  if (!isKind(section)) return null;
  const records = data.filter(
    (r) =>
      (!state || r.status === state) &&
      (r.title + " " + (r.category || ""))
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="adminBar">
        {searchbox}
        <select
          aria-label="Filter"
          value={state}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All statuses</option>
          {["PUBLISHED", "DRAFT", "ARCHIVED"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {!singles.includes(section) && (
          <Button onClick={() => edit({ kind: section })}>
            <Plus size={16} /> Add record
          </Button>
        )}
      </div>
      <div className="tableWrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Order</th>
              <th>Status</th>
              <th>Edit</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id}>
                <td>
                  {r.title} {r.featured ? "★" : ""}
                  <small>{r.category || r.section || r.page}</small>
                </td>
                <td>{r.position}</td>
                <td>{r.status}</td>
                <td>
                  <Button
                    variant="outline"
                    aria-label={"Edit " + r.title}
                    onClick={() => edit({ kind: section, row: r })}
                  >
                    <Pencil size={15} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!records.length && <p>No matching records.</p>}
      {editing && (
        <Editor {...editing} close={() => edit(undefined)} done={reload} />
      )}
    </>
  );
}
export default function Dashboard() {
  const [section, select] = useState("overview"),
    [expanded, toggle] = useState(false);
  return (
    <div className="dashboard">
      <aside className={expanded ? "expanded" : ""}>
        <Brand name="Portfolio studio" />
        <button
          className="mobileAdmin"
          aria-expanded={expanded}
          aria-label="Toggle sidebar"
          onClick={() => toggle(!expanded)}
        >
          <Menu />
        </button>
        <nav>
          {Object.keys(names).map((k) => (
            <button
              key={k}
              aria-current={k === section ? "page" : undefined}
              onClick={() => {
                select(k);
                toggle(false);
                window.scrollTo(0, 0);
              }}
            >
              {names[k]}
            </button>
          ))}
          <button
            onClick={async () => {
              try {
                await request("auth/logout", {});
                location.replace("/admin/login");
              } catch {
                toast.error("Sign out failed");
              }
            }}
          >
            <LogOut size={15} /> Log out
          </button>
        </nav>
      </aside>
      <div className="adminMain">
        <div className="eyebrow">Portfolio studio</div>
        <h1>{names[section]}</h1>
        <Module key={section} section={section} />
      </div>
    </div>
  );
}
