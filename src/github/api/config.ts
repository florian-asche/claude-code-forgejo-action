// Derive API URL from server URL for Forgejo instances
function deriveApiUrl(serverUrl: string): string {
  if (serverUrl.includes("github.com")) {
    return "https://api.github.com";
  }
  // For Forgejo, add /api/v1 to the server URL to get the API URL
  return `${serverUrl}/api/v1`;
}

// Get the appropriate server URL, prioritizing FORGEJO_SERVER_URL for custom Forgejo instances
function getServerUrl(): string {
  // First check for FORGEJO_SERVER_URL (can be set by user)
  const forgejoServerUrl = process.env.FORGEJO_SERVER_URL;
  if (forgejoServerUrl && forgejoServerUrl !== "") {
    return forgejoServerUrl;
  }

  // Fall back to GITHUB_SERVER_URL (set by Forgejo/GitHub Actions environment)
  const githubServerUrl = process.env.GITHUB_SERVER_URL;
  if (githubServerUrl && githubServerUrl !== "") {
    return githubServerUrl;
  }

  // Default fallback
  return "https://github.com";
}

export const FORGEJO_SERVER_URL = getServerUrl();

export const FORGEJO_API_URL =
  process.env.FORGEJO_API_URL || deriveApiUrl(FORGEJO_SERVER_URL);

// Backwards-compatible aliases for legacy GitHub-specific naming
export const GITHUB_SERVER_URL = FORGEJO_SERVER_URL;
export const GITHUB_API_URL = FORGEJO_API_URL;
