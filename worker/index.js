const VISITS_KEY = "count";

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: JSON_HEADERS,
  });
}

function parseCount(raw) {
  if (raw == null || raw === "") return 0;
  const value = Number.parseInt(String(raw), 10);
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

async function readCount(env) {
  return parseCount(await env.VISITS.get(VISITS_KEY));
}

async function handleVisits(request, env) {
  if (request.method === "GET") {
    return json({ count: await readCount(env) });
  }

  if (request.method === "POST") {
    const count = (await readCount(env)) + 1;
    await env.VISITS.put(VISITS_KEY, String(count));
    return json({ count });
  }

  return new Response("Method Not Allowed", {
    status: 405,
    headers: {
      Allow: "GET, POST",
      "Cache-Control": "no-store",
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/visits") {
      try {
        return await handleVisits(request, env);
      } catch (error) {
        console.error(
          JSON.stringify({
            message: "visits request failed",
            error: error instanceof Error ? error.message : String(error),
          }),
        );
        return json({ error: "Unavailable" }, 503);
      }
    }

    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return json({ error: "Not Found" }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
