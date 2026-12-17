import "./admin.css";
export const metadata = {
  title: "Portfolio studio",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <main className="admin">{children}</main>;
}
