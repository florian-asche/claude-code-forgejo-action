import { ForgejoApiClient, createForgejoClient } from "./forgejo-client";

export type GitHubClient = {
  api: ForgejoApiClient;
};

export function createClient(token: string): GitHubClient {
  // Use the FORGEJO_API_URL environment variable if provided
  const apiUrl = process.env.FORGEJO_API_URL;
  console.log(
    `Creating client with API URL: ${apiUrl || "default (https://api.github.com)"}`,
  );

  return {
    api: apiUrl
      ? new ForgejoApiClient(token, apiUrl)
      : createForgejoClient(token),
  };
}
