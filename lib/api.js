// Small fetch helper used by all pages. Adds the login token automatically.
export async function api(path, { method = "GET", body } = {}) {
  let token = null;
  try {
    token = localStorage.getItem("js_token");
  } catch {}
  const res = await fetch("/api" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong (" + res.status + ")");
  return data;
}
