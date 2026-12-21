type Github = {
  request: <T>(
    route: string,
    params?: Record<string, unknown>,
  ) => Promise<{ data: T }>;
  graphql: <T>(
    query: string,
    variables?: Record<string, unknown>,
  ) => Promise<T>;
};

type Core = { info: (message: string) => void };

type Context = {
  payload: {
    action: string;
    pull_request: { body: string | null; draft: boolean; merged: boolean };
  };
};

type Issue = {
  state: string;
  body: string | null;
  status: { name: string } | null;
};

type ProjectItems = {
  repository: {
    issue: {
      state: string;
      projectItems: {
        nodes: {
          id: string;
          project: {
            id: string;
            number: number;
            owner: { login?: string };
            field: {
              id: string;
              options: { id: string; name: string }[];
            } | null;
          };
          fieldValueByName: { name: string } | null;
        }[];
      };
    };
  };
};

export type { Context, Core, Github, Issue, ProjectItems };
