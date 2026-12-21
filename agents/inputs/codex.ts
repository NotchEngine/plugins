import type { InputRecord, InputSample } from "@notchengine/plugin-sdk"
import { limit, readings } from "../readings"

function usage(logs: readonly InputRecord[]) {
  for (const row of logs) {
    const result = ["primary", "secondary"].flatMap(key => {
      const minutes = Number(row[key + "_window_minutes"])
      if (!(minutes > 0)) return []
      return limit(Math.max(1, Math.round(minutes / 60)), Number(row[key + "_used_percent"]) / 100,
        row[key + "_resets_at"])
    })
    if (result.length) return result
  }
  return []
}

// The signed selectors admit only user-facing requests and tool replies.
// A parallel tool's reply must not clear an outstanding question.
function needsUser(log: InputRecord): boolean {
  const open = new Set<string>()
  for (const item of log.history ?? []) {
    if (!item.reference) continue
    if (item.kind === "function_call") open.add(item.reference)
    if (item.kind === "function_call_output") open.delete(item.reference)
  }
  return open.size > 0
}

export function render(input: InputSample) {
  const logs = input.files.logs
  const active: InputRecord[] = []
  const waiting: InputRecord[] = []
  const now = Date.now() / 1000
  for (const log of logs ?? []) {
    if (log.event !== "task_started" || !(now - Number(log.modified) < 600)) continue
    if (needsUser(log)) waiting.push(log)
    else active.push(log)
  }
  return readings(input, active, waiting, logs && usage(logs))
}
