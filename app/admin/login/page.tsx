import { redirect } from "next/navigation";
import { session } from "@/lib/security";
import Login from "@/components/admin/login";
export default async function Page() {
  if (await session()) redirect("/admin");
  return <Login />;
}
