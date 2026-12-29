import type { InputRecord, InputSample } from "@notchengine/plugin-sdk"
import { limit, readings } from "../readings"

function usage(rows: readonly InputRecord[], model?: string) {
  const selected = model?.trim().toLowerCase().replace(/ \([^()]*\)$/, "")
  const family = selected && /claude|gpt/.test(selected) ? /claude|gpt/i : /gemini/i
  const exact = selected && rows.find(row => row.description?.split(":").slice(1).join(":").split(",")
    .some(name => name.trim().toLowerCase() === selected))
  const group = (exact || rows.find(row => family.test(row.group ?? "")) ||
    rows.find(row => /gemini/i.test(row.group ?? "")) || rows[0])?.group
  return rows.filter(row => row.group === group).flatMap(row => {
    const period = row.period?.trim().toLowerCase() ?? ""
    const hours = period === "weekly" ? 168 : /^\d+[hd]$/.test(period)
      ? parseInt(period, 10) * (period.endsWith("d") ? 24 : 1) : 0
    return limit(hours, Math.max(0, 1 - Number(row.remaining ?? 0)), row.reset)
  }).sort((a, b) => a.hours - b.hours)
}

export function render(input: InputSample) {
  const active: InputRecord[] = []
  const waiting: InputRecord[] = []
  for (const row of input.files.activity ?? []) {
    if (row.state === "CASCADE_RUN_STATUS_CANCELING") continue
    if (Number(row.waitingSteps) > 0) waiting.push(row)
    else if (row.state === "CASCADE_RUN_STATUS_RUNNING" || row.state === "CASCADE_RUN_STATUS_BUSY") active.push(row)
  }
  // A run started with --print may also be among a shared server's trajectories,
  // so runs count only beyond the tasks already listed.
  const runs = (input.tasks ?? []).slice(active.length + waiting.length)
  return readings(input, active, waiting, input.service && usage(input.service, input.files.model?.[0]?.name), runs)
}
