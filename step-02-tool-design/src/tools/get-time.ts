import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const input = z.object({
	timezone: z
		.string()
		.trim()
		.min(1)
		.max(64)
		.optional()
		.describe(
			"An IANA timezone name such as 'Asia/Karachi' or 'America/New_York'. Defaults to 'UTC'.",
		),
});

const output = z.object({
	timezone: z.string(),
	time: z.string(),
});

export function registerGetTime(server: McpServer): void {
	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Returns the current date and time in an IANA timezone (default UTC). Use it when the user asks what time or date it is, in any city or timezone. It does not greet anyone.",
			inputSchema: input,
			outputSchema: output,
			// The answer depends on the clock, not on any outside service.
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async ({ timezone = "UTC" }) => {
			let time: string;
			try {
				time = new Intl.DateTimeFormat("en-GB", {
					timeZone: timezone,
					dateStyle: "full",
					timeStyle: "long",
				}).format(new Date());
			} catch {
				// A clear, recoverable error: the model can read it and try again.
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `'${timezone}' is not a valid IANA timezone. Try a name like 'Asia/Karachi' or 'UTC'.`,
						},
					],
				};
			}
			return {
				content: [{ type: "text", text: `${time} (${timezone})` }],
				structuredContent: { timezone, time },
			};
		},
	);
}
