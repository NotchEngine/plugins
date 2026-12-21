import type { InputRecord, InputResult, InputSample } from "@notchengine/plugin-sdk"
import type { Readings, Window } from "./types"

export function limit(hours: number, used: number, reset?: string): Window[] {
  if (!Number.isFinite(hours) || !Number.isFinite(used) || hours <= 0 || used < 0) return []
  const resetsAt = !reset ? NaN : /^\d+$/.test(reset) ? Number(reset) : Date.parse(reset) / 1000
  if (Number.isFinite(resetsAt) && resetsAt <= Date.now() / 1000) return [{hours, used: 0}]
  return [{hours, used: Math.min(1, used), ...(resetsAt > 0 && resetsAt <= 4102444800 ? {resetsAt} : {})}]
}

export function readings(input: InputSample, active: readonly InputRecord[], waiting: readonly InputRecord[],
                         windows?: Window[]): InputResult<Readings> {
  const values: Readings = {}
  if (input.running !== undefined) {
    values.activity = {
      running: input.running || active.length > 0 || waiting.length > 0,
      count: active.length,
      ...(waiting.length ? { waiting: waiting.length } : {})
    }
  }
  if (input.pending) values.pending = true
  if (windows) values.windows = windows.slice(0, 2)

  // The native host resolves just one private title for each displayed source.
  const visible = waiting.length ? waiting : active
  return { values, title: values.activity && visible.length === 1 ? visible[0]?.title : undefined }
}
