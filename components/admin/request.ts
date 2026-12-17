export async function request<T = unknown>(
  path: string,
  body?: object,
): Promise<T> {
  const form = body instanceof FormData;
  const res = await fetch("/api/" + path, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: form ? {} : { "Content-Type": "application/json" },
    body: form ? body : JSON.stringify(body),
  });
  if (res.status === 401 && path !== "auth/login")
    location.replace("/admin/login");
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Request failed");
  return result.data;
}
