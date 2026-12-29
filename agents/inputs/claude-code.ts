import type { InputRecord, InputSample } from "@notchengine/plugin-sdk"
import { limit, readings } from "../readings"

function usage(rows: readonly InputRecord[]) {
  for (const row of rows) {
    const result = [...limit(5, Number(row.short) / 100, row.shortReset),
      ...limit(168, Number(row.long) / 100, row.longReset)]
    if (result.length) return result
  }
  return []
}

export function render(input: InputSample) {
  const sessions = input.files.sessions
  const active = sessions?.filter(row => row.state === "busy") ?? []
  const waiting = sessions?.filter(row => row.state === "waiting") ?? []
  const running = input.running !== undefined && sessions ? sessions.length > 0 : input.running
  return readings(running === undefined ? input : { ...input, running }, active, waiting,
    input.service && usage(input.service))
}
