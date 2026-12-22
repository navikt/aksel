# Sanity functions

- https://www.sanity.io/docs/functions/functions-introduction
- https://www.sanity.io/docs/blueprints/blueprints-introduction

These functions run remotely on Sanity's infrastructure and are triggered on certain events (see [sanity.blueprint.ts](./sanity.blueprint.ts)).

Shared constants and document types are imported from `aksel-sanity-studio`, so changes there can require a new deploy.

NB: Needs to be deployed manually from this directory:

```sh
cd apps/sanity-functions
yarn sanity blueprints plan   # Preview changes
yarn sanity blueprints deploy
```
