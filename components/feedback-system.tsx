"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Star, MessageSquare, ThumbsUp, Send } from "lucide-react"

export function FeedbackSystem() {
  const [rating, setRating] = useState(0)
  const [feedback, setFeedback] = useState("")
  const [category, setCategory] = useState("")

  const submitFeedback = () => {
    console.log("[v0] Feedback submitted:", { rating, feedback, category })
    // Reset form
    setRating(0)
    setFeedback("")
    setCategory("")
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Feedback & Reviews</h2>
        <p className="text-muted-foreground">Help us improve your bus travel experience</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Submit Feedback
          </CardTitle>
          <CardDescription>Rate your recent journey and share your experience</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Select feedback category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bus-service">Bus Service</SelectItem>
                <SelectItem value="driver">Driver</SelectItem>
                <SelectItem value="route">Route</SelectItem>
                <SelectItem value="app">Mobile App</SelectItem>
                <SelectItem value="stop">Bus Stop</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Button key={star} variant="ghost" size="sm" className="p-1" onClick={() => setRating(star)}>
                  <Star
                    className={`h-6 w-6 ${
                      star <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                    }`}
                  />
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="feedback">Your Feedback</Label>
            <Textarea
              id="feedback"
              placeholder="Tell us about your experience..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
            />
          </div>

          <Button onClick={submitFeedback} disabled={!rating || !feedback || !category}>
            <Send className="h-4 w-4 mr-2" />
            Submit Feedback
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Reviews</CardTitle>
          <CardDescription>What other passengers are saying</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium">JD</span>
                  </div>
                  <span className="font-medium">John D.</span>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${star <= 5 ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                "Excellent service on Route 5. The bus was clean and the driver was very professional."
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline">Route 5</Badge>
                <span className="text-xs text-muted-foreground">2 days ago</span>
                <Button size="sm" variant="ghost" className="ml-auto">
                  <ThumbsUp className="h-3 w-3 mr-1" />
                  12
                </Button>
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium">SM</span>
                  </div>
                  <span className="font-medium">Sarah M.</span>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${star <= 4 ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                "Good service overall, but the bus was a bit late during rush hour."
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline">Route 8</Badge>
                <span className="text-xs text-muted-foreground">1 week ago</span>
                <Button size="sm" variant="ghost" className="ml-auto">
                  <ThumbsUp className="h-3 w-3 mr-1" />8
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
