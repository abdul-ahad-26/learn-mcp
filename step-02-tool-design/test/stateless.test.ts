import { exports } from "cloudflare:workers";
import { expect, it } from "vitest";

// Stateless MCP over Streamable HTTP: each POST is a complete request.
// We read the JSON-RPC reply from either a plain JSON body or an SSE stream.
async function callTool(name: string, args: Record<string, unknown>, id: number) {
	const response = await exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method: "tools/call",
			params: { name, arguments: args },
		}),
	});
	expect(response.status).toBe(200);
	const text = await response.text();
	const json = text.startsWith("{")
		? text
		: (text.split("\n").find((line) => line.startsWith("data:")) ?? "").slice(5);
	return JSON.parse(json) as {
		result: { structuredContent: { greeting: string } };
	};
}

it("keeps no state between requests: 20 concurrent greets each get their own name", async () => {
	const names = Array.from({ length: 20 }, (_, i) => `Person${i}`);

	const replies = await Promise.all(
		names.map((name, i) => callTool("greet", { name }, i + 1)),
	);

	// An exact match proves each reply has its own name and nobody else's.
	replies.forEach((reply, i) => {
		expect(reply.result.structuredContent.greeting).toBe(
			`Hello, ${names[i]}! Welcome to Stockroom.`,
		);
	});
}, 30_000); // the first request warms up the Worker, so allow more than 5 seconds
