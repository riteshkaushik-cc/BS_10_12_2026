import * as fs from "fs";
import * as path from "path";

// Map lowercase product name to its testData base folder, which holds a
// common/common.json plus one subfolder per client (e.g. bob/bob.json,
// idfc/idfc.json) — each subfolder name must match the client key used by
// CLIENT (case-insensitive).
const TESTDATA_BASE_MAP: Record<string, string> = {
  tripstacc: path.join(__dirname, "..", "TripStacc", "testData"),
};

// ✅ Deep merge utility
function deepMerge(target: any, source: any): any {
  const output = { ...target };

  if (source) {
    Object.keys(source).forEach((key) => {
      if (
        typeof source[key] === "object" &&
        source[key] !== null &&
        !Array.isArray(source[key])
      ) {
        output[key] = deepMerge(target[key] || {}, source[key]);
      } else {
        output[key] = source[key];
      }
    });
  }

  return output;
}

function stripEnvironmentSections(data: any): any {
  if (!data || typeof data !== "object") return data;

  const cleanData: any = {};
  Object.keys(data).forEach((key) => {
    if (["QA", "UAT", "PROD"].includes(key.toUpperCase())) return;
    cleanData[key] = data[key];
  });
  return cleanData;
}

// ✅ Resolve merged test data for a product/client/environment.
//
// Each argument falls back to the same env-var-derived defaults the module
// used to compute once at import time (PROJECT/CLIENT/ENV) — so existing
// call sites that just want `Data` (no args) behave exactly as before.
//
// A call site can instead pass explicit (product, client) overrides to get
// the right JSON regardless of what PROJECT/CLIENT happen to be set to in
// the current process — needed because Playwright projects running in the
// same worker process share one `process.env`, so two products/clients
// can't both rely on a single global PROJECT/CLIENT.
export function getData(
  productOverride?: string,
  clientOverride?: string,
  environmentOverride?: string,
): any {
  const PROJECT = process.env.PROJECT || "";
  const product = (
    productOverride ||
    PROJECT.split("-")[0] ||
    "tripstacc"
  ).toLowerCase();

  const environment = (
    environmentOverride ||
    process.env.ENV?.toUpperCase() ||
    PROJECT.split("-")[2]?.toUpperCase() ||
    "QA"
  );

  const rawClient = clientOverride || process.env.CLIENT || "BOB";

  const baseDir = TESTDATA_BASE_MAP[product];
  if (!baseDir) {
    throw new Error(`❌ JSON not found for product: ${product}`);
  }

  // ✅ Client folder name matches CLIENT (case-insensitive), found dynamically
  // (important for future clients) rather than hardcoded.
  const availableClients = fs
    .readdirSync(baseDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "common")
    .map((entry) => entry.name);
  const clientDir = availableClients.find(
    (name) => name.toLowerCase() === rawClient.toLowerCase(),
  );

  if (!clientDir) {
    throw new Error(
      `❌ Invalid CLIENT: "${rawClient}" for product "${product}". Available: ${availableClients.join(", ")}`,
    );
  }

  let commonData: any;
  let clientData: any;
  try {
    commonData = require(path.join(baseDir, "common", "common.json"));
  } catch {
    throw new Error(`❌ JSON not found for product: ${product}`);
  }
  try {
    clientData = require(path.join(baseDir, clientDir, `${clientDir}.json`));
  } catch {
    throw new Error(
      `❌ Invalid CLIENT: "${rawClient}" for product "${product}". Available: ${availableClients.join(", ")}`,
    );
  }

  const commonBase = stripEnvironmentSections(commonData || {});
  const commonEnv = commonData?.[environment] || {};
  const clientBase = stripEnvironmentSections(clientData || {});
  const clientEnv = clientData?.[environment] || {};

  return deepMerge(
    deepMerge(commonBase, commonEnv),
    deepMerge(clientBase, clientEnv),
  );
}

// ✅ Default export — same PROJECT/CLIENT/ENV-derived data as before,
// computed once at import time. Existing call sites keep working unchanged.
export const Data = getData();
