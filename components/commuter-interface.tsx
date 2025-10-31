"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { MapPin, Navigation, Clock, Search, CreditCard, Heart, Bus, AlertCircle, Menu, X } from "lucide-react"
import { RouteListView } from "./route-list-view"
import { FavoriteRoutes } from "./favorite-routes"
import { NotificationCenter } from "./notification-center"
import { FeedbackSystem } from "./feedback-system"
import { LiveArrivals } from "./live-arrivals"
import { addRouteUpdateListener, removeRouteUpdateListener } from "@/lib/dynamic-route-manager"

interface BusRecommendation {
  busId: string
  route: string
  arrivalTime: string
  estimatedTime: string
  status: "on-time" | "delayed" | "early"
  stops: string[]
}

export function CommuterInterface() {
  const [activeTab, setActiveTab] = useState("home")
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [startStop, setStartStop] = useState("")
  const [endStop, setEndStop] = useState("")
  const [busRecommendations, setBusRecommendations] = useState<BusRecommendation[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [routeAlerts, setRouteAlerts] = useState<any[]>([])

  const busStops = [
    "Central Station",
    "City Mall",
    "University Campus",
    "Hospital",
    "Airport Terminal",
    "Downtown Plaza",
    "Sports Complex",
    "Business District",
    "Residential Area",
    "Train Station",
  ]

  useEffect(() => {
    const handleRouteUpdate = (update: any) => {
      const alertMessage =
        update.type === "add_stop"
          ? `New stop "${update.stopName}" added to ${update.routeId}`
          : `Stop "${update.stopName}" removed from ${update.routeId}`

      setRouteAlerts((prev) => [
        {
          id: update.id,
          message: alertMessage,
          timestamp: new Date(),
          type: update.type,
          routeId: update.routeId,
        },
        ...prev.slice(0, 4),
      ]) // Keep only 5 most recent alerts
    }

    addRouteUpdateListener(handleRouteUpdate)

    return () => {
      removeRouteUpdateListener(handleRouteUpdate)
    }
  }, [])

  const findBusRoute = async () => {
    if (!startStop || !endStop) return

    setIsSearching(true)

    // Simulate API call to find best bus routes with dynamic updates
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const recommendations: BusRecommendation[] = [
      {
        busId: "BUS-101",
        route: "Route 5",
        arrivalTime: "2 min",
        estimatedTime: "25 min",
        status: "on-time",
        stops: [startStop, "Downtown Plaza", endStop],
      },
      {
        busId: "BUS-203",
        route: "Route 8",
        arrivalTime: "8 min",
        estimatedTime: "18 min",
        status: "delayed",
        stops: [startStop, endStop],
      },
      {
        busId: "BUS-305",
        route: "Route 12",
        arrivalTime: "15 min",
        estimatedTime: "22 min",
        status: "on-time",
        stops: [startStop, "Business District", "City Mall", endStop],
      },
    ]

    setBusRecommendations(recommendations)
    setIsSearching(false)
  }

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    setIsMobileMenuOpen(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Navigation className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold text-foreground">BusConnect Commuter</h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <NotificationCenter />
            {routeAlerts.length > 0 && (
              <div className="relative">
                <Badge className="bg-orange-500 text-white text-xs">{routeAlerts.length} Updates</Badge>
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              className="sm:hidden bg-transparent"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="sm:hidden border-t bg-card">
            <div className="container mx-auto px-4 py-4 space-y-4">
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Navigation</h3>
                <div className="grid grid-cols-1 gap-2">
                  <Button
                    variant={activeTab === "home" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handleTabChange("home")}
                    className="justify-start"
                  >
                    <Navigation className="h-4 w-4 mr-2" />
                    Home
                  </Button>
                  <Button
                    variant={activeTab === "favorites" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handleTabChange("favorites")}
                    className="justify-start"
                  >
                    <Heart className="h-4 w-4 mr-2" />
                    Favorites
                  </Button>
                  <Button
                    variant={activeTab === "tickets" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handleTabChange("tickets")}
                    className="justify-start"
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Tickets
                  </Button>
                  <Button
                    variant={activeTab === "feedback" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handleTabChange("feedback")}
                    className="justify-start"
                  >
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Feedback
                  </Button>
                  <Button
                    variant={activeTab === "live" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handleTabChange("live")}
                    className="justify-start"
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Live Arrivals
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="container mx-auto px-4 py-6">
        {routeAlerts.length > 0 && (
          <Card className="mb-6 border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-800 dark:text-blue-200">
                <AlertCircle className="h-5 w-5" />
                Live Route Updates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {routeAlerts.slice(0, 3).map((alert) => (
                  <div
                    key={alert.id}
                    className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded"
                  >
                    <p className="text-sm text-foreground">{alert.message}</p>
                    <span className="text-xs text-muted-foreground">{alert.timestamp.toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="relative">
            <TabsList className="hidden sm:grid w-full grid-cols-5">
              <TabsTrigger value="home">Home</TabsTrigger>
              <TabsTrigger value="favorites">Favorites</TabsTrigger>
              <TabsTrigger value="tickets">Tickets</TabsTrigger>
              <TabsTrigger value="feedback">Feedback</TabsTrigger>
              <TabsTrigger value="live">Live</TabsTrigger>
            </TabsList>
            <div className="sm:hidden">
              <TabsList className="flex overflow-x-auto pb-2 scrollbar-hide w-full">
                <div className="flex space-x-2 min-w-max">
                  <TabsTrigger value="home" className="flex-shrink-0 min-w-[80px] flex items-center">
                    <Navigation className="h-4 w-4 mr-1" />
                    Home
                  </TabsTrigger>
                  <TabsTrigger value="favorites" className="flex-shrink-0 min-w-[80px] flex items-center">
                    <Heart className="h-4 w-4 mr-1" />
                    Favorites
                  </TabsTrigger>
                  <TabsTrigger value="tickets" className="flex-shrink-0 min-w-[80px] flex items-center">
                    <CreditCard className="h-4 w-4 mr-1" />
                    Tickets
                  </TabsTrigger>
                  <TabsTrigger value="feedback" className="flex-shrink-0 min-w-[80px] flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    Feedback
                  </TabsTrigger>
                  <TabsTrigger value="live" className="flex-shrink-0 min-w-[80px] flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    Live
                  </TabsTrigger>
                </div>
              </TabsList>
            </div>
          </div>

          <TabsContent value="home" className="space-y-6">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg md:text-xl">Find Your Bus</CardTitle>
                <CardDescription className="text-sm">
                  Select your start and end stops to get bus recommendations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">From (Start Stop)</label>
                    <Select onValueChange={setStartStop}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select starting bus stop" />
                      </SelectTrigger>
                      <SelectContent>
                        {busStops.map((stop) => (
                          <SelectItem key={stop} value={stop}>
                            {stop}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">To (End Stop)</label>
                    <Select onValueChange={setEndStop}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select destination bus stop" />
                      </SelectTrigger>
                      <SelectContent>
                        {busStops.map((stop) => (
                          <SelectItem key={stop} value={stop}>
                            {stop}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="w-full" onClick={findBusRoute} disabled={!startStop || !endStop || isSearching}>
                  {isSearching ? (
                    <>
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                      Finding Best Route...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      Find My Bus
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {busRecommendations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                    <Bus className="h-5 w-5" />
                    Bus Recommendations
                  </CardTitle>
                  <CardDescription className="text-sm">
                    Best buses from {startStop} to {endStop}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {busRecommendations.map((bus, index) => (
                      <div key={bus.busId} className="p-3 md:p-4 border rounded-lg hover:bg-muted/50">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-2">
                          <div className="flex items-center gap-3">
                            <Badge variant={index === 0 ? "default" : "secondary"} className="text-xs">
                              {index === 0 ? "Recommended" : `Option ${index + 1}`}
                            </Badge>
                            <div>
                              <p className="font-semibold text-sm md:text-base">
                                {bus.busId} - {bus.route}
                              </p>
                              <p className="text-xs md:text-sm text-muted-foreground">{bus.stops.join(" → ")}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={bus.status === "on-time" ? "secondary" : "destructive"} className="text-xs">
                              {bus.status === "on-time" ? "On Time" : "Delayed"}
                            </Badge>
                            {bus.status === "delayed" && <AlertCircle className="h-4 w-4 text-yellow-500" />}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground text-xs">Next Arrival</p>
                            <p className="font-semibold text-base md:text-lg">{bus.arrivalTime}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground text-xs">Journey Time</p>
                            <p className="font-semibold text-base md:text-lg">{bus.estimatedTime}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="mb-6">
              <RouteListView
                mode="commuter"
                onStopClick={(stop) => console.log("[v0] Commuter clicked stop:", stop)}
                onBusClick={(bus) => console.log("[v0] Commuter clicked bus:", bus)}
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Clock className="h-5 w-5" />
                    Nearby Buses
                  </CardTitle>
                  <CardDescription className="text-sm">Real-time arrivals at your location</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium text-sm md:text-base">Bus #101 - Route 5</p>
                        <p className="text-xs md:text-sm text-muted-foreground">Central Station</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-600 text-sm md:text-base">2 min</p>
                        <p className="text-xs text-muted-foreground">On time</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium text-sm md:text-base">Bus #203 - Route 8</p>
                        <p className="text-xs md:text-sm text-muted-foreground">Mall Junction</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-yellow-600 text-sm md:text-base">7 min</p>
                        <p className="text-xs text-muted-foreground">Delayed</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium text-sm md:text-base">Bus #305 - Route 12</p>
                        <p className="text-xs md:text-sm text-muted-foreground">University</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-600 text-sm md:text-base">12 min</p>
                        <p className="text-xs text-muted-foreground">On time</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                  <CardDescription className="text-sm">Common tasks and shortcuts</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start bg-transparent text-sm">
                    <MapPin className="h-4 w-4 mr-2" />
                    Find Nearest Stop
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent text-sm">
                    <Clock className="h-4 w-4 mr-2" />
                    View Schedules
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start bg-transparent text-sm"
                    onClick={() => setActiveTab("favorites")}
                  >
                    <Heart className="h-4 w-4 mr-2" />
                    My Favorites
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start bg-transparent text-sm"
                    onClick={() => setActiveTab("tickets")}
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Buy Tickets
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Journeys</CardTitle>
                <CardDescription className="text-sm">Your frequently used routes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                        <Navigation className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm md:text-base truncate">Central Station → Downtown Plaza</p>
                        <p className="text-xs md:text-sm text-muted-foreground">Route 5 • 25 min</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" className="flex-shrink-0 bg-transparent">
                      <Search className="h-3 w-3 mr-1" />
                      <span className="hidden sm:inline">Plan</span>
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center flex-shrink-0">
                        <Navigation className="h-4 w-4 text-green-600 dark:text-green-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm md:text-base truncate">University Campus → City Mall</p>
                        <p className="text-xs md:text-sm text-muted-foreground">Route 8 • 15 min</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" className="flex-shrink-0 bg-transparent">
                      <Search className="h-3 w-3 mr-1" />
                      <span className="hidden sm:inline">Plan</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="favorites">
            <FavoriteRoutes />
          </TabsContent>

          <TabsContent value="tickets" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                  <CreditCard className="h-5 w-5" />
                  Digital Tickets
                </CardTitle>
                <CardDescription className="text-sm">Purchase and manage your bus tickets</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Card className="border-2 border-primary">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base md:text-lg">Single Journey</CardTitle>
                      <div className="text-xl md:text-2xl font-bold">$2.50</div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs md:text-sm text-muted-foreground mb-4">
                        Valid for one journey on any route
                      </p>
                      <Button className="w-full text-sm">Purchase</Button>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base md:text-lg">Day Pass</CardTitle>
                      <div className="text-xl md:text-2xl font-bold">$8.00</div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs md:text-sm text-muted-foreground mb-4">Unlimited journeys for 24 hours</p>
                      <Button variant="outline" className="w-full bg-transparent text-sm">
                        Purchase
                      </Button>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base md:text-lg">Weekly Pass</CardTitle>
                      <div className="text-xl md:text-2xl font-bold">$35.00</div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs md:text-sm text-muted-foreground mb-4">Unlimited journeys for 7 days</p>
                      <Button variant="outline" className="w-full bg-transparent text-sm">
                        Purchase
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">My Tickets</CardTitle>
                <CardDescription className="text-sm">Active and recent tickets</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 border rounded-lg hover:bg-muted/50 gap-2">
                    <div>
                      <p className="font-medium text-sm md:text-base">Day Pass</p>
                      <p className="text-xs md:text-sm text-muted-foreground">Valid until 11:59 PM today</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-xs">
                        Active
                      </Badge>
                      <Button size="sm" variant="outline" className="text-xs bg-transparent">
                        Show QR
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 border rounded-lg opacity-60 gap-2">
                    <div>
                      <p className="font-medium text-sm md:text-base">Single Journey</p>
                      <p className="text-xs md:text-sm text-muted-foreground">Used on Route 5 - Yesterday</p>
                    </div>
                    <Badge variant="secondary" className="text-xs self-start sm:self-center">
                      Used
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="feedback">
            <FeedbackSystem />
          </TabsContent>

          <TabsContent value="live">
            <LiveArrivals />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
