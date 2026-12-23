# Notes

## Which server did you connect, why is it useful here, and what did your permission rule allow?

I connected the official filesystem MCP server (`@modelcontextprotocol/server-filesystem`) at project scope, so it lives in the committed `.mcp.json`. It is restricted to the `./docs` folder, which means Claude can't read anything else in the repo through it.

It's useful here because `docs/api.md` is the written contract for the API: the endpoints, their status codes and the `{ "error": "message" }` response format. With the server connected, Claude can check routes and tests against that contract. I used it once on a real task: Claude read `docs/api.md` through the server and listed the five documented endpoints. It also noticed that the doc has no `DELETE /users/:id`.

I first considered a fetch server for pulling in Express docs. The official one is Python-only and needs `uvx`, which isn't installed here. The npm name `mcp-server-fetch` is only a security placeholder, so I chose the filesystem server instead. It runs with `npx`, which every Node developer on this project already has, and it needs no API key, so no secrets are in `.mcp.json`.

The permission rule in `.claude/settings.json` (`permissions.allow`) allows only three read-only tools:

- `mcp__filesystem__read_text_file`
- `mcp__filesystem__list_directory`
- `mcp__filesystem__search_files`

The server also offers write tools, such as writing, editing, moving and creating files. I left those out on purpose, so Claude has to ask before changing anything through the server.

## What repeated way of working did your skill capture, and how did you word the description so it fires?

The skill is `add-resource-route`, in `.claude/skills/add-resource-route/SKILL.md`. It captures what adding a new resource to this API always involves. The same five steps come up every time, and CLAUDE.md only states them as separate rules:
- Add data and helpers to `db/store.js`. Routes never hold state, and `reset()` restores the seed data.
- Write `routes/<name>.js` with validation, returning `400` on bad input, `404` on a missing record and `{ "error": "message" }` bodies.
- Mount the router in `server.js`.
- Write tests with `node:test` and `supertest`, covering `200`, `201`, `400` and `404`.
- Document the endpoints in `docs/api.md`.

The skill ends with running `npm test` and `npm run lint`.

The description names the situations that should trigger it: "adding a new REST resource or endpoint group to this Express API (a new route file, new CRUD routes, or a new /something path such as /posts)". It lists the files the work touches, so Claude can tell it is the right workflow. It also ends with what it is not for: "changing existing handler logic, fixing bugs, or non-API tasks". That last sentence stops it from firing on small edits.

I tested it in a throwaway copy of the branch with `claude -p`, looking for a Skill tool call. The unnamed prompt "Add a /posts resource with list and create endpoints (title and body required)" triggered the skill, and `npm test` (8 of 8) and lint passed on the result. Three unrelated prompts did not trigger it: editing an error message, explaining `db/store.js`, and running the linter.
