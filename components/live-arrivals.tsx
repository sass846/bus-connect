"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useRealTime } from "./real-time-provider"
import { Clock, MapPin, Search, Wifi, WifiOff, RefreshCw } from "lucide-react"

export function LiveArrivals() {
  const { stopArrivals, isConnected, lastUpdate } = useRealTime()
  const [selectedStop, setSelectedStop] = useState("")
  const [searchTerm, setSearchTerm] = useState("")

  const filteredStops = stopArrivals.filter((stop) => stop.stopName.toLowerCase().includes(searchTerm.toLowerCase()))

  const selectedStopData = stopArrivals.find((stop) => stop.stopId === selectedStop)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Live Arrivals</h2>
          <p className="text-muted-foreground">Real-time bus arrival predictions</p>
        </div>
        <div className="flex items-center gap-2">
          {isConnected ? (
            <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
              <Wifi className="h-3 w-3 mr-1" />
              Live
            </Badge>
          ) : (
            <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
              <WifiOff className="h-3 w-3 mr-1" />
              Offline
            </Badge>
          )}
          <Button size="sm" variant="outline">
            <RefreshCw className="h-3 w-3 mr-1" />
            Refresh
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Bus Stop</CardTitle>
          <CardDescription>Choose a stop to view live arrival times</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search for a bus stop..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            {filteredStops.map((stop) => (
              <Button
                key={stop.stopId}
                variant={selectedStop === stop.stopId ? "default" : "outline"}
                className="justify-start h-auto p-3 bg-card text-card-foreground"
                onClick={() => setSelectedStop(stop.stopId)}
              >
                <div className="text-left">
                  <p className="font-medium">{stop.stopName}</p>
                  <p className="text-xs text-muted-foreground">{stop.arrivals.length} buses arriving</p>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedStopData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {selectedStopData.stopName}
            </CardTitle>
            <CardDescription>
              Live arrivals • Last updated: {lastUpdate?.toLocaleTimeString() || "Never"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {selectedStopData.arrivals.map((arrival, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        arrival.status === "on-time"
                          ? "bg-green-500"
                          : arrival.status === "delayed"
                            ? "bg-yellow-500"
                            : "bg-blue-500"
                      }`}
                    ></div>
                    <div>
                      <p className="font-medium">{arrival.route}</p>
                      <p className="text-sm text-muted-foreground">Bus #{arrival.busId}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span
                        className={`text-lg font-bold ${
                          arrival.status === "on-time"
                            ? "text-green-600"
                            : arrival.status === "delayed"
                              ? "text-yellow-600"
                              : "text-blue-600"
                        }`}
                      >
                        {Math.round(arrival.estimatedArrival)} min
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge
                        variant={arrival.status === "on-time" ? "default" : "secondary"}
                        className="text-xs capitalize"
                      >
                        {arrival.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{arrival.confidence}% confidence</span>
                    </div>
                  </div>
                </div>
              ))}
              {selectedStopData.arrivals.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No buses scheduled for this stop</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
