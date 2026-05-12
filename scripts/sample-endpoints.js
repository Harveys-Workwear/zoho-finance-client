#!/usr/bin/env node

require("dotenv").config();

const fs = require("node:fs/promises");
const path = require("node:path");
const { endpointSamples } = require("./endpoint-samples");

const apiBaseUrl = process.env.ZOHO_API_BASE_URL ?? "https://www.zohoapis.eu";
const authToken = process.env.ZOHO_AUTH_TOKEN;
const organisationId = process.env.ZOHO_ORGANIZATION_ID;
const selectedEndpointId = process.env.ZOHO_SAMPLE_ENDPOINT;

if (!authToken) {
  throw new Error("Missing ZOHO_AUTH_TOKEN environment variable.");
}

if (!organisationId) {
  throw new Error("Missing ZOHO_ORGANIZATION_ID environment variable.");
}

const selectedEndpoints = selectedEndpointId
  ? endpointSamples.filter((endpoint) => endpoint.id === selectedEndpointId)
  : endpointSamples;

if (selectedEndpointId && selectedEndpoints.length === 0) {
  throw new Error(`Unknown endpoint sample: ${selectedEndpointId}`);
}

function buildUrl(endpoint) {
  const uri = applyPathParams(endpoint.uri, endpoint.path, endpoint.id);
  const url = new URL(joinUrl(apiBaseUrl, endpoint.serviceUri, uri));

  for (const [key, value] of Object.entries(endpoint.query ?? {})) {
    url.searchParams.append(key, value);
  }

  url.searchParams.append("organization_id", organisationId);
  return url;
}

function applyPathParams(uri, pathValues = {}, endpointId) {
  return uri.replace(/\{([^/{}]+)\}/gu, (placeholder, key) => {
    const value = pathValues[key];

    if (value === undefined) {
      throw new Error(`Missing path value for ${placeholder} in ${endpointId}.`);
    }

    return encodeURIComponent(value);
  });
}

function joinUrl(...parts) {
  return parts
    .map((part, index) => {
      if (index === 0) {
        return part.replace(/\/+$/u, "");
      }

      return part.replace(/^\/+|\/+$/gu, "");
    })
    .join("/");
}

async function sampleEndpoint(endpoint) {
  if (endpoint.method !== "GET") {
    throw new Error(`Refusing to sample non-GET endpoint: ${endpoint.id}`);
  }

  const url = buildUrl(endpoint);
  console.log(`Sampling ${endpoint.id} from ${url}...`);
  const response = await fetch(url, {
    method: endpoint.method,
    headers: {
      Authorization: `Zoho-oauthtoken ${authToken}`,
    },
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      `Sampling ${endpoint.id} failed with ${response.status}: ${responseText.slice(0, 500)}`,
    );
  }

  const payload = JSON.parse(responseText);
  const outputPath = path.join(process.cwd(), ".api-samples", endpoint.output);

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`);

  console.log(
    `Sampled ${endpoint.id} -> ${path.relative(process.cwd(), outputPath)}`,
  );
}

async function main() {
  for (const endpoint of selectedEndpoints) {
    await sampleEndpoint(endpoint);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
