export function getApiEndpoint(baseUrl, path) {
  let url;
  try {
    url = new URL(baseUrl.trim());
  } catch {
    throw new Error("Enter a valid Base URL.");
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Base URL must use HTTPS.");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error("Base URL cannot include credentials, query parameters, or a fragment.");
  }

  const isLoopback = url.hostname === "localhost"
    || url.hostname === "127.0.0.1"
    || url.hostname === "::1"
    || url.hostname === "[::1]";
  if (url.protocol === "http:" && !isLoopback) {
    throw new Error("Use HTTPS for remote providers. HTTP is allowed only for localhost.");
  }

  const basePath = url.pathname.replace(/\/+$/, "");
  url.pathname = `${basePath}/${path}`;
  return url.href;
}
