export interface TutorAttachmentPayload {
  name: string;
  mimeType: string;
  data: string;
  size: number;
}

export const MAX_TUTOR_ATTACHMENTS = 3;
export const MAX_TUTOR_ATTACHMENT_BYTES = 8 * 1024 * 1024;
export const MAX_TUTOR_TEXT_ATTACHMENT_CHARS = 12000;

const EXTENSION_MIME_MAP: Record<string, string> = {
  csv: "text/csv",
  gif: "image/gif",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  json: "application/json",
  md: "text/markdown",
  pdf: "application/pdf",
  png: "image/png",
  txt: "text/plain",
  webp: "image/webp",
};

export const SUPPORTED_TUTOR_MIME_TYPES = new Set([
  "application/json",
  "application/pdf",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/csv",
  "text/markdown",
  "text/plain",
]);

export const TUTOR_ATTACHMENT_ACCEPT =
  "image/png,image/jpeg,image/webp,image/gif,.pdf,.txt,.md,.csv,.json";

export function normalizeTutorMimeType(name: string, mimeType?: string) {
  if (mimeType && SUPPORTED_TUTOR_MIME_TYPES.has(mimeType)) {
    return mimeType;
  }

  const extension = name.split(".").pop()?.toLowerCase() || "";
  return EXTENSION_MIME_MAP[extension] || mimeType || "application/octet-stream";
}

export function isTutorAttachmentSupported(name: string, mimeType?: string) {
  return SUPPORTED_TUTOR_MIME_TYPES.has(normalizeTutorMimeType(name, mimeType));
}

export function isTutorTextAttachment(mimeType: string) {
  return mimeType.startsWith("text/") || mimeType === "application/json";
}
