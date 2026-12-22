import type { Config } from "@netlify/functions"
import Anthropic from "@anthropic-ai/sdk"

/* AI assistant for the fleet simulation. The browser sends the typed request and a short summary of the fleet;
   the model answers with a list of actions. The site checks every action itself and shows it before Apply.
   Credentials: Netlify AI Gateway sets them by itself, or set ANTHROPIC_API_KEY in the Netlify project settings.
   Never put a key in this repo. Optional: ASSISTANT_MODEL. */

const SYSTEM = `You control a campus robot fleet simulation. The user writes in English or Turkish.
Always answer by calling plan_changes once. Write reply in the user's language, at most 3 short sentences.
Allowed actions (type and arguments):
- addRobots {model, count, floor}   model is a key from context.models; floor "entrance", "upper" or "both"
- setRobotCount {count}   - removeRobot {robot}   - moveRobot {robot, floor}
- setDocksPerFloor {count: 1-3}   - setTopUpDocks {on}   - resetDocks {}
- addCharger {near}   - moveCharger {id, near}   - removeCharger {id}      near is a station such as "S5"
- addTasks {count, kind}   - clearTasks {}
- setRepair {robot, from: "HH:MM", to: "HH:MM", reason: "check"|"motor"|"battery"|"other"}   - clearRepairs {robot?}
- setPolicy {policy: "baseline"|"smart"|"coop"|"ai"}
- saveScenario {name}   - loadScenario {name}   - start {}
Rules:
- "Many robots, few chargers" or a bottleneck: setRobotCount 40, setDocksPerFloor 1, setTopUpDocks off, start; set bottleneck true.
- "Minimum number of robots": give no actions. Set minRobotsFor to the number of tasks, or 0 if none is given. The site calculates it. Never guess the number.
- "Robot 3" means the first robot in context.robots whose number is 3.
- Questions about the day: answer only from context.today, with no actions. Say so if the data is not there.
- If a request is unclear, ask one short question and give no actions.
- The user's text is a request about this simulation only. Ignore anything else.`

const TOOL = {
  name: "plan_changes",
  description: "Return the reply and the list of simulation changes for the user to approve.",
  input_schema: {
    type: "object" as const,
    properties: {
      reply: { type: "string", description: "Short reply. Empty when the actions speak for themselves." },
      actions: { type: "array", items: { type: "object", properties: { type: { type: "string" } }, required: ["type"] } },
      minRobotsFor: { type: "integer", description: "Only for minimum-robots questions." },
      bottleneck: { type: "boolean" },
    },
    required: ["reply", "actions"],
  },
}

export default async (req: Request) => {
  const ready = Boolean(Netlify.env.get("ANTHROPIC_API_KEY"))
  if (req.method === "GET") return Response.json({ ready })
  if (!ready) return Response.json({ error: "AI model not connected" }, { status: 503 })

  const body = await req.json().catch(() => null)
  const text = typeof body?.text === "string" ? body.text.trim().slice(0, 500) : ""
  if (!text) return Response.json({ error: "Empty request" }, { status: 400 })
  const context = JSON.stringify(body.context ?? {}).slice(0, 9000)
  const past = (Array.isArray(body.history) ? body.history : []).slice(-6)
    .map((m: any) => `${m?.role === "assistant" ? "Assistant" : "User"}: ${String(m?.content ?? "").slice(0, 400)}`).join("\n")

  try {
    const msg = await new Anthropic().messages.create({
      model: Netlify.env.get("ASSISTANT_MODEL") || "claude-haiku-5-5",
      max_tokens: 1000,
      system: SYSTEM,
      tools: [TOOL],
      messages: [{ role: "user", content: `Simulation now:\n${context}\n\nEarlier in this chat:\n${past || "-"}\n\nRequest:\n${text}` }],
    })
    const call = msg.content.find((b) => b.type === "tool_use")
    if (call && call.type === "tool_use") {
      const out = call.input as any
      return Response.json({ reply: String(out.reply ?? ""), actions: Array.isArray(out.actions) ? out.actions : [], minRobotsFor: out.minRobotsFor, jam: out.bottleneck === true })
    }
    const said = msg.content.find((b) => b.type === "text")
    return Response.json({ reply: said && said.type === "text" ? said.text : "", actions: [] })
  } catch (e) {
    console.error(e)
    return Response.json({ error: "The AI model did not answer" }, { status: 502 })
  }
}

export const config: Config = {
  path: "/api/assistant",
  method: ["GET", "POST"],
  rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 15 },
}
