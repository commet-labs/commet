const PRODUCTION_BASE_URL = "https://commet.co";

function resolveBaseUrl(configuredBaseUrl: string | undefined): string {
  const trimmed = configuredBaseUrl?.trim();
  if (!trimmed) return PRODUCTION_BASE_URL;
  try {
    return new URL(trimmed).origin;
  } catch {
    throw new Error(
      `COMMET_BASE_URL must be an absolute URL such as http://localhost:3000, got "${trimmed}"`,
    );
  }
}

export const BASE_URL = resolveBaseUrl(process.env.COMMET_BASE_URL);
export const SESSION_HOST_WHEN_UNRECORDED = PRODUCTION_BASE_URL;
