export function buildAppRedirectUrl(params?: {
  origin?: string | null;
  host?: string | null;
  forwardedHost?: string | null;
  forwardedProto?: string | null;
  path?: string;
}) {
  const path = params?.path || "";
  const configuredBase = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "");

  if (configuredBase) {
    return `${configuredBase}${path}`;
  }

  const host = params?.forwardedHost || params?.host;
  if (host) {
    const protocol = params?.forwardedProto || "https";
    return `${protocol}://${host}${path}`;
  }

  if (params?.origin) {
    return `${params.origin.replace(/\/$/, "")}${path}`;
  }

  return `http://localhost:3000${path}`;
}
