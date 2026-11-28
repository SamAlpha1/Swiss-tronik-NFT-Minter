export function validateTokenUri(value) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error("TOKEN_URI is required.");
  }
  const uri = value.trim();
  if (/\\s/.test(uri)) {
    throw new Error("TOKEN_URI must not contain whitespace.");
  }

  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("TOKEN_URI must be a valid absolute HTTPS or IPFS URI.");
  }

  if (!["https:", "ipfs:"].includes(parsed.protocol) || !parsed.hostname) {
    throw new Error("TOKEN_URI must use HTTPS or IPFS and include a host/content identifier.");
  }
  if (parsed.username || parsed.password || parsed.hash) {
    throw new Error("TOKEN_URI must not contain credentials or a fragment.");
  }
  return uri;
}
