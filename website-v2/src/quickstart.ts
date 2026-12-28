import { atlasRelease } from "./content";

export const composeUrl = `https://raw.githubusercontent.com/mreimitz/elabs-atlas/${atlasRelease.commit}/deploy/docker-desktop/compose.yaml`;

export const composeDownload = `curl -fsSL -o compose.yaml ${composeUrl}`;

export const composeUp = `ATLAS_VERSION=${atlasRelease.version} docker compose up -d`;

export const composePowershell = `$env:ATLAS_VERSION = "${atlasRelease.version}"\ndocker compose up -d`;

export const localStart = `${composeDownload}\n${composeUp}`;

export const mcpAdd = `claude mcp add --transport http atlas http://localhost:6190/mcp --header "Authorization: Bearer <your-api-key>"`;

/** Core diagram prompt. A new API key lists core tools, so this works before tools_enable. */
export const firstPrompt = "Create an editable Atlas architecture diagram in my Personal area titled “My first Atlas asset”. Show exactly three components: Source, Process and Result. Connect Source → Process → Result with directed flows. Add a short description explaining the flow. Validate the saved diagram and return its Atlas link.";
