# custom-mcp — tiny task tracker + custom MCP server

A minimal POC: a JSON-file task tracker (`src/tasks.js`), a CLI for it, and a custom
MCP server (`src/mcp-server.js`) that exposes it to Claude.

| MCP feature | Name | What it does |
|---|---|---|
| Tool | `list_tasks` | List tasks (`all` / `open` / `done`) |
| Tool | `add_task` | Create a task with a priority |
| Tool | `complete_task` | Mark a task done |
| Tool | `delete_task` | Delete a task (marked destructive) |
| Resource | `tasks://all` | All tasks as JSON |
| Prompt | `plan_my_day` | Turns open tasks into a day plan |

## Run

```bash
npm install
npm run tasks -- add "Try the MCP" high   # CLI
npm run inspect                           # MCP Inspector UI to poke the server
```

## Use with Claude Code

`.mcp.json` registers the server for this project. Start `claude` in this folder,
approve the `task-tracker` server, then ask e.g. "add a high-priority task to review the PR".
Check with `/mcp`.

Data is stored in `data/tasks.json` (override with `TASKS_FILE`).

Screenshots:
<img width="1029" height="813" alt="image" src="https://github.com/user-attachments/assets/37807920-63f5-47f3-924d-275a56b6edae" />
<img width="1029" height="813" alt="image" src="https://github.com/user-attachments/assets/a66c19a4-07c7-43cd-ae28-57390b3563d2" />
<img width="1051" height="832" alt="image" src="https://github.com/user-attachments/assets/16096314-cdb4-489b-9ff6-df817eee872a" />

