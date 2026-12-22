import { globSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const repositoryRoot = resolve(import.meta.dirname, "../..");

/**
 * Packages released in lockstep must share one version, even when they are different dependency names.
 */
const PACKAGE_FAMILIES: {
  name: string;
  match: (dependency: string) => boolean;
}[] = [
  {
    name: "vitest",
    match: (dependency) =>
      dependency === "vitest" || dependency.startsWith("@vitest/"),
  },
  {
    name: "storybook",
    match: (dependency) =>
      dependency === "storybook" ||
      (dependency.startsWith("@storybook/") &&
        dependency !== "@storybook/icons"),
  },
];

validateVersions();

function validateVersions() {
  const packageJsonPaths = getWorkspacePackageJsonPaths();

  if (packageJsonPaths.length === 0) {
    exitWithError("No workspaces found");
  }

  const dependencies = new Map<string, string[]>();

  for (const packageJsonPath of packageJsonPaths) {
    const packageJson = readPackageJson(packageJsonPath);

    for (const localDependency of [
      packageJson.dependencies,
      packageJson.devDependencies,
    ]) {
      if (!localDependency) {
        continue;
      }

      for (const [dependency, version] of Object.entries(localDependency)) {
        if (!dependencies.has(dependency)) {
          dependencies.set(dependency, []);
        }
        dependencies.get(dependency)?.push(version as string);
      }
    }
  }

  const depsOutOfSync: { dependency: string; filteredVersions: string[] }[] =
    [];

  const checkVersions = (dependency: string, versions: string[]) => {
    /**
     * While we could resolve these cases using "semver" or other packages,
     * we are going to keep it simple and just check "regular" cases.
     */
    const filteredVersions = versions.filter(
      (version) => version !== "*" && !version.includes(">="),
    );

    const versionsAreEqual = filteredVersions.every(
      (version) => version === filteredVersions[0],
    );

    if (!versionsAreEqual) {
      depsOutOfSync.push({
        dependency,
        /* To keep console simple, we hide duplicates */
        filteredVersions: [...new Set(filteredVersions)],
      });
    }
  };

  for (const [dependency, versions] of dependencies) {
    checkVersions(dependency, versions);
  }

  for (const family of PACKAGE_FAMILIES) {
    const members = [...dependencies.keys()].filter(family.match);

    checkVersions(
      `${family.name} family (${members.join(", ")})`,
      members.flatMap((member) => dependencies.get(member) ?? []),
    );
  }

  if (depsOutOfSync.length > 0) {
    console.info("");

    if (process.env.CI) {
      const joinedDependencies = depsOutOfSync
        .map(
          ({ dependency, filteredVersions }) =>
            `- ${dependency}: ${filteredVersions.join(", ")}`,
        )
        .join(" \n");
      logActionsError(
        `Workspaces local dependency versions not synced across repository: \n${joinedDependencies} \nPlease make sure all workspaces have the same version for each dependency.`,
      );
    } else {
      console.error(
        "Workspaces local dependency versions not synced across repository:",
      );
      for (const { dependency, filteredVersions } of depsOutOfSync) {
        logDependency(dependency, filteredVersions);
      }
      console.error(
        "Please make sure all workspaces have the same version for each dependency.\n",
      );
    }

    process.exit(1);
  }
}

/**
 * Expands the root `workspaces` globs directly, since starting Yarn is far slower.
 */
function getWorkspacePackageJsonPaths(): string[] {
  const { workspaces } = readPackageJson("package.json");

  const workspacePaths = globSync(
    workspaces.map((workspace: string) => `${workspace}/package.json`),
    { cwd: repositoryRoot },
  );

  return workspacePaths.length > 0 ? ["package.json", ...workspacePaths] : [];
}

function readPackageJson(path: string) {
  return JSON.parse(readFileSync(resolve(repositoryRoot, path), "utf-8"));
}

/**
 * GitHub Actions workflow commands are single-line, so newlines must be escaped.
 */
function logActionsError(message: string) {
  const escapedMessage = message
    .replaceAll("%", "%25")
    .replaceAll("\r", "%0D")
    .replaceAll("\n", "%0A");

  console.info(
    `::error title=Inconsistent dependency versions,file=yarn.lock,line=1::${escapedMessage}`,
  );
}

/**
 * Adds some colors to better highlight the warning
 */
function logDependency(dependency: string, filteredVersions: string[]) {
  const colors = {
    reset: "\x1b[0m",
    red: "\x1b[31m",
    yellow: "\x1b[33m",
  };

  const coloredDependency = `${colors.yellow}${dependency}${colors.reset}`;
  const coloredVersions = `${colors.red}${filteredVersions.join(", ")}${
    colors.reset
  }`;

  console.error(`- ${coloredDependency}: ${coloredVersions}`);
}

function exitWithError(message: string) {
  console.error(message);
  process.exit(1);
}
