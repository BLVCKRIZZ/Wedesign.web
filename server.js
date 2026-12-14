"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";
let chatKeyIndex = 0;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2"
};

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 20_000) {
        reject(new Error("Request body is too large."));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (_error) {
        reject(new Error("Invalid JSON."));
      }
    });
  });
}

async function handleChat(req, res) {
  const apiKeys = [
    process.env.OPENROUTER_API_KEY_1,
    process.env.OPENROUTER_API_KEY_2,
    process.env.OPENROUTER_API_KEY_3,
    process.env.OPENROUTER_API_KEY
  ].map((key) => typeof key === "string" ? key.trim() : "")
    .filter((key, index, keys) => key && keys.indexOf(key) === index);

  if (!apiKeys.length) {
    sendJson(res, 503, {
      error: "The chatbot is not configured yet. Please try again later."
    });
    return;
  }

  try {
    const payload = await readJson(req);
    const message = typeof payload.message === "string" ? payload.message.trim() : "";
    if (!message) {
      sendJson(res, 400, { error: "Please enter a message." });
      return;
    }
    if (message.length > 1200) {
      sendJson(res, 400, { error: "Please keep messages under 1,200 characters." });
      return;
    }

    const history = Array.isArray(payload.history)
      ? payload.history
          .filter((item) => item &&
            (item.role === "user" || item.role === "assistant") &&
            typeof item.content === "string")
          .slice(-10)
          .map((item) => ({ role: item.role, content: item.content.slice(0, 1200) }))
      : [];

    let response;
    let result;
    let lastError;
    const orderedKeys = apiKeys.map((_key, offset) =>
      apiKeys[(chatKeyIndex + offset) % apiKeys.length]
    );
    chatKeyIndex = (chatKeyIndex + 1) % apiKeys.length;

    for (const apiKey of orderedKeys) {
      try {
        response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": "Bearer " + apiKey,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.APP_URL || "http://localhost:" + PORT,
            "X-Title": "Wedesign.web"
          },
          body: JSON.stringify({
            model: OPENROUTER_MODEL,
            temperature: 0.5,
            max_tokens: 500,
            messages: [
              {
                role: "system",
                content: "You are the friendly Wedesign.web website assistant. Help visitors understand services, packages, timelines, process and planning. Packages start at R3,500: Starter R3,500, Business R7,500, and Online Shop R15,000. Wedesign.web contact details are phone and WhatsApp +27 72 067 5927 and email info.wedesign.web@gmail.com. Refer visitors to these details when they ask how to contact or reach Wedesign.web. Do not invent customer results, guarantees, availability or prices outside the website. Be concise. Guide users to the website planner or contact page for a personalised quote. Never ask for passwords or payment details."
              },
              ...history,
              { role: "user", content: message }
            ]
          })
        });
        result = await response.json();

        if (response.ok) break;

        lastError = result.error || "OpenRouter returned status " + response.status;
        const retryable = [401, 402, 429, 500, 502, 503, 504].includes(response.status);
        if (!retryable) break;
        console.warn("OpenRouter key failed with status " + response.status + "; trying fallback key.");
      } catch (error) {
        lastError = error.message;
        console.warn("OpenRouter request failed; trying fallback key.");
      }
    }

    if (!response || !response.ok) {
      console.error("All OpenRouter keys failed:", lastError || "Unknown error");
      sendJson(res, 502, {
        error: "The assistant is temporarily unavailable. Please try again."
      });
      return;
    }

    const reply = result.choices &&
      result.choices[0] &&
      result.choices[0].message &&
      result.choices[0].message.content;

    if (!reply) {
      sendJson(res, 502, { error: "The assistant returned an empty response." });
      return;
    }

    sendJson(res, 200, { reply: reply.trim() });
  } catch (error) {
    console.error("Chat request failed:", error.message);
    sendJson(res, error.message === "Invalid JSON." ? 400 : 500, {
      error: error.message === "Invalid JSON." ? "Invalid JSON." : "Could not reach the assistant."
    });
  }
}

function serveStatic(req, res) {
  const url = new URL(req.url, "http://" + (req.headers.host || "localhost"));
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch (_error) {
    sendJson(res, 400, { error: "Invalid URL" });
    return;
  }
  if (pathname === "/") pathname = "/index.html";

  const resolved = path.resolve(ROOT, "." + pathname);
  if (resolved !== ROOT && !resolved.startsWith(ROOT + path.sep)) {
    sendJson(res, 403, { error: "Forbidden" });
    return;
  }

  fs.stat(resolved, (statError, stats) => {
    if (statError || !stats.isFile()) {
      const notFound = path.join(ROOT, "404.html");
      fs.readFile(notFound, (readError, data) => {
        res.writeHead(readError ? 404 : 404, {
          "Content-Type": "text/html; charset=utf-8",
          "X-Content-Type-Options": "nosniff"
        });
        res.end(readError ? "Not found" : data);
      });
      return;
    }

    res.writeHead(200, {
      "Content-Type": MIME_TYPES[path.extname(resolved).toLowerCase()] || "application/octet-stream",
      "Cache-Control": path.extname(resolved) === ".html" ? "no-cache" : "public, max-age=3600"
    });
    fs.createReadStream(resolved).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  setCors(res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === "/api/health" && req.method === "GET") {
    const keyCount = [
      process.env.OPENROUTER_API_KEY_1,
      process.env.OPENROUTER_API_KEY_2,
      process.env.OPENROUTER_API_KEY_3,
      process.env.OPENROUTER_API_KEY
    ].filter((key, index, keys) =>
      typeof key === "string" && key.trim() && keys.indexOf(key) === index
    ).length;
    sendJson(res, 200, {
      ok: true,
      configured: keyCount > 0,
      keyCount
    });
    return;
  }

  if (req.url === "/api/chat" && req.method === "POST") {
    handleChat(req, res);
    return;
  }

  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log("Wedesign.web server listening on port " + PORT);
});
