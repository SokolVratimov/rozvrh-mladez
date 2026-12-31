// OAuth proxy pro přihlášení do editoru aktualit (Decap CMS) přes GitHub.
// Nasazení: Cloudflare Workers (zdarma), postup je v README v sekci „Aktuality“.
//
// Proměnné prostředí Workeru:
//   GITHUB_CLIENT_ID      – Client ID z GitHub OAuth App
//   GITHUB_CLIENT_SECRET  – Client secret (uložit jako Secret, ne jako text)
//   ALLOWED_ORIGINS       – povolené adresy webu oddělené čárkou,
//                           např. "https://tjsokolvratimov.cz,http://localhost:8000"

const SCOPES = new Set(["public_repo", "repo", "public_repo,user", "repo,user", "public_repo,workflow"]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/auth") return auth(url, env);
    if (url.pathname === "/callback") return callback(request, url, env);
    return new Response("Not found", { status: 404 });
  },
};

function auth(url, env) {
  const scope = SCOPES.has(url.searchParams.get("scope")) ? url.searchParams.get("scope") : "public_repo";
  const state = crypto.randomUUID();
  const params = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: `${url.origin}/callback`,
    scope,
    state,
    // GitHub vždy nabídne výběr účtu (jinak po odhlášení z editoru přihlásí stejný účet)
    prompt: "select_account",
  });
  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://github.com/login/oauth/authorize?${params}`,
      "Set-Cookie": `oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
}

async function callback(request, url, env) {
  const cookie = request.headers.get("Cookie") || "";
  const expected = /(?:^|;\s*)oauth_state=([^;]+)/.exec(cookie)?.[1];
  const code = url.searchParams.get("code");
  if (!code || !expected || url.searchParams.get("state") !== expected) {
    return page(env, "error", { message: "Neplatný požadavek na přihlášení, zkus to znovu." });
  }

  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.access_token) {
    return page(env, "error", { message: data.error_description || "Přihlášení se nezdařilo." });
  }
  return page(env, "success", { token: data.access_token, provider: "github" });
}

// Předá výsledek oknu editoru protokolem Decap CMS (postMessage), jen povoleným adresám webu.
function page(env, status, content) {
  const origins = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  const message = `authorization:github:${status}:${JSON.stringify(content)}`;
  const js = v => JSON.stringify(v).replace(/</g, "\\u003c");
  const html = `<!DOCTYPE html><html lang="cs"><meta charset="utf-8"><title>Přihlášení</title>
<body><p>Přihlašování…</p><script>
  const origins = ${js(origins)};
  const message = ${js(message)};
  window.addEventListener("message", e => {
    if (!origins.includes(e.origin)) return;
    window.opener.postMessage(message, e.origin);
    setTimeout(() => window.close(), 100);
  });
  for (const o of origins) window.opener && window.opener.postMessage("authorizing:github", o);
</script></body></html>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Set-Cookie": "oauth_state=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
      "Cache-Control": "no-store",
    },
  });
}
