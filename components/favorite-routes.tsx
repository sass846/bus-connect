"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Heart, MapPin, Clock, Star, Trash2, Navigation } from "lucide-react"

const mockFavorites = [
  {
    id: "1",
    name: "Home to Work",
    from: "Residential Area",
    to: "Business District",
    route: "Route 5",
    duration: "25 min",
    frequency: "Every 10 min",
    rating: 4.5,
    lastUsed: "Today",
  },
  {
    id: "2",
    name: "University Commute",
    from: "Student Housing",
    to: "University Campus",
    route: "Route 8",
    duration: "15 min",
    frequency: "Every 8 min",
    rating: 4.8,
    lastUsed: "Yesterday",
  },
  {
    id: "3",
    name: "Weekend Shopping",
    from: "Home",
    to: "Mall Junction",
    route: "Route 12",
    duration: "30 min",
    frequency: "Every 15 min",
    rating: 4.2,
    lastUsed: "3 days ago",
  },
]

export function FavoriteRoutes() {
  const [favorites, setFavorites] = useState(mockFavorites)

  const removeFavorite = (id: string) => {
    setFavorites(favorites.filter((fav) => fav.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Favorite Routes</h2>
          <p className="text-muted-foreground">Your saved routes and frequent journeys</p>
        </div>
        <Button variant="outline">
          <Heart className="h-4 w-4 mr-2" />
          Add Favorite
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {favorites.map((favorite) => (
          <Card key={favorite.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{favorite.name}</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{favorite.rating}</span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => removeFavorite(favorite.id)}
                    className="text-red-600 hover:text-red-700 bg-transparent"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-green-600" />
                  <span className="font-medium">From:</span>
                  <span>{favorite.from}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-red-600" />
                  <span className="font-medium">To:</span>
                  <span>{favorite.to}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{favorite.duration}</span>
                  </div>
                  <Badge variant="outline">{favorite.route}</Badge>
                </div>
                <span className="text-muted-foreground">Last used: {favorite.lastUsed}</span>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1">
                  <Navigation className="h-4 w-4 mr-2" />
                  Plan Journey
                </Button>
                <Button variant="outline">
                  <MapPin className="h-4 w-4 mr-2" />
                  View on Map
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {favorites.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No Favorite Routes Yet</h3>
            <p className="text-muted-foreground mb-4">Save your frequently used routes for quick access</p>
            <Button>
              <Heart className="h-4 w-4 mr-2" />
              Add Your First Favorite
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
