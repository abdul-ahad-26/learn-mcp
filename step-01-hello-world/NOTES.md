Live MCP URL: https://learn-mcp-step-01.ahad-here.workers.dev/mcp

# Step 01 notes

A small remote **MCP server** (a program that offers tools to an AI app) on Cloudflare Workers. It has two tools and no sign-in.

| Tool | Input | What it returns |
| --- | --- | --- |
| `greet` | `name` (required) | A greeting |
| `get_time` | `timezone` (optional IANA name, default `UTC`) | The current time, or a clear error for a wrong name |

The handler in `src/index.ts` is created once. It calls `createServer()` for **every** request, so no request can see another's data.

Run all commands inside `step-01-hello-world/`.

## Run it on your computer

```powershell
npm install
```

```powershell
npm run dev
```

The server is now at `http://localhost:5173/mcp` (check the port in the output). Stop it with `Ctrl+C`.

To try the tools, start the **MCP Inspector** (a test screen for MCP servers) in a second terminal:

```powershell
npx @modelcontextprotocol/inspector
```

In the page it opens, choose **Streamable HTTP**, enter the URL above, click **Connect**, then open **Tools**.

## Test it

```powershell
npm run typecheck
```

```powershell
npm test
```

Expected: the typecheck prints no errors, and the tests show `1 passed`. The test sends 20 `greet` calls at once and checks that each reply has its own name. If one `McpServer` were shared by all requests, this test would fail with HTTP 500.

## Deploy it

Sign in once (you approve it in the browser):

```powershell
npx cf auth login
```

A new Cloudflare account also needs a `workers.dev` subdomain, registered once in the dashboard. Then:

```powershell
npm run deploy
```

Deploying makes the server **public**: anyone with the URL can call it. A brand-new subdomain can take a minute before HTTPS works.

Opening `/mcp` in a browser shows error 405. That is normal, because the address answers MCP requests, not page visits.

## Screenshots

`claude.png` and `chatgpt.png` show each app using `greet`.

## Practice answers

Practice: 1 b, 2 d, 3 d, 4 c, 5 a, 6 b, 7 b, 8 d, 9 b, 10 c, 11 d, 12 c, 13 a, 14 a, 15 d

## Reflection

- **What I learned:** A remote mcp server is a server which is deployed and can be accesible by anyone esily via internet. Every request creates a new mcp server and no data is shared so We need to provide everything required for a request . 
- **What was hard, and how I got past it:** The first deploy failed because my account had no `workers.dev` subdomain. I registered one, then waited a minute for HTTPS to work.
- **What I will learn next on my own:** what is the application of these custom mcp apps. So I can seel it.