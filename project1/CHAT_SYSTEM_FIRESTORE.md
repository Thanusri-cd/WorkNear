# WorkNear Chat System - Firestore Structure

## Overview
The WorkNear chat system uses Firebase Firestore for real-time messaging between customers and workers after a booking is accepted.

## Database Collections

### 1. `chatRooms` Collection
Stores chat room metadata and conversation information.

**Path:** `/chatRooms/{chatId}`

**Document Structure:**
```javascript
{
  id: string,                    // Room ID: "chat_userId1_userId2" (sorted)
  participants: [string, string], // [customerId, workerId] or [userId1, userId2]
  customerId: string,            // Customer user ID
  workerId: string,              // Worker user ID
  lastMessage: string,           // Most recent message text
  lastUpdated: timestamp,        // Last message timestamp (for sorting)
  createdAt: timestamp,          // Room creation timestamp
}
```

**Indexes:**
- `participants` (array-contains) + `lastUpdated` (descending) - for listing user's chats

---

### 2. `chatRooms/{chatId}/messages` Subcollection
Stores individual messages within a chat room.

**Path:** `/chatRooms/{chatId}/messages/{messageId}`

**Document Structure:**
```javascript
{
  id: string,           // Auto-generated message ID
  senderId: string,     // User ID of message sender
  senderName: string,   // Sender's display name (for UI)
  text: string,         // Message content
  createdAt: timestamp, // Message creation time (serverTimestamp)
  seen: boolean,        // Whether recipient has viewed message
}
```

**Indexes:**
- `createdAt` (ascending) - for ordering messages chronologically

---

## Room ID Convention

Chat rooms use a deterministic naming scheme to avoid duplicates:

```javascript
function roomIdFor(userA, userB) {
  return `chat_${[userA, userB].sort().join('_')}`
}
```

**Example:**
```
UserA: "user123"
UserB: "user456"
Room ID: "chat_user123_user456" (sorted alphabetically)
```

This ensures that both users always access the same room ID regardless of who initiates the chat.

---

## Features Supported

### ✅ Real-time Messaging
- Uses `onSnapshot` listeners for real-time updates
- Messages appear instantly when sent
- Chat lists update automatically with last message

### ✅ Message Status
- **seen**: Boolean field indicating if recipient has viewed the message
- Messages marked as seen after 1 second in view
- Double-check icon (✓✓) for seen messages

### ✅ Automatic Scrolling
- Scrolls to latest message automatically when new messages arrive
- Disabled when user scrolls up to view older messages
- Re-enabled when scrolling down to bottom

### ✅ Typing Architecture
- Ready for typing indicators (future feature)
- Field structure: `{ typingUsers: [string] }` in chatRooms

### ✅ Timestamps
- Server-side timestamps for consistency
- Formatted as relative time in UI (e.g., "10:30 AM")
- 12-hour format with AM/PM

### ✅ Mobile Responsive
- Sidebar hidden on mobile, shown in dedicated view
- Full-height messages container
- Touch-friendly UI with proper spacing

---

## API Operations

### Create/Access Chat Room

```javascript
// Create room if doesn't exist
const roomId = roomIdFor(currentUserId, otherUserId)
const roomRef = doc(db, 'chatRooms', roomId)

const roomDoc = {
  participants: [userId1, userId2],
  customerId: ...,
  workerId: ...,
  lastMessage: '',
  lastUpdated: serverTimestamp()
}

await setDoc(roomRef, roomDoc, { merge: true })
```

### Send Message

```javascript
const messageData = {
  senderId: user.uid,
  senderName: user.name,
  text: messageText,
  createdAt: serverTimestamp(),
  seen: false
}

await addDoc(
  collection(db, 'chatRooms', roomId, 'messages'),
  messageData
)

// Update room's last message
await updateDoc(doc(db, 'chatRooms', roomId), {
  lastMessage: messageText,
  lastUpdated: serverTimestamp()
})
```

### Listen to Rooms

```javascript
const q = query(
  collection(db, 'chatRooms'),
  where('participants', 'array-contains', userId),
  orderBy('lastUpdated', 'desc')
)

const unsubscribe = onSnapshot(q, (snapshot) => {
  const rooms = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }))
})
```

### Listen to Messages

```javascript
const q = query(
  collection(db, 'chatRooms', roomId, 'messages'),
  orderBy('createdAt', 'asc')
)

const unsubscribe = onSnapshot(q, (snapshot) => {
  const messages = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }))
})
```

### Mark Messages as Seen

```javascript
import { writeBatch } from 'firebase/firestore'

const unreadMessages = messages.filter(
  msg => msg.senderId !== userId && !msg.seen
)

const batch = writeBatch(db)
unreadMessages.forEach(msg => {
  batch.update(
    doc(db, 'chatRooms', roomId, 'messages', msg.id),
    { seen: true }
  )
})
await batch.commit()
```

---

## Security Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Chat rooms - users can only access their own rooms
    match /chatRooms/{roomId} {
      allow read, write: if request.auth.uid in resource.data.participants;
      allow create: if request.auth.uid in request.resource.data.participants;
    }

    // Messages in chat rooms
    match /chatRooms/{roomId}/messages/{messageId} {
      allow read: if request.auth.uid in get(/databases/$(database)/documents/chatRooms/$(roomId)).data.participants;
      allow create: if request.auth.uid == request.resource.data.senderId &&
                       request.auth.uid in get(/databases/$(database)/documents/chatRooms/$(roomId)).data.participants;
      allow update: if request.auth.uid in get(/databases/$(database)/documents/chatRooms/$(roomId)).data.participants;
    }
  }
}
```

---

## Performance Considerations

1. **Message Limit**: Load messages in batches if room has 1000+ messages
2. **Pagination**: Implement cursor-based pagination for older messages
3. **Indexes**: Firestore automatically creates required indexes
4. **Real-time Costs**: onSnapshot listeners charge per document read

---

## Future Enhancements

- Typing indicators
- Message reactions/emojis
- Image/file attachments
- Message search
- Chat archiving
- Read receipts with timestamps
- Unread message count badge
- Notification system integration
