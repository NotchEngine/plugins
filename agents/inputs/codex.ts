import type { InputRecord, InputSample } from "@notchengine/plugin-sdk"
import { limit, readings } from "../readings"

function usage(rows: readonly InputRecord[]) {
  for (const row of rows) {
    const result = ["primary", "secondary"].flatMap(key => {
      const seconds = Number(row[key + "_window_seconds"])
      if (!(seconds > 0)) return []
      return limit(Math.max(1, Math.round(seconds / 3600)), Number(row[key + "_used_percent"]) / 100,
        row[key + "_resets_at"])
    })
    if (result.length) return result.sort((a, b) => a.hours - b.hours)
  }
  return []
}

// Codex can ask a question and go on: its message carries the questions, and it sleeps until the
// answer comes. No flag marks that. The thread still waits for as long as the latest turn's last
// answer is that message and nothing but sleeping and thinking has come after it.
function asks(row: InputRecord) {
  if (!(Number(row.asked) > 0) || row.turn === "interrupted" || row.turn === "failed" || !row.history?.length) return false
  const since = Number(row.askedAt)
  return row.history.every(item => !(Number(item.at) > since) || item.type === "sleep" || item.type === "reasoning")
}

// Codex reports each thread's own state. A flag on an active thread means it waits for the user.
export function render(input: InputSample) {
  const threads = input.files.threads?.filter(row => row.state === "active" || row.state === "idle") ?? []
  const waiting = threads.filter(row => (row.state === "active" && Number(row.flags) > 0) || asks(row))
  const active = threads.filter(row => row.state === "active" && !waiting.includes(row))
  return readings(input, active, waiting, input.service && usage(input.service))
}
