"use client";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { stats } from "@/lib/stats";
export type ReportData = Awaited<ReturnType<typeof stats>>;
export default function Report({
  data,
  analytics,
}: {
  data: ReportData;
  analytics: boolean;
}) {
  return (
    <>
      <div className="metrics">
        {Object.entries(data.counts).map(([k, n]) => (
          <div key={k} className="panel">
            <small>{k}</small>
            <b>{n}</b>
          </div>
        ))}
      </div>
      <p className="my-6">
        Traffic includes opted-in visits. Estimated visitors count unique
        browser sessions. Enquiries include all saved submissions.
      </p>
      <div className="charts">
        {Object.entries(data.charts)
          .slice(0, analytics ? 6 : 2)
          .map(([key, rows]) => (
            <section className="panel" key={key}>
              <h2>{key}</h2>
              {rows.length ? (
                <ResponsiveContainer width="100%" height={220} minWidth={0}>
                  <BarChart data={rows}>
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: "#bbb" }}
                    />
                    <YAxis width={36} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ background: "#111" }}
                      cursor={{ fill: "#fff1" }}
                    />
                    <Bar dataKey="value" fill="#e9c369" radius={4} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p>No records yet.</p>
              )}
            </section>
          ))}
      </div>
      <section className="panel mt-6">
        <h2>Recent activity</h2>
        {data.activity.map((a, i) => (
          <p key={i}>
            {new Date(a.createdAt).toLocaleString()} · {a.action}
          </p>
        ))}
      </section>
    </>
  );
}
