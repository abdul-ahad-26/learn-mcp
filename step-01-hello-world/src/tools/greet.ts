import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// One schema is the TypeScript type, the runtime check and the JSON Schema.
const input = z.object({
	name: z
		.string()
		.trim()
		.min(1)
		.max(100)
		.describe("The person's name, for example 'Ayesha'."),
});

const output = z.object({
	greeting: z.string(),
});

export function registerGreet(server: McpServer): void {
	server.registerTool(
		"greet",
		{
			title: "Greet someone",
			// The model reads this text to decide when to call the tool.
			description:
				"Greets a person by name with a friendly message. Use it when the user asks to greet, welcome or say hello to someone. It does not tell the time.",
			inputSchema: input,
			outputSchema: output,
			// It reads nothing and changes nothing, so clients can call it safely.
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async ({ name }) => {
			const greeting = `Hello, ${name}! Welcome to Stockroom.`;
			return {
				content: [{ type: "text", text: greeting }],
				structuredContent: { greeting },
			};
		},
	);
}
