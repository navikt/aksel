import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const repositoryRoot = resolve(import.meta.dirname, "../..");

main();

function main() {
  const changelogFile = readFileSync(
    resolve(repositoryRoot, "CHANGELOG.md"),
    "utf-8",
  );

  const newestEntry = changelogFile.split("\n## ")[1]; // The first item is the main heading.
  const releaseLines = newestEntry.trim().split("\n");

  const version = releaseLines[0];
  // Remove the version line and the empty line before the actual release notes.
  releaseLines.splice(0, 2);
  const releaseNotes = releaseLines.join("\n").trim();

  console.info(`Creating release for version: ${version}`);

  const tagName = `v${version}`;

  /* Release will fail if tag is duplicated */
  const tagExists = gitTagExists(tagName);

  if (tagExists) {
    console.info(`Tag ${tagName} already exists. Skipping release creation.`);
    return;
  }

  try {
    const result = spawnSync(
      "gh",
      [
        "release",
        "create",
        tagName,
        "--title",
        `v${version}`,
        "--notes",
        releaseNotes,
      ],
      { cwd: repositoryRoot, stdio: "inherit" },
    );

    if (result.error) {
      throw result.error;
    }
  } catch (error) {
    console.error("Error creating GitHub release:", error);
  }
}

function gitTagExists(tag: string): boolean {
  const result = spawnSync("git", ["ls-remote", "--tags", "origin", tag], {
    cwd: repositoryRoot,
    encoding: "utf-8",
  });

  if (result.error || result.status !== 0) {
    console.error("Error checking for tag:", result.error ?? result.stderr);
    return false; // Assume tag doesn't exist on error
  }

  return result.stdout.includes(tag);
}
