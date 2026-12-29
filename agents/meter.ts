import type { Meter } from "@notchengine/plugin-sdk"
import type { Window } from "./types"

export function meter(window: Window, showResetTimes: boolean): Meter {
  const { hours, used, resetsAt } = window
  return {
    label: hours === 168 ? "Weekly" : hours % 24 ? hours + "-hour" : hours / 24 + "-day",
    used,
    tone: used >= 0.9 ? "critical" : used >= 0.75 ? "warning" : "normal",
    ...(showResetTimes && resetsAt !== undefined ? { resetsAt } : {})
  }
}
