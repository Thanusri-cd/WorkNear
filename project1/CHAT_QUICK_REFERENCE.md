# Chat System - Quick Reference

## 🔗 Key Imports

### Firebase Imports
```javascript
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  addDoc, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  serverTimestamp, 
  onSnapshot,
  writeBatch 
} from 'firebase/firestore'
```

### React & Router
```javascript
import React, { useEffect, useState, useRef, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
```

### Custom Hooks
```javascript
import { useAuth } from '../context/AuthContext'
```

### Icons (Lucide React)
```javascript
import { 
  MessageSquare, 
  Send, 
  Loader,
  Check,
  CheckCheck,
  ArrowLeft
} from 'lucide-react'
```

---

## 🔧 Component Props

### ChatSidebar
```typescript
interface ChatSidebarProps {
  rooms: ChatRoom[]
  participantNames: { [userId: string]: string }
  currentRoomId: string | null
  onNavigateHome: () => void
}
```

### MessageBubble
```typescript
interface MessageBubbleProps {
  message: Message
  isOwn: boolean
  showSender?: boolean
}

interface Message {
  id: string
  senderId: string
  senderName: string
  text: string
  createdAt: Timestamp
  seen: boolean
}
```

### ChatInput
```typescript
interface ChatInputProps {
  value: string
  onChange: (text: string) => void
  onSubmit: (e: FormEvent) => void
  disabled?: boolean
  isLoading?: boolean
  placeholder?: string
}
```

### BookingCard
```typescript
interface BookingCardProps {
  booking: Booking
  onAccept?: (id: string) => void
  onReject?: (id: string) => void
  showActions?: boolean
  currentUserId?: string
  currentUserRole?: 'customer' | 'worker'
}
```

### BookingList
```typescript
interface BookingListProps {
  bookings: Booking[]
  emptyLabel?: string
  showActions?: boolean
  onAccept?: (id: string) => void
  onReject?: (id: string) => void
  currentUserId?: string
  currentUserRole?: 'customer' | 'worker'
}
```

---

## 🎯 Key Functions

### Room ID Generation
```javascript
function roomIdFor(userA, userB) {
  return `chat_${[userA, userB].sort().join('_')}`
}

// Example
const roomId = roomIdFor('user123', 'user456')
// Result: "chat_user123_user456"
```

### Parse Room ID
```javascript
function parseRoomId(roomId) {
  return roomId.replace(/^chat_/, '').split('_')
}

// Example
const [userId1, userId2] = parseRoomId('chat_user123_user456')
// Result: ['user123', 'user456']
```

---

## 📋 Firestore Queries

### Listen to User's Rooms
```javascript
const q = query(
  collection(db, 'chatRooms'),
  where('participants', 'array-contains', userId),
  orderBy('lastUpdated', 'desc')
)

onSnapshot(q, (snapshot) => {
  const rooms = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }))
})
```

### Listen to Room Messages
```javascript
const q = query(
  collection(db, 'chatRooms', roomId, 'messages'),
  orderBy('createdAt', 'asc')
)

onSnapshot(q, (snapshot) => {
  const messages = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }))
})
```

### Get Single Room
```javascript
const roomRef = doc(db, 'chatRooms', roomId)
const snapshot = await getDoc(roomRef)
const room = snapshot.data()
```

### Get User Profile
```javascript
const userRef = doc(db, 'users', userId)
const snapshot = await getDoc(userRef)
const user = snapshot.data()
```

---

## 💾 Firestore Write Operations

### Send Message
```javascript
await addDoc(
  collection(db, 'chatRooms', roomId, 'messages'),
  {
    senderId: user.uid,
    senderName: user.name,
    text: messageText,
    createdAt: serverTimestamp(),
    seen: false
  }
)
```

### Update Room's Last Message
```javascript
await updateDoc(doc(db, 'chatRooms', roomId), {
  lastMessage: text,
  lastUpdated: serverTimestamp()
})
```

### Mark Messages as Seen (Batch)
```javascript
const batch = writeBatch(db)
messages.forEach(msg => {
  batch.update(
    doc(db, 'chatRooms', roomId, 'messages', msg.id),
    { seen: true }
  )
})
await batch.commit()
```

### Create Room
```javascript
await setDoc(doc(db, 'chatRooms', roomId), {
  id: roomId,
  participants: [userId1, userId2],
  customerId: customerId,
  workerId: workerId,
  lastMessage: '',
  lastUpdated: serverTimestamp(),
  createdAt: serverTimestamp()
})
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Enter` | Send message |
| `Escape` | (Future: Close chat/modal) |

---

## 🎨 Tailwind Classes Used

### Colors
- `bg-brand-600`, `bg-brand-50` - Brand blue
- `bg-slate-900`, `bg-slate-50` - Gray backgrounds
- `text-brand-600`, `text-slate-900` - Text colors
- `border-slate-200` - Borders

### Components
- `rounded-3xl` - Large border radius (24px)
- `px-4 py-3` - Padding
- `shadow-soft` - Custom shadow
- `transition` - Smooth transitions
- `hover:` - Hover states
- `disabled:opacity-60` - Disabled states

### Responsive
- `hidden lg:block` - Hidden on mobile, shown on desktop
- `grid gap-6 lg:grid-cols-[0.9fr_1.5fr]` - Two-column layout on desktop
- `max-h-[70vh]` - Max height for responsive design

---

## 🐛 Debug Logging

### Enable Console Logging
```javascript
// In ChatPage.jsx, add near listeners:
console.log('Rooms:', snapshot.docs.map(d => d.data()))
console.log('Messages:', snapshot.docs.map(d => d.data()))
console.log('Marked as seen:', unreadMessages.length, 'messages')
```

### Monitor Firestore Calls
Open Firebase Console:
1. Go to https://console.firebase.google.com
2. Select your project
3. Go to Firestore Database
4. View real-time database usage

---

## 📱 Testing URLs

| URL | Purpose |
|-----|---------|
| `/chats` | View all conversations |
| `/chat/chat_user1_user2` | View specific chat |
| `/customer-bookings` | View customer's bookings with Message buttons |
| `/worker-bookings` | View worker's bookings with Message buttons |

---

## 🔍 Common Patterns

### Cleanup Listener
```javascript
useEffect(() => {
  const unsubscribe = onSnapshot(q, (snapshot) => {
    // Handle snapshot
  })
  
  return () => unsubscribe() // Cleanup
}, [dependency])
```

### Async Operation with Error Handling
```javascript
const handleSend = async (e) => {
  e.preventDefault()
  setSending(true)
  
  try {
    // Firestore operation
    await addDoc(...)
  } catch (error) {
    console.error('Error:', error)
    alert('Failed to send. Try again.')
  } finally {
    setSending(false)
  }
}
```

### Conditional Rendering
```javascript
{!user && <SignInPrompt />}
{user && !roomId && <ChatList />}
{user && roomId && <ChatMessages />}
```

---

## 📊 Performance Tips

1. **Cache Participant Names**
   - Store in state to avoid repeated lookups
   - Only fetch new names when needed

2. **Batch Updates**
   - Use writeBatch for multiple message updates
   - More efficient than individual updates

3. **Listener Cleanup**
   - Unsubscribe from listeners in useEffect cleanup
   - Prevents memory leaks

4. **Scroll Optimization**
   - Track scroll position with ref
   - Don't force scroll during user manual scrolling

5. **Lazy Loading**
   - Load messages in batches for large chats
   - Pagination for 1000+ message rooms

---

## 🔐 Security Reminders

✅ DO:
- Only show chat button for accepted bookings
- Verify users are authenticated before accessing chat
- Validate room ID matches participants

❌ DON'T:
- Allow users to access other's chats
- Skip security rule checks
- Store sensitive data in message text
- Trust client-side filtering

---

## 📞 Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| "Conversation not found" | Room doesn't exist | Refresh or return to bookings |
| "Failed to send message" | Network or permission error | Check connection, verify security rules |
| "Messages not appearing" | Listener not attached | Check console for errors |
| "Auto-scroll not working" | Container ref issue | Verify messagesEndRef is mounted |

---

## 📚 Related Files

- Main Chat: `src/pages/ChatPage.jsx`
- Sidebar: `src/components/ChatSidebar.jsx`
- Messages: `src/components/MessageBubble.jsx`
- Input: `src/components/ChatInput.jsx`
- Booking Card: `src/components/BookingCard.jsx`
- Database Guide: `CHAT_SYSTEM_FIRESTORE.md`
- Implementation Guide: `CHAT_SYSTEM_GUIDE.md`
- Setup & Testing: `CHAT_SYSTEM_SETUP.md`

---

**Last Updated**: May 2026
**Version**: 1.0
