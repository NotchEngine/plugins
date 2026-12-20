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

export function render(input: InputSample) {
  const logs = input.files.logs
  const active = logs?.filter(row => row.event === "task_started" && Date.now() / 1000 - Number(row.modified) < 600) ?? []
  return readings(input, active, logs && usage(logs))
}
