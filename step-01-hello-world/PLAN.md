# Step 01 plan: a small remote MCP server

**Status:** built, tested, deployed and tried in Claude and ChatGPT. Left to do: fix one screenshot, then commit, tag and push.

**Live URL:** `https://learn-mcp-step-01.ahad-here.workers.dev/mcp`

## In one sentence

We built a tiny **MCP server** (a program that offers "tools" an AI app can call) with two tools, `greet` and `get_time`.

**Analogy:** it is a small shop counter. Claude walks up, reads the menu (the tool list), orders one item (calls a tool) and gets an answer.

## Words used here

| Word | Meaning |
| --- | --- |
| MCP | Model Context Protocol, the standard way an AI app talks to your server |
| Remote server | A server reached by a web address, not run on the user's computer |
| Cloudflare Worker | Your code running on Cloudflare's computers, with no machine for you to manage |
| Streamable HTTP | The way MCP messages travel over an ordinary web address, here `/mcp` |
| Stateless | The server remembers nothing between two requests |
| Schema | A rule that says what a tool's input must look like |

## Files

```text
step-01-hello-world/
├── package.json             list of packages and commands
├── package-lock.json        exact versions that were installed
├── tsconfig.json            TypeScript settings (checking only)
├── cloudflare.config.ts     Worker name and compatibility date
├── vite.config.ts           how the code is built
├── vitest.config.ts         how the tests run
├── src/
│   ├── index.ts             front door: passes each request to the MCP handler
│   ├── server.ts            createServer(): builds a new server and adds the tools
│   └── tools/
│       ├── greet.ts         the greet tool
│       └── get-time.ts      the get_time tool
├── test/
│   └── stateless.test.ts    20 calls at once, each must get its own name back
├── NOTES.md                 how to run, test and deploy
├── PLAN.md                  this file
├── claude.png, chatgpt.png  screenshots of the greet tool
└── README.md                bootcamp's file, not touched
```

`cf init` was run in a temporary folder, because this folder already had files. Only the files above were written here.

## How a request flows

1. Claude sends a request to `/mcp`.
2. `index.ts` hands it to the handler, which is created **once**.
3. The handler calls `createServer()`, which builds a **new** server for this request only.
4. The tool runs and the answer goes back.
5. The server is thrown away.

**Why a new server each time?** One running Worker serves many people at once. If they shared one server object, one person's data could leak into another person's answer.

## The two tools

| Tool | Input | Output |
| --- | --- | --- |
| `greet` | `name` (required) | A friendly greeting |
| `get_time` | `timezone` (optional, for example `Asia/Karachi`; default `UTC`, agreed) | The current time, or a clear error for a wrong timezone |

Both are marked **read only** (they change nothing). Both return a short text and structured data (the same answer in a form a program can read).

## Packages and versions

| Package | Version | What it does |
| --- | --- | --- |
| `cf` | 1.2.0 | Cloudflare's command tool: run and deploy |
| `agents` | 0.37.1 | Gives us `createMcpHandler` |
| `@modelcontextprotocol/server` | 2.4.0 | The MCP server library (2.6.0 is newer, but `agents` 0.37.1 asks for exactly 2.4.0) |
| `zod` | 4.6.7 | Writes the schemas |
| `typescript` | 7.1.2 | Checks types |
| `vite`, `@cloudflare/vite-plugin` | 8.4.4, 2.2.0 | Builds the code |
| `vitest`, `@cloudflare/vitest-plugin` | 5.1.2, 1.13.0 | Runs tests inside the Workers runtime |
| `@types/node` | 26.6.12 | Type information for Node.js features |
| `@modelcontextprotocol/inspector` | 2.19.0 | A test screen for calling tools by hand (run with `npx`) |

## Choices, and why not the other way

| Choice | Instead of | Why |
| --- | --- | --- |
| Remote server | Local (stdio) server | claude.ai on the web and ChatGPT cannot reach a program on your laptop |
| `createMcpHandler` | `McpAgent` class | `McpAgent` is deprecated (no longer recommended) |
| MCP library v2 | `@modelcontextprotocol/sdk` | That one is the old v1 |
| `cloudflare.config.ts` | `wrangler.jsonc` | The bootcamp now uses the newer `cf` tool |
| No sign-in | Adding login now | Login is step 04 |
| Plain `vite` and `vitest`, checked with `tsc` | `vite-plus` (the `cf init` default) | The bootcamp's stack names plain Vite, Vitest and `tsc`; `vite-plus` is an extra wrapper we do not need |

## What was done

| Step | Result |
| --- | --- |
| Create the project and install packages | Done |
| Write the server and the two tools | Done |
| `npm run typecheck` | No errors |
| Call both tools locally with the MCP Inspector | Both answered; a bad timezone gave a clear error |
| 20 calls at once (`npm test`) | 1 test passed |
| Deploy with `npm run deploy` | Live at the URL above |
| Connect from Claude | `greet` call shown in `claude.png` |
| Connect from ChatGPT | Greeting shown; `chatgpt.png` still needs to show the tool call |
| Commit, tag `step-01-done`, push | You do this in GitHub Desktop |

## Problems met, and the fixes

| Problem | Cause | Fix |
| --- | --- | --- |
| The test timed out | The first request takes about 2 seconds to warm up, and the default limit is 5 | Gave the test 30 seconds |
| First deploy stopped | The account had no `workers.dev` subdomain | Registered one in the dashboard |
| Live URL failed just after deploy | The new subdomain's certificate was not ready | Waited about a minute |

## Explain it to others

"I am building a small remote MCP server on Cloudflare. It has two tools, one that greets you and one that tells the time. Claude connects to it through a web address ending in `/mcp`. The server keeps no memory: every request gets a fresh server, so users can never see each other's data. I test this by sending 20 requests at once and checking every answer."

## Key points

- Two tools, no sign-in, no database.
- One handler, a new server for every request.
- Deploy only when you ask. You commit and push yourself.
