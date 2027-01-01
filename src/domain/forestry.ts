import type { Factory, Machine } from './factory'

export interface WorkerAssignment {
  houseId: number
  forestId: number
  path: number[]
}

// Caminos ortogonales del muelle de cinco columnas. No se atraviesan
// parcelas sin comprar ni se salta de la última columna a la siguiente fila.
function pathsToBridge(g: Factory) {
  const roads = new Set(g.machines.filter(m => m.kind === 'road').map(m => m.slot))
  const paths = new Map<number, number[]>()
  if (!roads.has(0)) return paths
  const queue = [0]
  paths.set(0, [0])
  for (const slot of queue) {
    const neighbours = [slot - 5, slot + 5]
    if (slot % 5 > 0) neighbours.push(slot - 1)
    if (slot % 5 < 4) neighbours.push(slot + 1)
    for (const neighbour of neighbours) {
      if (neighbour < 0 || neighbour >= 20 || paths.has(neighbour)) continue
      paths.set(neighbour, [neighbour, ...paths.get(slot)!])
      // Una parcela junto al camino es un destino, nunca un puente.
      if (roads.has(neighbour)) queue.push(neighbour)
    }
  }
  return paths
}

export function roadConnected(g: Factory, slot: number) {
  return pathsToBridge(g).has(slot)
}

export function roadRequirement(g: Factory, slot: number): string | null {
  const paths = pathsToBridge(g)
  if (paths.has(slot)) return null
  if (!paths.size) return 'Coloca un camino en A1, junto al puente de la refinadora.'
  return 'Prolonga el camino desde A1 hasta tocar un lado de esta parcela.'
}

// El orden de compra resuelve empates. Mover una casa conserva su personal
// y recalcula las rutas sin guardar rutas obsoletas en la partida.
export function workerAssignments(g: Factory): WorkerAssignment[] {
  const assignments: WorkerAssignment[] = []
  if (!g.machines.some(m => m.workers > 0)) return assignments
  const paths = pathsToBridge(g)
  const forests: Machine[] = g.machines.filter(m => m.kind === 'forest' && paths.has(m.slot))
  for (const house of g.machines) {
    if (house.kind !== 'house' || !paths.has(house.slot)) continue
    for (let i = 0; i < house.workers; i++) {
      const forest = forests[assignments.length]
      if (!forest) return assignments
      assignments.push({ houseId: house.id, forestId: forest.id, path: paths.get(forest.slot)! })
    }
  }
  return assignments
}
