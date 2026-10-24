import records from './content/experiments.json'
import type { Experiment } from './content-types'
export type { Category, Level, Experiment } from './content-types'
export const EXPERIMENTS = records as Experiment[]
