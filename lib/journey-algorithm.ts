// Core journey planning algorithms for the bus transportation system

export interface BusStop {
  id: string
  name: string
  coordinates: [number, number]
  routes: string[]
  facilities: string[]
}

export interface BusRoute {
  id: string
  name: string
  stops: string[]
  frequency: number // minutes between buses
  operatingHours: { start: string; end: string }
  fare: number
}

export interface JourneySegment {
  type: "walk" | "bus" | "transfer"
  from: string
  to: string
  route?: string
  busNumber?: string
  duration: number
  cost: number
  instructions: string
}

export interface JourneyPlan {
  id: string
  segments: JourneySegment[]
  totalDuration: number
  totalCost: number
  walkingTime: number
  transfers: number
  reliability: number
  carbonFootprint: number
}

// Mock data for demonstration
const mockStops: BusStop[] = [
  {
    id: "central",
    name: "Central Station",
    coordinates: [0, 0],
    routes: ["R1", "R2", "R5"],
    facilities: ["shelter", "bench", "wifi"],
  },
  { id: "mall", name: "Mall Junction", coordinates: [2, 1], routes: ["R2", "R8"], facilities: ["shelter", "bench"] },
  {
    id: "university",
    name: "University Campus",
    coordinates: [3, 2],
    routes: ["R8", "R12"],
    facilities: ["shelter", "bench", "wifi", "ticket"],
  },
  { id: "techpark", name: "Tech Park", coordinates: [1, 3], routes: ["R5", "R20"], facilities: ["shelter"] },
  {
    id: "hospital",
    name: "City Hospital",
    coordinates: [4, 1],
    routes: ["R12", "R20"],
    facilities: ["shelter", "bench", "wifi"],
  },
]

const mockRoutes: BusRoute[] = [
  {
    id: "R1",
    name: "Route 1",
    stops: ["central", "mall", "hospital"],
    frequency: 15,
    operatingHours: { start: "06:00", end: "22:00" },
    fare: 2.5,
  },
  {
    id: "R2",
    name: "Route 2",
    stops: ["central", "mall", "university"],
    frequency: 12,
    operatingHours: { start: "05:30", end: "23:00" },
    fare: 2.5,
  },
  {
    id: "R5",
    name: "Route 5",
    stops: ["central", "techpark"],
    frequency: 20,
    operatingHours: { start: "06:00", end: "21:00" },
    fare: 2.0,
  },
  {
    id: "R8",
    name: "Route 8",
    stops: ["mall", "university"],
    frequency: 10,
    operatingHours: { start: "06:00", end: "22:30" },
    fare: 1.5,
  },
  {
    id: "R12",
    name: "Route 12",
    stops: ["university", "hospital"],
    frequency: 18,
    operatingHours: { start: "06:30", end: "21:30" },
    fare: 2.0,
  },
  {
    id: "R20",
    name: "Route 20",
    stops: ["techpark", "hospital"],
    frequency: 25,
    operatingHours: { start: "07:00", end: "20:00" },
    fare: 3.0,
  },
]

// Dijkstra's algorithm implementation for shortest path
class PriorityQueue<T> {
  private items: { item: T; priority: number }[] = []

  enqueue(item: T, priority: number) {
    this.items.push({ item, priority })
    this.items.sort((a, b) => a.priority - b.priority)
  }

  dequeue(): T | undefined {
    return this.items.shift()?.item
  }

  isEmpty(): boolean {
    return this.items.length === 0
  }
}

// Calculate walking distance between two coordinates (simplified)
function calculateWalkingDistance(coord1: [number, number], coord2: [number, number]): number {
  const dx = coord1[0] - coord2[0]
  const dy = coord1[1] - coord2[1]
  return Math.sqrt(dx * dx + dy * dy) * 1000 // Convert to meters
}

// Calculate walking time (assuming 5 km/h walking speed)
function calculateWalkingTime(distance: number): number {
  return Math.round((distance / 1000) * 12) // 12 minutes per km
}

// Build graph representation of the bus network
function buildTransportGraph(): Map<string, { stop: string; route?: string; duration: number; cost: number }[]> {
  const graph = new Map<string, { stop: string; route?: string; duration: number; cost: number }[]>()

  // Initialize all stops
  mockStops.forEach((stop) => {
    graph.set(stop.id, [])
  })

  // Add bus connections
  mockRoutes.forEach((route) => {
    for (let i = 0; i < route.stops.length - 1; i++) {
      const fromStop = route.stops[i]
      const toStop = route.stops[i + 1]

      // Estimate travel time based on frequency and distance
      const travelTime = route.frequency / 2 + 5 // Wait time + travel time

      graph.get(fromStop)?.push({
        stop: toStop,
        route: route.id,
        duration: travelTime,
        cost: route.fare,
      })

      // Add reverse direction
      graph.get(toStop)?.push({
        stop: fromStop,
        route: route.id,
        duration: travelTime,
        cost: route.fare,
      })
    }
  })

  // Add walking connections between nearby stops (within 800m)
  mockStops.forEach((stop1) => {
    mockStops.forEach((stop2) => {
      if (stop1.id !== stop2.id) {
        const distance = calculateWalkingDistance(stop1.coordinates, stop2.coordinates)
        if (distance <= 800) {
          const walkTime = calculateWalkingTime(distance)
          graph.get(stop1.id)?.push({
            stop: stop2.id,
            duration: walkTime,
            cost: 0,
          })
        }
      }
    })
  })

  return graph
}

// Dijkstra's algorithm for finding shortest path
function findShortestPath(
  graph: Map<string, { stop: string; route?: string; duration: number; cost: number }[]>,
  start: string,
  end: string,
  optimizeFor: "time" | "cost" | "transfers" = "time",
): { path: string[]; routes: (string | undefined)[]; totalTime: number; totalCost: number; transfers: number } | null {
  const distances = new Map<string, number>()
  const previous = new Map<string, { stop: string; route?: string }>()
  const routes = new Map<string, string | undefined>()
  const queue = new PriorityQueue<string>()

  // Initialize distances
  mockStops.forEach((stop) => {
    distances.set(stop.id, Number.POSITIVE_INFINITY)
  })
  distances.set(start, 0)
  queue.enqueue(start, 0)

  while (!queue.isEmpty()) {
    const current = queue.dequeue()!

    if (current === end) break

    const neighbors = graph.get(current) || []

    for (const neighbor of neighbors) {
      let weight = neighbor.duration

      // Adjust weight based on optimization criteria
      if (optimizeFor === "cost") {
        weight = neighbor.cost * 10 // Scale cost to be comparable with time
      } else if (optimizeFor === "transfers") {
        // Penalize route changes
        const currentRoute = routes.get(current)
        if (currentRoute && neighbor.route && currentRoute !== neighbor.route) {
          weight += 15 // 15-minute penalty for transfers
        }
      }

      const alt = distances.get(current)! + weight

      if (alt < distances.get(neighbor.stop)!) {
        distances.set(neighbor.stop, alt)
        previous.set(neighbor.stop, { stop: current, route: neighbor.route })
        routes.set(neighbor.stop, neighbor.route)
        queue.enqueue(neighbor.stop, alt)
      }
    }
  }

  // Reconstruct path
  if (!previous.has(end)) return null

  const path: string[] = []
  const pathRoutes: (string | undefined)[] = []
  let current = end

  while (current) {
    path.unshift(current)
    const prev = previous.get(current)
    if (prev) {
      pathRoutes.unshift(prev.route)
      current = prev.stop
    } else {
      break
    }
  }

  // Calculate totals
  let totalTime = 0
  let totalCost = 0
  let transfers = 0
  let lastRoute: string | undefined

  for (let i = 0; i < path.length - 1; i++) {
    const fromStop = path[i]
    const toStop = path[i + 1]
    const route = pathRoutes[i]

    const neighbors = graph.get(fromStop) || []
    const connection = neighbors.find((n) => n.stop === toStop && n.route === route)

    if (connection) {
      totalTime += connection.duration
      totalCost += connection.cost

      if (route && lastRoute && route !== lastRoute) {
        transfers++
      }
      lastRoute = route
    }
  }

  return { path, routes: pathRoutes, totalTime, totalCost, transfers }
}

// Main journey planning function
export function planJourney(
  fromLocation: string,
  toLocation: string,
  preferences: {
    maxWalkingDistance?: number
    optimizeFor?: "time" | "cost" | "transfers"
    avoidRoutes?: string[]
  } = {},
): JourneyPlan[] {
  const graph = buildTransportGraph()

  // Find closest stops to start and end locations
  const startStop =
    mockStops.find((stop) => stop.name.toLowerCase().includes(fromLocation.toLowerCase())) || mockStops[0]

  const endStop =
    mockStops.find((stop) => stop.name.toLowerCase().includes(toLocation.toLowerCase())) ||
    mockStops[mockStops.length - 1]

  const plans: JourneyPlan[] = []

  // Generate multiple journey options with different optimization criteria
  const optimizations: ("time" | "cost" | "transfers")[] = ["time", "cost", "transfers"]

  optimizations.forEach((optimization, index) => {
    const result = findShortestPath(graph, startStop.id, endStop.id, optimization)

    if (result) {
      const segments: JourneySegment[] = []
      let walkingTime = 0

      for (let i = 0; i < result.path.length - 1; i++) {
        const fromStopId = result.path[i]
        const toStopId = result.path[i + 1]
        const route = result.routes[i]

        const fromStop = mockStops.find((s) => s.id === fromStopId)!
        const toStop = mockStops.find((s) => s.id === toStopId)!

        const neighbors = graph.get(fromStopId) || []
        const connection = neighbors.find((n) => n.stop === toStopId && n.route === route)!

        if (route) {
          // Bus segment
          const routeInfo = mockRoutes.find((r) => r.id === route)!
          segments.push({
            type: "bus",
            from: fromStop.name,
            to: toStop.name,
            route: routeInfo.name,
            busNumber: `${Math.floor(Math.random() * 900) + 100}`,
            duration: connection.duration,
            cost: connection.cost,
            instructions: `Take ${routeInfo.name} from ${fromStop.name} to ${toStop.name}`,
          })
        } else {
          // Walking segment
          walkingTime += connection.duration
          segments.push({
            type: "walk",
            from: fromStop.name,
            to: toStop.name,
            duration: connection.duration,
            cost: 0,
            instructions: `Walk from ${fromStop.name} to ${toStop.name}`,
          })
        }
      }

      // Add transfer segments where needed
      const finalSegments: JourneySegment[] = []
      let lastRoute: string | undefined

      segments.forEach((segment, idx) => {
        if (segment.type === "bus" && lastRoute && segment.route !== lastRoute && idx > 0) {
          finalSegments.push({
            type: "transfer",
            from: segments[idx - 1].to,
            to: segment.from,
            duration: 3,
            cost: 0,
            instructions: `Transfer at ${segment.from}`,
          })
        }
        finalSegments.push(segment)
        if (segment.type === "bus") lastRoute = segment.route
      })

      plans.push({
        id: `plan-${index + 1}`,
        segments: finalSegments,
        totalDuration: result.totalTime,
        totalCost: result.totalCost,
        walkingTime,
        transfers: result.transfers,
        reliability: Math.random() * 0.3 + 0.7, // 70-100% reliability
        carbonFootprint: result.totalCost * 0.5, // Simplified carbon calculation
      })
    }
  })

  // Sort by total duration and remove duplicates
  return plans
    .filter(
      (plan, index, self) =>
        index === self.findIndex((p) => p.totalDuration === plan.totalDuration && p.totalCost === plan.totalCost),
    )
    .sort((a, b) => a.totalDuration - b.totalDuration)
    .slice(0, 3) // Return top 3 options
}
