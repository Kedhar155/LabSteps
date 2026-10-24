export type Category = 'Semiconductors' | 'Quantum Physics' | 'Optics'
export type Level = 'Easy' | 'Medium' | 'Hard'
export type Column = { key: string; label: string; kind: 'number' | 'text' }
export type TableDefinition = { id: string; title: string; columns: Column[]; instructions: string[]; rows: number; context: string[]; plot?: { x: string; ys: string[]; group?: string } | null }
export type ProcedureStep = { title: string; text: string; details: string[]; tip: string; scene: string; labels: string[]; tableIds: string[]; image: string }
export type Experiment = {
  id: string; name: string; manualNumber: number | string; cat: Category; sourcePages: string; time: string; level: Level; hue: string
  description: string; materials: string[]; learning: string[]; safety: string[]; notes: string[]; cover: string
  formulas: { label: string; expression: string; notes: string }[]
  tables: TableDefinition[]; steps: ProcedureStep[]; models: { kind: string; title: string; description: string; image: string }[]
  connections?: string | null
}
