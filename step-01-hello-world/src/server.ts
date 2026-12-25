import { McpServer } from "@modelcontextprotocol/server";
import { registerGetTime } from "./tools/get-time.ts";
import { registerGreet } from "./tools/greet.ts";

// Called once for EVERY request. It builds a brand-new server, so nothing
// from one request can be seen by another. Do not cache the result.
export function createServer(): McpServer {
	const server = new McpServer({
		name: "learn-mcp-step-01",
		version: "1.0.0",
	});

	registerGreet(server);
	registerGetTime(server);

	return server;
}
