"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "./auth-provider"
import { useRealTime } from "./real-time-provider"
import {
  sendMessage,
  broadcastMessage,
  sendEmergencyAlert,
  markMessageAsRead,
  markMessageAsAcknowledged,
} from "@/lib/communication-system"
import { Send, AlertTriangle, MessageSquare, Radio } from "lucide-react"

export function CommunicationCenter() {
  const { user } = useAuth()
  const { messages, broadcasts } = useRealTime()
  const [activeTab, setActiveTab] = useState("messages")
  const [newMessage, setNewMessage] = useState({ to: "", title: "", content: "", priority: "medium" })
  const [newBroadcast, setNewBroadcast] = useState({
    type: "system-wide",
    title: "",
    content: "",
    priority: "medium",
    targetRoutes: "",
  })
  const [emergencyAlert, setEmergencyAlert] = useState({ title: "", content: "" })

  const handleSendMessage = () => {
    if (!newMessage.to || !newMessage.title || !newMessage.content) return

    sendMessage(
      user?.id || "unknown",
      newMessage.to,
      user?.role || "commuter",
      "business-admin", // Default to admin for now
      "info",
      newMessage.title,
      newMessage.content,
      newMessage.priority as any,
    )

    setNewMessage({ to: "", title: "", content: "", priority: "medium" })
    alert("Message sent successfully!")
  }

  const handleBroadcast = () => {
    if (!newBroadcast.title || !newBroadcast.content) return

    const targetRoutes = newBroadcast.targetRoutes
      ? newBroadcast.targetRoutes.split(",").map((r) => r.trim())
      : undefined

    broadcastMessage(
      user?.id || "unknown",
      user?.role === "business-admin" ? "business-admin" : "bus-driver",
      newBroadcast.type as any,
      newBroadcast.title,
      newBroadcast.content,
      newBroadcast.priority as any,
      targetRoutes,
    )

    setNewBroadcast({ type: "system-wide", title: "", content: "", priority: "medium", targetRoutes: "" })
    alert("Broadcast sent successfully!")
  }

  const handleEmergencyAlert = () => {
    if (!emergencyAlert.title || !emergencyAlert.content) return

    sendEmergencyAlert(
      user?.id || "unknown",
      user?.role === "business-admin" ? "business-admin" : "bus-driver",
      emergencyAlert.title,
      emergencyAlert.content,
      undefined,
      user?.busId,
      user?.routeId,
    )

    setEmergencyAlert({ title: "", content: "" })
    alert("Emergency alert sent!")
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "destructive"
      case "high":
        return "destructive"
      case "medium":
        return "default"
      case "low":
        return "secondary"
      default:
        return "secondary"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "acknowledged":
        return "text-green-600"
      case "read":
        return "text-blue-600"
      case "delivered":
        return "text-yellow-600"
      default:
        return "text-gray-600"
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Communication Center</h1>
        <p className="text-muted-foreground">Real-time messaging and alerts for the bus network</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="broadcasts">Broadcasts</TabsTrigger>
          <TabsTrigger value="send">Send Message</TabsTrigger>
          <TabsTrigger value="emergency">Emergency</TabsTrigger>
        </TabsList>

        <TabsContent value="messages" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Recent Messages ({messages.length})
              </CardTitle>
              <CardDescription>Direct messages and communications</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {messages.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No messages yet</p>
                ) : (
                  messages.slice(0, 10).map((message) => (
                    <div key={message.id} className="flex items-start justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant={getPriorityColor(message.priority) as any}>{message.priority}</Badge>
                          <Badge variant="outline">{message.type}</Badge>
                          <span className="text-sm text-muted-foreground">
                            from {message.fromRole} • {message.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                        <h4 className="font-semibold">{message.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{message.content}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs ${getStatusColor(message.status)}`}>{message.status}</span>
                        {message.status === "sent" && (
                          <Button size="sm" variant="outline" onClick={() => markMessageAsRead(message.id)}>
                            Mark Read
                          </Button>
                        )}
                        {message.status === "read" && message.type === "alert" && (
                          <Button size="sm" onClick={() => markMessageAsAcknowledged(message.id)}>
                            Acknowledge
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="broadcasts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Radio className="h-5 w-5" />
                Active Broadcasts ({broadcasts.filter((b) => b.active).length})
              </CardTitle>
              <CardDescription>System-wide and route-specific announcements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {broadcasts.filter((b) => b.active).length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No active broadcasts</p>
                ) : (
                  broadcasts
                    .filter((b) => b.active)
                    .slice(0, 10)
                    .map((broadcast) => (
                      <div key={broadcast.id} className="p-4 border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant={getPriorityColor(broadcast.priority) as any}>{broadcast.priority}</Badge>
                          <Badge variant="outline">{broadcast.type}</Badge>
                          <span className="text-sm text-muted-foreground">
                            {broadcast.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                        <h4 className="font-semibold">{broadcast.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{broadcast.content}</p>
                        {broadcast.targetRoutes && (
                          <div className="mt-2">
                            <span className="text-xs text-muted-foreground">Routes: </span>
                            {broadcast.targetRoutes.map((route) => (
                              <Badge key={route} variant="secondary" className="mr-1 text-xs">
                                {route}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="send" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Send Direct Message</CardTitle>
                <CardDescription>Send a message to specific users or roles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">To</label>
                  <Input
                    placeholder="User ID or role"
                    value={newMessage.to}
                    onChange={(e) => setNewMessage({ ...newMessage, to: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Priority</label>
                  <Select
                    value={newMessage.priority}
                    onValueChange={(value) => setNewMessage({ ...newMessage, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    placeholder="Message title"
                    value={newMessage.title}
                    onChange={(e) => setNewMessage({ ...newMessage, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Content</label>
                  <Textarea
                    placeholder="Message content"
                    value={newMessage.content}
                    onChange={(e) => setNewMessage({ ...newMessage, content: e.target.value })}
                    rows={4}
                  />
                </div>
                <Button onClick={handleSendMessage} className="w-full">
                  <Send className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Broadcast Message</CardTitle>
                <CardDescription>Send announcements to multiple users</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Broadcast Type</label>
                  <Select
                    value={newBroadcast.type}
                    onValueChange={(value) => setNewBroadcast({ ...newBroadcast, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="system-wide">System-wide</SelectItem>
                      <SelectItem value="route-specific">Route-specific</SelectItem>
                      <SelectItem value="stop-specific">Stop-specific</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {newBroadcast.type === "route-specific" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Target Routes</label>
                    <Input
                      placeholder="Route IDs (comma-separated)"
                      value={newBroadcast.targetRoutes}
                      onChange={(e) => setNewBroadcast({ ...newBroadcast, targetRoutes: e.target.value })}
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Priority</label>
                  <Select
                    value={newBroadcast.priority}
                    onValueChange={(value) => setNewBroadcast({ ...newBroadcast, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    placeholder="Broadcast title"
                    value={newBroadcast.title}
                    onChange={(e) => setNewBroadcast({ ...newBroadcast, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Content</label>
                  <Textarea
                    placeholder="Broadcast content"
                    value={newBroadcast.content}
                    onChange={(e) => setNewBroadcast({ ...newBroadcast, content: e.target.value })}
                    rows={4}
                  />
                </div>
                <Button onClick={handleBroadcast} className="w-full">
                  <Radio className="h-4 w-4 mr-2" />
                  Send Broadcast
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="emergency" className="space-y-4">
          <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-800 dark:text-red-200">
                <AlertTriangle className="h-5 w-5" />
                Emergency Alert System
              </CardTitle>
              <CardDescription className="text-red-700 dark:text-red-300">
                Use only for genuine emergencies that require immediate attention
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Emergency Title</label>
                <Input
                  placeholder="Brief emergency description"
                  value={emergencyAlert.title}
                  onChange={(e) => setEmergencyAlert({ ...emergencyAlert, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Emergency Details</label>
                <Textarea
                  placeholder="Detailed emergency information and required actions"
                  value={emergencyAlert.content}
                  onChange={(e) => setEmergencyAlert({ ...emergencyAlert, content: e.target.value })}
                  rows={4}
                />
              </div>
              <Button onClick={handleEmergencyAlert} className="w-full bg-red-600 hover:bg-red-700">
                <AlertTriangle className="h-4 w-4 mr-2" />
                Send Emergency Alert
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
