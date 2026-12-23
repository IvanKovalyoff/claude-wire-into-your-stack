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
