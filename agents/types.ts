export interface Window {
  hours: number
  used: number
  resetsAt?: number
}

export interface Readings {
  /**
   * `runs` of the `count` are processes that each run one task and quit. `front` of all the
   * tasks, and `frontWaiting` of those that wait, show in the tab or app the user has in front.
   */
  activity?: {running: boolean, count: number, waiting?: number, runs?: number, front?: number, frontWaiting?: number}
  windows?: Window[]
  pending?: boolean
}
