"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Bus, Clock, ArrowRight } from "lucide-react"

// Mock data for demonstration
const mockBusStops = [
  { id: "1", name: "Central Station", routes: ["5", "8", "12"], status: "active" },
  { id: "2", name: "Mall Junction", routes: ["8", "15"], status: "active" },
  { id: "3", name: "University Campus", routes: ["12", "20"], status: "active" },
  { id: "4", name: "Hospital District", routes: ["5", "15"], status: "maintenance" },
  { id: "5", name: "Tech Park", routes: ["20", "25"], status: "active" },
]

const mockBuses = [
  { id: "101", route: "5", currentStop: "Central Station", nextStop: "City Hall", status: "on-time", occupancy: 65 },
  {
    id: "203",
    route: "8",
    currentStop: "Mall Junction",
    nextStop: "Shopping District",
    status: "delayed",
    occupancy: 80,
  },
  { id: "305", route: "12", currentStop: "University Campus", nextStop: "Library", status: "on-time", occupancy: 45 },
]

const mockRoutes = [
  {
    id: "5",
    name: "Downtown Express",
    stops: ["Central Station", "City Hall", "Shopping District", "Business Center", "Mall Junction"],
    status: "active",
  },
  {
    id: "8",
    name: "University Loop",
    stops: ["Mall Junction", "University Campus", "Student Housing", "Library", "Sports Complex"],
    status: "active",
  },
  {
    id: "12",
    name: "Mall Connector",
    stops: ["Central Station", "University Campus", "Park Avenue", "Medical Center", "Mall Junction"],
    status: "active",
  },
]

interface RouteListViewProps {
  mode: "admin" | "commuter"
  onStopClick?: (stop: any) => void
  onBusClick?: (bus: any) => void
}

export function RouteListView({ mode, onStopClick, onBusClick }: RouteListViewProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
      case "on-time":
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            {status === "active" ? "Active" : "On Time"}
          </Badge>
        )
      case "delayed":
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">Delayed</Badge>
      case "maintenance":
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">Maintenance</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Bus Stops List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Bus Stops
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockBusStops.map((stop) => (
              <div
                key={stop.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                onClick={() => onStopClick?.(stop)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">{stop.name}</p>
                    <div className="flex gap-1 mt-1">
                      {stop.routes.map((route) => (
                        <Badge key={route} variant="outline" className="text-xs">
                          Route {route}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(stop.status)}
                  {mode === "admin" && (
                    <Button size="sm" variant="outline">
                      Edit
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Buses List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bus className="h-5 w-5" />
            Active Buses
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockBuses.map((bus) => (
              <div
                key={bus.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                onClick={() => onBusClick?.(bus)}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-3 h-3 rounded-full ${bus.status === "on-time" ? "bg-green-500" : "bg-yellow-500"}`}
                  ></div>
                  <div>
                    <p className="font-medium">
                      Bus #{bus.id} - Route {bus.route}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>At: {bus.currentStop}</span>
                      <ArrowRight className="h-3 w-3" />
                      <span>Next: {bus.nextStop}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-sm text-muted-foreground">{bus.occupancy}% full</div>
                  {getStatusBadge(bus.status)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Routes Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Route Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockRoutes.map((route) => (
              <div key={route.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-medium">
                      Route {route.id} - {route.name}
                    </h4>
                    <p className="text-sm text-muted-foreground">{route.stops.length} stops</p>
                  </div>
                  {getStatusBadge(route.status)}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {route.stops.map((stop, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span className="px-2 py-1 bg-muted rounded text-xs">{stop}</span>
                      {index < route.stops.length - 1 && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
