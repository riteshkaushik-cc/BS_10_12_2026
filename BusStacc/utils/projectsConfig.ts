
import * as fs from 'fs';
import * as path from 'path';

type ProjectConfig = {
  testDir: string;
};

// testDir only varies by product today, not by client, so it's a plain
// product map here instead of living in a per-client config file. Add a new
// product by adding its testDir here.
const PRODUCT_TEST_DIR: Record<string, string> = {
  tripstacc: 'TripStacc/tests',
};

// baseUrl per environment lives in the client's own testData file instead
// (TripStacc/testData/bob/bob.json, TripStacc/testData/idfc/idfc.json), so
// BOB and IDFC URLs sit next to the rest of that client's test data.
const CLIENT_TESTDATA_PATH: Record<string, string> = {
  BOB: '../TripStacc/testData/bob/bob.json',
  IDFC: '../TripStacc/testData/idfc/idfc.json',
};

export function getProjectConfig(product: string, client: string): ProjectConfig {
  const testDir = PRODUCT_TEST_DIR[product];
  if (!testDir) {
    throw new Error(
      `Unknown PRODUCT "${product}" for CLIENT "${client}" — add it to PRODUCT_TEST_DIR in utils/projectsConfig.ts.`
    );
  }
  return { testDir };
}

export function getBaseUrl(product: string, client: string, environment: string): string {
  const relativePath = CLIENT_TESTDATA_PATH[client];
  if (!relativePath) {
    throw new Error(
      `Unknown CLIENT "${client}" — add it to CLIENT_TESTDATA_PATH in utils/projectsConfig.ts and create its testData file.`
    );
  }
  const dataPath = path.resolve(__dirname, relativePath);
  const clientData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const baseUrlMap = clientData.baseUrl || {};

  const baseUrl = environment in baseUrlMap ? baseUrlMap[environment] : baseUrlMap.QA;
  if (baseUrl === undefined) {
    throw new Error(
      `No baseUrl for environment "${environment}" (or QA fallback) for CLIENT "${client}" in ${relativePath}.`
    );
  }
  return baseUrl;
}
