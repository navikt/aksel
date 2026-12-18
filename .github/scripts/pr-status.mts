import type {
  Context,
  Core,
  Github,
  Issue,
  ProjectItems,
} from "./pr-status.types.mts";

const TEAM_REPO = { owner: "navikt", repo: "team-aksel" };
const PROJECT = { owner: "navikt", number: 49 };
const API_VERSION = { "X-GitHub-Api-Version": "2026-03-10" };
const ISSUE_ROUTE = "/repos/{owner}/{repo}/issues/{issue_number}";

// Only move forward, so a card someone has moved further by hand is never pulled back.
const STATUSES_BEFORE_IN_REVIEW = ["Draft", "Backlog", "Todo", "In progress"];
const COLUMNS_BEFORE_RELEASE_PREP = [
  "undecided",
  "backlog",
  "todo",
  "inprogress",
  "inreview",
];

const REFERENCE = /^\s*Relates to\s+(navikt\/team-aksel)?#(\d+)\s*$/gim;

// Column names carry emojis, so compare them by letters only.
function normalizeColumn(name: string) {
  return name.toLowerCase().replace(/[^a-z]/g, "");
}

async function findInternalIssue(github: Github, core: Core, body: string) {
  const references = [...body.matchAll(REFERENCE)];
  if (references.length !== 1) {
    core.info(
      `Expected exactly one "Relates to" reference, found ${references.length}.`,
    );
    return null;
  }

  const [, internalRepo, number] = references[0];
  if (internalRepo) return Number(number);

  const marker = `<!-- aksel-mirror:navikt/aksel#${number} -->`;
  const { data } = await github.request<{
    items: { number: number; body: string | null }[];
  }>("GET /search/issues", {
    q: `repo:${TEAM_REPO.owner}/${TEAM_REPO.repo} is:issue in:body "aksel-mirror:navikt/aksel#${number}"`,
  });
  const mirrors = data.items.filter((item) => item.body?.includes(marker));
  if (mirrors.length !== 1) {
    core.info(
      `Expected exactly one mirror of navikt/aksel#${number}, found ${mirrors.length}.`,
    );
    return null;
  }
  return mirrors[0].number;
}

async function moveToInReview(github: Github, core: Core, issueNumber: number) {
  const params = {
    ...TEAM_REPO,
    issue_number: issueNumber,
    headers: API_VERSION,
  };
  const { data: issue } = await github.request<Issue>(
    `GET ${ISSUE_ROUTE}`,
    params,
  );

  const current = issue.status?.name;
  if (
    issue.state !== "open" ||
    (current && !STATUSES_BEFORE_IN_REVIEW.includes(current))
  ) {
    core.info(
      `Left #${issueNumber} as is (state: ${issue.state}, status: ${current}).`,
    );
    return;
  }

  await github.request(`PATCH ${ISSUE_ROUTE}`, {
    ...params,
    status: "In review",
  });
  core.info(`Set #${issueNumber} to In review.`);
}

// Release prep has no matching issue status, so the Project field is set directly.
async function moveToReleasePrep(
  github: Github,
  core: Core,
  issueNumber: number,
) {
  const { repository } = await github.graphql<ProjectItems>(
    `query ($owner: String!, $repo: String!, $number: Int!) {
      repository(owner: $owner, name: $repo) {
        issue(number: $number) {
          state
          projectItems(first: 20) {
            nodes {
              id
              project {
                id
                number
                owner { ... on Organization { login } }
                field(name: "Status") { ... on ProjectV2SingleSelectField { id options { id name } } }
              }
              fieldValueByName(name: "Status") { ... on ProjectV2ItemFieldSingleSelectValue { name } }
            }
          }
        }
      }
    }`,
    { owner: TEAM_REPO.owner, repo: TEAM_REPO.repo, number: issueNumber },
  );

  const { issue } = repository;
  const item = issue.projectItems.nodes.find(
    (node) =>
      node.project.number === PROJECT.number &&
      node.project.owner.login === PROJECT.owner,
  );
  const option = item?.project.field?.options.find(
    (candidate) => normalizeColumn(candidate.name) === "releaseprep",
  );
  const current = normalizeColumn(item?.fieldValueByName?.name ?? "");

  if (!item?.project.field || !option) {
    core.info(
      `#${issueNumber} is not on Project ${PROJECT.number}, or it has no Release prep column.`,
    );
    return;
  }
  if (
    issue.state !== "OPEN" ||
    !COLUMNS_BEFORE_RELEASE_PREP.includes(current)
  ) {
    core.info(
      `Left #${issueNumber} as is (state: ${issue.state}, column: ${item.fieldValueByName?.name}).`,
    );
    return;
  }

  await github.graphql(
    `mutation ($project: ID!, $item: ID!, $field: ID!, $option: String!) {
      updateProjectV2ItemFieldValue(
        input: { projectId: $project, itemId: $item, fieldId: $field, value: { singleSelectOptionId: $option } }
      ) { projectV2Item { id } }
    }`,
    {
      project: item.project.id,
      item: item.id,
      field: item.project.field.id,
      option: option.id,
    },
  );
  core.info(`Moved #${issueNumber} to ${option.name}.`);
}

async function run({
  github,
  context,
  core,
}: {
  github: Github;
  context: Context;
  core: Core;
}) {
  const { action, pull_request: pr } = context.payload;
  const isMerged = action === "closed" && pr.merged;
  const isReady =
    ["opened", "reopened", "ready_for_review"].includes(action) && !pr.draft;
  if (!isMerged && !isReady) return;

  const issueNumber = await findInternalIssue(github, core, pr.body ?? "");
  if (!issueNumber) return;

  if (isMerged) {
    await moveToReleasePrep(github, core, issueNumber);
  } else {
    await moveToInReview(github, core, issueNumber);
  }
}

export { run };
