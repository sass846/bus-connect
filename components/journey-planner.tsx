"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Navigation, Clock, ArrowRight, Bus, Star, Leaf, Zap } from "lucide-react"
import { planJourney, type JourneyPlan } from "@/lib/journey-algorithm"

interface JourneyStep {
  type: "walk" | "bus" | "transfer"
  instruction: string
  duration: number
  route?: string
  busNumber?: string
}

interface JourneyOption {
  id: string
  totalTime: number
  walkingTime: number
  cost: number
  transfers: number
  steps: JourneyStep[]
  rating: number
  reliability?: number
  carbonFootprint?: number
}

export function JourneyPlanner() {
  const [fromLocation, setFromLocation] = useState("")
  const [toLocation, setToLocation] = useState("")
  const [optimizeFor, setOptimizeFor] = useState<"time" | "cost" | "transfers">("time")
  const [journeyOptions, setJourneyOptions] = useState<JourneyOption[]>([])
  const [isPlanning, setIsPlanning] = useState(false)

  const planJourneyHandler = async () => {
    if (!fromLocation || !toLocation) return

    setIsPlanning(true)

    await new Promise((resolve) => setTimeout(resolve, 1500))

    try {
      const plans = planJourney(fromLocation, toLocation, { optimizeFor })

      const options: JourneyOption[] = plans.map((plan: JourneyPlan, index: number) => ({
        id: plan.id,
        totalTime: plan.totalDuration,
        walkingTime: plan.walkingTime,
        cost: plan.totalCost,
        transfers: plan.transfers,
        rating: 4.0 + plan.reliability * 1.0,
        reliability: plan.reliability,
        carbonFootprint: plan.carbonFootprint,
        steps: plan.segments.map((segment) => ({
          type: segment.type,
          instruction: segment.instructions,
          duration: segment.duration,
          route: segment.route,
          busNumber: segment.busNumber,
        })),
      }))

      setJourneyOptions(options)
      console.log(
        "[v0] Journey planned using algorithm from",
        fromLocation,
        "to",
        toLocation,
        "optimized for",
        optimizeFor,
      )
    } catch (error) {
      console.error("[v0] Journey planning failed:", error)
      setJourneyOptions([])
    }

    setIsPlanning(false)
  }

  const getStepIcon = (type: string) => {
    switch (type) {
      case "walk":
        return <MapPin className="h-4 w-4" />
      case "bus":
        return <Bus className="h-4 w-4" />
      case "transfer":
        return <ArrowRight className="h-4 w-4" />
      default:
        return <Navigation className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Journey Planner</h2>
        <p className="text-muted-foreground">Plan your journey with our advanced routing algorithm</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Plan Your Journey</CardTitle>
          <CardDescription>Enter your starting point and destination</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">From</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter starting location"
                className="pl-10"
                value={fromLocation}
                onChange={(e) => setFromLocation(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">To</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter destination"
                className="pl-10"
                value={toLocation}
                onChange={(e) => setToLocation(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Optimize for</label>
            <Select value={optimizeFor} onValueChange={(value: "time" | "cost" | "transfers") => setOptimizeFor(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="time">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    Fastest Route
                  </div>
                </SelectItem>
                <SelectItem value="cost">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">$</span>
                    Cheapest Route
                  </div>
                </SelectItem>
                <SelectItem value="transfers">
                  <div className="flex items-center gap-2">
                    <ArrowRight className="h-4 w-4" />
                    Fewest Transfers
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={planJourneyHandler} disabled={!fromLocation || !toLocation || isPlanning} className="w-full">
            {isPlanning ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Planning Journey...
              </>
            ) : (
              <>
                <Navigation className="h-4 w-4 mr-2" />
                Plan Journey
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {journeyOptions.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Journey Options</h3>
          {journeyOptions.map((option) => (
            <Card key={option.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{option.totalTime} min</div>
                      <div className="text-xs text-muted-foreground">Total time</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold">${option.cost.toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">Cost</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold">{option.transfers}</div>
                      <div className="text-xs text-muted-foreground">Transfers</div>
                    </div>
                    {option.reliability && (
                      <div className="text-center">
                        <div className="text-lg font-semibold">{Math.round(option.reliability * 100)}%</div>
                        <div className="text-xs text-muted-foreground">Reliable</div>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{option.rating.toFixed(1)}</span>
                    </div>
                    {option.carbonFootprint && (
                      <div className="flex items-center gap-1 text-green-600">
                        <Leaf className="h-4 w-4" />
                        <span className="text-xs">{option.carbonFootprint.toFixed(1)}kg CO₂</span>
                      </div>
                    )}
                    <Button>Select Route</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {option.steps.map((step, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                        {getStepIcon(step.type)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{step.instruction}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>{step.duration} min</span>
                          {step.route && (
                            <Badge variant="outline" className="text-xs">
                              {step.route}
                            </Badge>
                          )}
                          {step.busNumber && (
                            <Badge variant="secondary" className="text-xs">
                              Bus #{step.busNumber}
                            </Badge>
                          )}
                        </div>
                      </div>
                      {index < option.steps.length - 1 && <div className="w-px h-8 bg-border"></div>}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
