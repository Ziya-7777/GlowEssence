import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const packageLockPath = fileURLToPath(
    new URL("../../Frontend/package-lock.json", import.meta.url)
);
const packageLock = JSON.parse(readFileSync(packageLockPath, "utf8"));

const parseVersion = (version) =>
    version.split(".").map((part) => Number.parseInt(part, 10));

const isAtLeast = (actual, minimum) => {
    const [actualMajor, actualMinor, actualPatch] = parseVersion(actual);
    const [minimumMajor, minimumMinor, minimumPatch] = parseVersion(minimum);

    if (actualMajor !== minimumMajor) return actualMajor > minimumMajor;
    if (actualMinor !== minimumMinor) return actualMinor > minimumMinor;
    return actualPatch >= minimumPatch;
};

const resolvedVersion = (packageName) => {
    const entry = packageLock.packages[`node_modules/${packageName}`];
    assert.ok(entry, `expected ${packageName} to be present in Frontend/package-lock.json`);
    return entry.version;
};

const fixedVersions = {
    "cross-spawn": "7.1.0",
    "react-router": "7.18.3",
};

for (const [packageName, minimumVersion] of Object.entries(fixedVersions)) {
    test(`Frontend resolves ${packageName} at or above the CVE-fixed version ${minimumVersion}`, () => {
        const version = resolvedVersion(packageName);

        assert.equal(
            isAtLeast(version, minimumVersion),
            true,
            `expected ${packageName} >= ${minimumVersion}, but found ${version}`
        );
    });
}
