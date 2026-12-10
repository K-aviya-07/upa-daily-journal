// Security headers and a per-request script nonce for every response.
//
// Scripts: only same-origin files and inline scripts carrying this request's nonce run.
// The nonce is added to <script> tags as the HTML streams out (HTMLRewriter).
// Styles: React writes style="" attributes, which cannot carry a nonce, so
// style-src keeps 'unsafe-inline'. Scripts, which matter most, do not.

const FRAME_ANCESTORS = "'self' https://chatgpt.com https://*.chatgpt.com";

function nonce() {
  const raw = crypto.getRandomValues(new Uint8Array(16));
  let s = "";
  for (const b of raw) s += String.fromCharCode(b);
  return btoa(s);
}

export function secure(request: Request, response: Response): Response {
  const secureTransport = new URL(request.url).protocol === "https:";
  const n = nonce();
  const csp = [
    "default-src 'none'",
    `script-src 'self' 'nonce-${n}' 'wasm-unsafe-eval'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    `frame-ancestors ${FRAME_ANCESTORS}`,
    ...(secureTransport ? ["upgrade-insecure-requests"] : []),
  ].join("; ");

  const type = response.headers.get("content-type") ?? "";
  let out: Response = response;
  if (type.includes("text/html")) {
    out = new HTMLRewriter()
      .on("script", {
        element(el) {
          el.setAttribute("nonce", n);
        },
      })
      .transform(response);
  }
  const headers = new Headers(out.headers);
  headers.set("Content-Security-Policy", csp);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  headers.set("Cross-Origin-Resource-Policy", "same-origin");
  headers.set(
    "Permissions-Policy",
    "camera=(self), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(self), gyroscope=(self), magnetometer=(self)",
  );
  if (secureTransport)
    headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  if (type.includes("text/html")) headers.set("Cache-Control", "private, no-cache");
  return new Response(out.body, {
    status: out.status,
    statusText: out.statusText,
    headers,
  });
}
