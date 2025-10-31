// Dynamic route management system for real-time route updates

import type { BusRoute } from "./journey-algorithm"

export interface RouteUpdate {
  id: string
  busId: string
  routeId: string
  type: "add_stop" | "remove_stop"
  stopId: string
  stopName: string
  position?: number // Position in route for add_stop
  timestamp: Date
  driverId: string
  reason?: string
}

export interface DynamicRoute extends BusRoute {
  originalStops: string[]
  currentStops: string[]
  updates: RouteUpdate[]
  lastModified: Date
}

// Global state for dynamic routes
const dynamicRoutes = new Map<string, DynamicRoute>()
const routeUpdateListeners: ((update: RouteUpdate) => void)[] = []

// Initialize dynamic routes from static routes
export function initializeDynamicRoutes(staticRoutes: BusRoute[]) {
  staticRoutes.forEach((route) => {
    dynamicRoutes.set(route.id, {
      ...route,
      originalStops: [...route.stops],
      currentStops: [...route.stops],
      updates: [],
      lastModified: new Date(),
    })
  })
}

// Add a route update listener
export function addRouteUpdateListener(listener: (update: RouteUpdate) => void) {
  routeUpdateListeners.push(listener)
}

// Remove a route update listener
export function removeRouteUpdateListener(listener: (update: RouteUpdate) => void) {
  const index = routeUpdateListeners.indexOf(listener)
  if (index > -1) {
    routeUpdateListeners.splice(index, 1)
  }
}

// Notify all listeners of route updates
function notifyRouteUpdate(update: RouteUpdate) {
  routeUpdateListeners.forEach((listener) => listener(update))
}

// Add a stop to a route dynamically
export function addStopToRoute(
  busId: string,
  routeId: string,
  stopName: string,
  position: number,
  driverId: string,
  reason?: string,
): RouteUpdate {
  const route = dynamicRoutes.get(routeId)
  if (!route) {
    throw new Error(`Route ${routeId} not found`)
  }

  const update: RouteUpdate = {
    id: `update-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    busId,
    routeId,
    type: "add_stop",
    stopId: `temp-${stopName.toLowerCase().replace(/\s+/g, "-")}`,
    stopName,
    position,
    timestamp: new Date(),
    driverId,
    reason,
  }

  // Update the route
  const newStops = [...route.currentStops]
  newStops.splice(position, 0, update.stopId)

  route.currentStops = newStops
  route.updates.push(update)
  route.lastModified = new Date()

  // Recalculate optimal route
  recalculateOptimalRoute(routeId)

  // Notify listeners
  notifyRouteUpdate(update)

  return update
}

// Remove a stop from a route dynamically
export function removeStopFromRoute(
  busId: string,
  routeId: string,
  stopId: string,
  driverId: string,
  reason?: string,
): RouteUpdate {
  const route = dynamicRoutes.get(routeId)
  if (!route) {
    throw new Error(`Route ${routeId} not found`)
  }

  const stopIndex = route.currentStops.indexOf(stopId)
  if (stopIndex === -1) {
    throw new Error(`Stop ${stopId} not found in route ${routeId}`)
  }

  const stopName = route.currentStops[stopIndex] // Simplified - in real app would lookup stop name

  const update: RouteUpdate = {
    id: `update-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    busId,
    routeId,
    type: "remove_stop",
    stopId,
    stopName,
    timestamp: new Date(),
    driverId,
    reason,
  }

  // Update the route
  route.currentStops = route.currentStops.filter((id) => id !== stopId)
  route.updates.push(update)
  route.lastModified = new Date()

  // Recalculate optimal route
  recalculateOptimalRoute(routeId)

  // Notify listeners
  notifyRouteUpdate(update)

  return update
}

// Recalculate optimal route using shortest path algorithm
function recalculateOptimalRoute(routeId: string) {
  const route = dynamicRoutes.get(routeId)
  if (!route || route.currentStops.length < 2) return

  // Simulate route optimization
  console.log(`[v0] Recalculating optimal route for ${routeId}`)
  console.log(`[v0] Current stops:`, route.currentStops)

  // In a real implementation, this would use the journey planning algorithm
  // to find the optimal path through all current stops

  // For now, we'll simulate the recalculation
  setTimeout(() => {
    console.log(`[v0] Route ${routeId} optimized successfully`)
  }, 1000)
}

// Get current route information
export function getCurrentRoute(routeId: string): DynamicRoute | undefined {
  return dynamicRoutes.get(routeId)
}

// Get all dynamic routes
export function getAllDynamicRoutes(): DynamicRoute[] {
  return Array.from(dynamicRoutes.values())
}

// Get recent updates for a route
export function getRouteUpdates(routeId: string, limit = 10): RouteUpdate[] {
  const route = dynamicRoutes.get(routeId)
  if (!route) return []

  return route.updates.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, limit)
}

// Get all recent updates across all routes
export function getAllRecentUpdates(limit = 20): RouteUpdate[] {
  const allUpdates: RouteUpdate[] = []

  dynamicRoutes.forEach((route) => {
    allUpdates.push(...route.updates)
  })

  return allUpdates.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, limit)
}

// Check if a route has been modified
export function isRouteModified(routeId: string): boolean {
  const route = dynamicRoutes.get(routeId)
  if (!route) return false

  return (
    route.currentStops.length !== route.originalStops.length ||
    !route.currentStops.every((stop, index) => stop === route.originalStops[index])
  )
}

// Reset a route to its original state
export function resetRouteToOriginal(routeId: string): boolean {
  const route = dynamicRoutes.get(routeId)
  if (!route) return false

  route.currentStops = [...route.originalStops]
  route.updates = []
  route.lastModified = new Date()

  return true
}

// Broadcast route change to all affected passengers
export function broadcastRouteChange(update: RouteUpdate, affectedPassengers: string[] = []) {
  const message =
    update.type === "add_stop"
      ? `New stop "${update.stopName}" added to your route`
      : `Stop "${update.stopName}" removed from your route`

  console.log(`[v0] Broadcasting to ${affectedPassengers.length} passengers: ${message}`)

  // In a real implementation, this would send push notifications or websocket messages
  // to all affected passengers
}
