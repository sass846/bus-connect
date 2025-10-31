// Real-time communication system for bus transportation app

export interface Message {
  id: string
  from: string
  to: string
  fromRole: "bus-driver" | "commuter"
  toRole: "bus-driver" | "commuter" | "all"
  type: "alert" | "delay" | "emergency" | "info" | "route-update" | "response"
  title: string
  content: string
  timestamp: Date
  priority: "low" | "medium" | "high" | "critical"
  status: "sent" | "delivered" | "read" | "acknowledged"
  metadata?: {
    busId?: string
    routeId?: string
    stopId?: string
    delayMinutes?: number
    location?: { lat: number; lng: number }
  }
}

export interface BroadcastMessage {
  id: string
  from: string
  fromRole: "bus-driver"
  type: "system-wide" | "route-specific" | "stop-specific"
  title: string
  content: string
  timestamp: Date
  priority: "low" | "medium" | "high" | "critical"
  targetRoutes?: string[]
  targetStops?: string[]
  expiresAt?: Date
  active: boolean
}

// Global message store
const messages: Message[] = []
const broadcasts: BroadcastMessage[] = []
const messageListeners: ((message: Message) => void)[] = []
const broadcastListeners: ((broadcast: BroadcastMessage) => void)[] = []

// Message management functions
export function sendMessage(
  from: string,
  to: string,
  fromRole: "bus-driver" | "commuter",
  toRole: "bus-driver" | "commuter" | "all",
  type: "alert" | "delay" | "emergency" | "info" | "route-update" | "response",
  title: string,
  content: string,
  priority: "low" | "medium" | "high" | "critical" = "medium",
  metadata?: Message["metadata"],
): Message {
  const message: Message = {
    id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    from,
    to,
    fromRole,
    toRole,
    type,
    title,
    content,
    timestamp: new Date(),
    priority,
    status: "sent",
    metadata,
  }

  messages.push(message)

  // Notify listeners
  messageListeners.forEach((listener) => listener(message))

  console.log(`[v0] Message sent from ${fromRole} to ${toRole}: ${title}`)

  return message
}

export function broadcastMessage(
  from: string,
  fromRole: "bus-driver",
  type: "system-wide" | "route-specific" | "stop-specific",
  title: string,
  content: string,
  priority: "low" | "medium" | "high" | "critical" = "medium",
  targetRoutes?: string[],
  targetStops?: string[],
  expiresAt?: Date,
): BroadcastMessage {
  const broadcast: BroadcastMessage = {
    id: `broadcast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    from,
    fromRole,
    type,
    title,
    content,
    timestamp: new Date(),
    priority,
    targetRoutes,
    targetStops,
    expiresAt,
    active: true,
  }

  broadcasts.push(broadcast)

  // Notify listeners
  broadcastListeners.forEach((listener) => listener(broadcast))

  console.log(`[v0] Broadcast sent: ${title} (${type})`)

  return broadcast
}

// Listener management
export function addMessageListener(listener: (message: Message) => void) {
  messageListeners.push(listener)
}

export function removeMessageListener(listener: (message: Message) => void) {
  const index = messageListeners.indexOf(listener)
  if (index > -1) {
    messageListeners.splice(index, 1)
  }
}

export function addBroadcastListener(listener: (broadcast: BroadcastMessage) => void) {
  broadcastListeners.push(listener)
}

export function removeBroadcastListener(listener: (broadcast: BroadcastMessage) => void) {
  const index = broadcastListeners.indexOf(listener)
  if (index > -1) {
    broadcastListeners.splice(index, 1)
  }
}

// Message retrieval functions
export function getMessagesForUser(userId: string, role: string, limit = 50): Message[] {
  return messages
    .filter((msg) => msg.to === userId || msg.toRole === role || msg.toRole === "all")
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, limit)
}

export function getActiveBroadcasts(routeIds?: string[], stopIds?: string[]): BroadcastMessage[] {
  const now = new Date()

  return broadcasts
    .filter((broadcast) => {
      if (!broadcast.active) return false
      if (broadcast.expiresAt && broadcast.expiresAt < now) return false

      if (broadcast.type === "system-wide") return true

      if (broadcast.type === "route-specific" && routeIds) {
        return broadcast.targetRoutes?.some((route) => routeIds.includes(route))
      }

      if (broadcast.type === "stop-specific" && stopIds) {
        return broadcast.targetStops?.some((stop) => stopIds.includes(stop))
      }

      return false
    })
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

// Message status updates
export function markMessageAsRead(messageId: string): boolean {
  const message = messages.find((msg) => msg.id === messageId)
  if (message) {
    message.status = "read"
    return true
  }
  return false
}

export function markMessageAsAcknowledged(messageId: string): boolean {
  const message = messages.find((msg) => msg.id === messageId)
  if (message) {
    message.status = "acknowledged"
    return true
  }
  return false
}

// Emergency alert system
export function sendEmergencyAlert(
  from: string,
  fromRole: "bus-driver",
  title: string,
  content: string,
  location?: { lat: number; lng: number },
  busId?: string,
  routeId?: string,
): void {
  // Broadcast to all users for emergency situations
  broadcastMessage(
    from,
    fromRole,
    "system-wide",
    `🚨 EMERGENCY ALERT: ${title}`,
    content,
    "critical",
    undefined,
    undefined,
    new Date(Date.now() + 2 * 60 * 60 * 1000), // Expires in 2 hours
  )
}

// Delay notification system
export function broadcastDelay(
  from: string,
  fromRole: "bus-driver",
  routeId: string,
  delayMinutes: number,
  reason: string,
  busId?: string,
): void {
  const title = `Route ${routeId} Delayed`
  const content = `${delayMinutes} minute delay due to ${reason}${busId ? ` (Bus ${busId})` : ""}`

  broadcastMessage(
    from,
    fromRole,
    "route-specific",
    title,
    content,
    delayMinutes > 15 ? "high" : "medium",
    [routeId],
    undefined,
    new Date(Date.now() + 60 * 60 * 1000), // Expires in 1 hour
  )
}

// Route update notifications
export function notifyRouteUpdate(
  from: string,
  routeId: string,
  updateType: "add_stop" | "remove_stop",
  stopName: string,
  busId?: string,
): void {
  const title = updateType === "add_stop" ? "New Stop Added" : "Stop Removed"
  const content = `${stopName} has been ${updateType === "add_stop" ? "added to" : "removed from"} ${routeId}${
    busId ? ` (Bus ${busId})` : ""
  }`

  broadcastMessage(
    from,
    "bus-driver",
    "route-specific",
    title,
    content,
    "medium",
    [routeId],
    undefined,
    new Date(Date.now() + 4 * 60 * 60 * 1000), // Expires in 4 hours
  )
}

// Get communication statistics
export function getCommunicationStats() {
  const now = new Date()
  const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000)

  return {
    totalMessages: messages.length,
    messagesLast24h: messages.filter((msg) => msg.timestamp > last24Hours).length,
    activeBroadcasts: broadcasts.filter((b) => b.active).length,
    emergencyAlerts: messages.filter((msg) => msg.type === "emergency").length,
    unreadMessages: messages.filter((msg) => msg.status === "sent" || msg.status === "delivered").length,
  }
}
