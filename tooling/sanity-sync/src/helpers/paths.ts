import path from "node:path";

const packageRoot = path.resolve(__dirname, "../..");
const repositoryRoot = path.resolve(packageRoot, "../..");
const websiteRoot = path.resolve(repositoryRoot, "apps/website");

export { packageRoot, repositoryRoot, websiteRoot };
