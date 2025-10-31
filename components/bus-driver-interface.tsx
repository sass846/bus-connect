"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MapPin, Clock, Users, Plus, Trash2, Send, Menu, X, Navigation } from "lucide-react"
import {
  addStopToRoute,
  removeStopFromRoute,
  addRouteUpdateListener,
  removeRouteUpdateListener,
} from "@/lib/dynamic-route-manager"

interface BusStop {
  id: string
  name: string
  coordinates: [number, number]
  estimatedArrival?: string
}

interface RouteUpdate {
  id: string
  type: "add" | "remove"
  stopName: string
  timestamp: string
  reason: string
}

export function BusDriverInterface() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("tracking") // Changed default tab to tracking
  const [currentRoute, setCurrentRoute] = useState<BusStop[]>([
    { id: "1", name: "Central Station", coordinates: [40.7128, -74.006], estimatedArrival: "09:00" },
    { id: "2", name: "City Mall", coordinates: [40.7589, -73.9851], estimatedArrival: "09:15" },
    { id: "3", name: "University Campus", coordinates: [40.7831, -73.9712], estimatedArrival: "09:30" },
    { id: "4", name: "Hospital", coordinates: [40.7505, -73.9934], estimatedArrival: "09:45" },
    { id: "5", name: "Airport Terminal", coordinates: [40.6413, -73.7781], estimatedArrival: "10:00" },
  ])

  const [currentStationIndex, setCurrentStationIndex] = useState(0)
  const [stationStatus, setStationStatus] = useState<"arrived" | "departed">("departed")

  const [newStopName, setNewStopName] = useState("")
  const [delayMinutes, setDelayMinutes] = useState("")
  const [routeUpdates, setRouteUpdates] = useState<RouteUpdate[]>([])
  const [passengers, setPassengers] = useState(12)
  const [isRecalculating, setIsRecalculating] = useState(false)

  // Mock user data for driver app
  const user = {
    name: "John Driver",
    busId: "BUS-001",
    routeId: "ROUTE-A",
    id: "driver-001",
  }

  const handleStationAction = () => {
    if (stationStatus === "arrived") {
      // Change to departed and move to next station
      setStationStatus("departed")
      setTimeout(() => {
        if (currentStationIndex < currentRoute.length - 1) {
          setCurrentStationIndex(currentStationIndex + 1)
          setStationStatus("arrived")
        }
      }, 500)
    } else {
      // Change to arrived
      setStationStatus("arrived")
    }
  }

  const getPastStation = () => {
    if (currentStationIndex === 0) return null
    return currentRoute[currentStationIndex - 1]
  }

  const getCurrentStation = () => {
    return currentRoute[currentStationIndex]
  }

  const getNextStation = () => {
    if (currentStationIndex >= currentRoute.length - 1) return null
    return currentRoute[currentStationIndex + 1]
  }

  useEffect(() => {
    const handleRouteUpdate = (update: any) => {
      setRouteUpdates((prev) => [update, ...prev])
      setIsRecalculating(true)
      setTimeout(() => {
        setIsRecalculating(false)
        alert(
          `Route recalculated! ${update.type === "add_stop" ? "New stop added" : "Stop removed"} and optimal path updated.`,
        )
      }, 2000)
    }

    addRouteUpdateListener(handleRouteUpdate)

    return () => {
      removeRouteUpdateListener(handleRouteUpdate)
    }
  }, [])

  const addStop = () => {
    if (!newStopName.trim()) return

    try {
      const update = addStopToRoute(
        user?.busId || "BUS-001",
        user?.routeId || "ROUTE-A",
        newStopName,
        currentRoute.length,
        user?.id || "driver-001",
        "Driver requested stop addition",
      )

      const newStop: BusStop = {
        id: update.stopId,
        name: newStopName,
        coordinates: [40.75 + Math.random() * 0.1, -73.98 + Math.random() * 0.1],
        estimatedArrival: "TBD",
      }

      setCurrentRoute([...currentRoute, newStop])
      setNewStopName("")
    } catch (error) {
      alert(`Error adding stop: ${error}`)
    }
  }

  const removeStop = (stopId: string) => {
    const stop = currentRoute.find((s) => s.id === stopId)
    if (!stop) return

    try {
      const update = removeStopFromRoute(
        user?.busId || "BUS-001",
        user?.routeId || "ROUTE-A",
        stopId,
        user?.id || "driver-001",
        "Driver removed stop",
      )

      setCurrentRoute(currentRoute.filter((s) => s.id !== stopId))
    } catch (error) {
      alert(`Error removing stop: ${error}`)
    }
  }

  const broadcastDelay = () => {
    if (!delayMinutes) return

    alert(`Delay of ${delayMinutes} minutes broadcasted to all passengers on this route.`)
    setDelayMinutes("")
  }

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    setIsMobileMenuOpen(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <h1 className="text-xl md:text-3xl font-bold text-gray-900 dark:text-white truncate">
                BusConnect Driver Dashboard
              </h1>
              <p className="text-sm md:text-base text-gray-600 dark:text-gray-300 truncate">
                {user?.name} | Bus: {user?.busId} | Route: {user?.routeId}
              </p>
            </div>
            <div className="md:hidden">
              <Button variant="ghost" size="sm" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
          {isMobileMenuOpen && (
            <div className="md:hidden mt-4 pt-4 border-t space-y-4">
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300">Navigation</h3>
                <div className="grid grid-cols-1 gap-2">
                  <Button
                    variant={activeTab === "tracking" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handleTabChange("tracking")}
                    className="justify-start"
                  >
                    <Navigation className="h-4 w-4 mr-2" />
                    Station Tracking
                  </Button>
                  <Button
                    variant={activeTab === "route" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handleTabChange("route")}
                    className="justify-start"
                  >
                    <MapPin className="h-4 w-4 mr-2" />
                    Route Management
                  </Button>
                  <Button
                    variant={activeTab === "delays" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handleTabChange("delays")}
                    className="justify-start"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Broadcast Delays
                  </Button>
                  <Button
                    variant={activeTab === "updates" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handleTabChange("updates")}
                    className="justify-start"
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Route Updates
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm text-gray-600 dark:text-gray-300">Current Passengers</p>
                  <p className="text-xl md:text-2xl font-bold text-foreground">{passengers}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-green-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm text-gray-600 dark:text-gray-300">Current Stop</p>
                  <p className="text-base md:text-lg font-semibold text-foreground truncate">
                    {getCurrentStation()?.name || "End of Route"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="sm:col-span-2 lg:col-span-1">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-orange-600 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Status</p>
                  <p className="text-base md:text-lg font-semibold text-foreground capitalize">{stationStatus}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <div className="relative">
            <TabsList className="hidden md:grid w-full grid-cols-4">
              <TabsTrigger value="tracking">Station Tracking</TabsTrigger>
              <TabsTrigger value="route">Route Management</TabsTrigger>
              <TabsTrigger value="delays">Broadcast Delays</TabsTrigger>
              <TabsTrigger value="updates">Route Updates</TabsTrigger>
            </TabsList>
            <div className="md:hidden">
              <TabsList className="flex overflow-x-auto pb-2 scrollbar-hide w-full">
                <div className="flex space-x-2 min-w-max">
                  <TabsTrigger value="tracking" className="flex-shrink-0 min-w-[120px] text-sm">
                    Tracking
                  </TabsTrigger>
                  <TabsTrigger value="route" className="flex-shrink-0 min-w-[120px] text-sm">
                    Route
                  </TabsTrigger>
                  <TabsTrigger value="delays" className="flex-shrink-0 min-w-[120px] text-sm">
                    Delays
                  </TabsTrigger>
                  <TabsTrigger value="updates" className="flex-shrink-0 min-w-[120px] text-sm">
                    Updates
                  </TabsTrigger>
                </div>
              </TabsList>
            </div>
          </div>

          <TabsContent value="tracking" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Past Station Card */}
              <Card className="opacity-75">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-gray-500" />
                    Past Station
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {getPastStation() ? (
                    <div className="space-y-2">
                      <h3 className="text-xl font-semibold text-foreground">{getPastStation()?.name}</h3>
                      <p className="text-sm text-muted-foreground">Departed</p>
                      <Badge variant="secondary" className="text-xs">
                        Completed
                      </Badge>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No previous station</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Next Station Card */}
              <Card className="border-2 border-blue-200 dark:border-blue-800">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Navigation className="h-5 w-5 text-blue-600" />
                    {stationStatus === "departed" ? "Next Station" : "Current Station"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {getCurrentStation() ? (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <h3 className="text-xl font-semibold text-foreground">{getCurrentStation()?.name}</h3>
                        <p className="text-sm text-muted-foreground">ETA: {getCurrentStation()?.estimatedArrival}</p>
                        <Badge variant={stationStatus === "arrived" ? "default" : "outline"} className="text-xs">
                          {stationStatus === "arrived" ? "At Station" : "En Route"}
                        </Badge>
                      </div>
                      <Button
                        onClick={handleStationAction}
                        className="w-full"
                        variant={stationStatus === "arrived" ? "destructive" : "default"}
                      >
                        {stationStatus === "arrived" ? "Departed" : "Arrived"}
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">End of route reached</p>
                      <Badge variant="secondary" className="text-xs mt-2">
                        Route Complete
                      </Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Route Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Route Progress</CardTitle>
                <CardDescription>
                  Station {currentStationIndex + 1} of {currentRoute.length}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Progress</span>
                    <span>{Math.round(((currentStationIndex + 1) / currentRoute.length) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${((currentStationIndex + 1) / currentRoute.length) * 100}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="route" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex flex-col sm:flex-row sm:items-center gap-2 text-lg md:text-xl">
                  Current Route
                  {isRecalculating && (
                    <Badge variant="secondary" className="animate-pulse text-xs">
                      Recalculating...
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription className="text-sm">Manage stops on your current route</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    placeholder="Enter new stop name"
                    value={newStopName}
                    onChange={(e) => setNewStopName(e.target.value)}
                    disabled={isRecalculating}
                    className="flex-1"
                  />
                  <Button onClick={addStop} className="flex items-center gap-2 text-sm" disabled={isRecalculating}>
                    <Plus className="h-4 w-4" />
                    Add Stop
                  </Button>
                </div>

                {isRecalculating && (
                  <Alert>
                    <Clock className="h-4 w-4" />
                    <AlertDescription className="text-sm">
                      Recalculating optimal route and notifying all passengers...
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  {currentRoute.map((stop, index) => (
                    <div key={stop.id} className="flex items-center justify-between p-3 bg-card border rounded-lg">
                      <div className="flex items-center space-x-3 min-w-0 flex-1">
                        <Badge variant="outline" className="flex-shrink-0 text-xs">
                          {index + 1}
                        </Badge>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm md:text-base truncate text-foreground">{stop.name}</p>
                          <p className="text-xs md:text-sm text-muted-foreground">ETA: {stop.estimatedArrival}</p>
                        </div>
                      </div>
                      {index > 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeStop(stop.id)}
                          className="text-red-600 hover:text-red-700 flex-shrink-0 ml-2"
                          disabled={isRecalculating}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="delays" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg md:text-xl">Broadcast Delay</CardTitle>
                <CardDescription className="text-sm">Notify all passengers about delays</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    type="number"
                    placeholder="Delay in minutes"
                    value={delayMinutes}
                    onChange={(e) => setDelayMinutes(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={broadcastDelay} className="flex items-center gap-2 text-sm">
                    <Send className="h-4 w-4" />
                    Broadcast Delay
                  </Button>
                </div>
                <Alert>
                  <Clock className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    This will send a notification to all passengers on your current route.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="updates" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg md:text-xl">Recent Route Updates</CardTitle>
                <CardDescription className="text-sm">History of route modifications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {routeUpdates.length === 0 ? (
                    <p className="text-gray-500 text-center py-4 text-sm">No route updates yet</p>
                  ) : (
                    routeUpdates.map((update) => (
                      <div
                        key={update.id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-card rounded-lg gap-2"
                      >
                        <div className="flex items-center space-x-3 min-w-0 flex-1">
                          <Badge
                            variant={update.type === "add" ? "default" : "destructive"}
                            className="text-xs flex-shrink-0"
                          >
                            {update.type === "add" ? "Added" : "Removed"}
                          </Badge>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm md:text-base truncate text-foreground">
                              {update.stopName}
                            </p>
                            <p className="text-xs md:text-sm text-muted-foreground truncate">{update.reason}</p>
                          </div>
                        </div>
                        <p className="text-xs md:text-sm text-muted-foreground flex-shrink-0">{update.timestamp}</p>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
