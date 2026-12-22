import fs from "node:fs";
import path from "node:path";
import { websiteRoot } from "../../helpers/paths";
import type { RootDirectoriesT } from "../types";

export function getFiles(dirName: string, rootDir: RootDirectoriesT) {
  const codeDirPath = path.resolve(websiteRoot, `pages/${rootDir}/${dirName}`);

  if (!fs.existsSync(codeDirPath)) {
    return {
      dirPath: codeDirPath,
      files: [],
    };
  }

  return {
    dirPath: codeDirPath,
    files: fs.readdirSync(codeDirPath).filter((x) => !x.includes(".json")),
  };
}
