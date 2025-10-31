"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import {
  addMessageListener,
  removeMessageListener,
  addBroadcastListener,
  removeBroadcastListener,
  type Message,
  type BroadcastMessage,
} from "@/lib/communication-system"

export interface BusLocation {
  id: string
  route: string
  lat: number
  lng: number
  status: "on-time" | "delayed" | "early"
  nextStop: string
  capacity: number
  occupancy: number
  lastUpdate: Date
}

export interface StopArrival {
  stopId: string
  stopName: string
  arrivals: {
    busId: string
    route: string
    estimatedArrival: number // minutes
    status: "on-time" | "delayed" | "early"
    confidence: number // percentage
  }[]
}

export interface SystemAlert {
  id: string
  type: "delay" | "disruption" | "maintenance" | "weather" | "info"
  title: string
  message: string
  routes: string[]
  severity: "low" | "medium" | "high"
  timestamp: Date
  active: boolean
}

interface RealTimeContextType {
  busLocations: BusLocation[]
  stopArrivals: StopArrival[]
  systemAlerts: SystemAlert[]
  messages: Message[]
  broadcasts: BroadcastMessage[]
  isConnected: boolean
  lastUpdate: Date | null
}

const RealTimeContext = createContext<RealTimeContextType | undefined>(undefined)

export function RealTimeProvider({ children }: { children: React.ReactNode }) {
  const [busLocations, setBusLocations] = useState<BusLocation[]>([])
  const [stopArrivals, setStopArrivals] = useState<StopArrival[]>([])
  const [systemAlerts, setSystemAlerts] = useState<SystemAlert[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [broadcasts, setBroadcasts] = useState<BroadcastMessage[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  useEffect(() => {
    const handleNewMessage = (message: Message) => {
      setMessages((prev) => [message, ...prev.slice(0, 49)]) // Keep last 50 messages
    }

    const handleNewBroadcast = (broadcast: BroadcastMessage) => {
      setBroadcasts((prev) => [broadcast, ...prev.slice(0, 19)]) // Keep last 20 broadcasts
    }

    addMessageListener(handleNewMessage)
    addBroadcastListener(handleNewBroadcast)

    return () => {
      removeMessageListener(handleNewMessage)
      removeBroadcastListener(handleNewBroadcast)
    }
  }, [])

  // Simulate real-time data updates
  useEffect(() => {
    // Initialize with mock data
    const initializeMockData = () => {
      const mockBuses: BusLocation[] = [
        {
          id: "101",
          route: "Route 5",
          lat: 40.7128 + Math.random() * 0.01,
          lng: -74.006 + Math.random() * 0.01,
          status: "on-time",
          nextStop: "Central Station",
          capacity: 45,
          occupancy: 32,
          lastUpdate: new Date(),
        },
        {
          id: "203",
          route: "Route 8",
          lat: 40.7589 + Math.random() * 0.01,
          lng: -73.9851 + Math.random() * 0.01,
          status: "delayed",
          nextStop: "Mall Junction",
          capacity: 40,
          occupancy: 38,
          lastUpdate: new Date(),
        },
        {
          id: "305",
          route: "Route 12",
          lat: 40.7505 + Math.random() * 0.01,
          lng: -73.9934 + Math.random() * 0.01,
          status: "on-time",
          nextStop: "University Campus",
          capacity: 50,
          occupancy: 25,
          lastUpdate: new Date(),
        },
      ]

      const mockArrivals: StopArrival[] = [
        {
          stopId: "1",
          stopName: "Central Station",
          arrivals: [
            { busId: "101", route: "Route 5", estimatedArrival: 2, status: "on-time", confidence: 95 },
            { busId: "407", route: "Route 15", estimatedArrival: 8, status: "delayed", confidence: 85 },
            { busId: "509", route: "Route 20", estimatedArrival: 12, status: "on-time", confidence: 90 },
          ],
        },
        {
          stopId: "2",
          stopName: "Mall Junction",
          arrivals: [
            { busId: "203", route: "Route 8", estimatedArrival: 5, status: "delayed", confidence: 80 },
            { busId: "611", route: "Route 25", estimatedArrival: 15, status: "on-time", confidence: 92 },
          ],
        },
      ]

      const mockAlerts: SystemAlert[] = [
        {
          id: "1",
          type: "delay",
          title: "Route 8 Delays",
          message: "Heavy traffic on Main Street causing 10-15 minute delays",
          routes: ["Route 8"],
          severity: "medium",
          timestamp: new Date(Date.now() - 5 * 60 * 1000),
          active: true,
        },
        {
          id: "2",
          type: "maintenance",
          title: "Bus Stop Maintenance",
          message: "University Campus stop temporarily relocated 50m north",
          routes: ["Route 12", "Route 20"],
          severity: "low",
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          active: true,
        },
      ]

      setBusLocations(mockBuses)
      setStopArrivals(mockArrivals)
      setSystemAlerts(mockAlerts)
      setIsConnected(true)
      setLastUpdate(new Date())
    }

    initializeMockData()

    // Simulate real-time updates every 30 seconds
    const updateInterval = setInterval(() => {
      setBusLocations((prev) =>
        prev.map((bus) => ({
          ...bus,
          lat: bus.lat + (Math.random() - 0.5) * 0.001, // Small random movement
          lng: bus.lng + (Math.random() - 0.5) * 0.001,
          occupancy: Math.max(0, Math.min(bus.capacity, bus.occupancy + Math.floor(Math.random() * 6) - 3)),
          lastUpdate: new Date(),
        })),
      )

      setStopArrivals((prev) =>
        prev.map((stop) => ({
          ...stop,
          arrivals: stop.arrivals.map((arrival) => ({
            ...arrival,
            estimatedArrival: Math.max(0, arrival.estimatedArrival - 0.5), // Decrease by 30 seconds
            confidence: Math.max(70, Math.min(99, arrival.confidence + Math.floor(Math.random() * 6) - 3)),
          })),
        })),
      )

      setLastUpdate(new Date())
    }, 30000)

    // Simulate connection status changes
    const connectionInterval = setInterval(() => {
      setIsConnected((prev) => {
        if (!prev) {
          return true
        }
        // Occasionally simulate brief disconnections
        if (Math.random() < 0.05) {
          setTimeout(() => {
            setIsConnected(true)
          }, 3000)
          return false
        }
        return true
      })
    }, 60000)

    return () => {
      clearInterval(updateInterval)
      clearInterval(connectionInterval)
    }
  }, [])

  return (
    <RealTimeContext.Provider
      value={{
        busLocations,
        stopArrivals,
        systemAlerts,
        messages,
        broadcasts,
        isConnected,
        lastUpdate,
      }}
    >
      {children}
    </RealTimeContext.Provider>
  )
}

export function useRealTime() {
  const context = useContext(RealTimeContext)
  if (context === undefined) {
    throw new Error("useRealTime must be used within a RealTimeProvider")
  }
  return context
}
