import { redirect } from "next/navigation";
import { session } from "@/lib/security";
import Dashboard from "@/components/admin/dashboard";
export default async function Page() {
  if (!(await session())) redirect("/admin/login");
  return <Dashboard />;
}
