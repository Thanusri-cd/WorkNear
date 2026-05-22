# WorkNear Chat System - Implementation Guide

## Overview

The WorkNear chat system enables real-time messaging between customers and workers after a booking is accepted. It uses Firebase Firestore for data storage and real-time listeners for instant message synchronization.

## 🎯 Key Features

- ✅ **Real-time Messaging**: Messages appear instantly using Firestore `onSnapshot` listeners
- ✅ **Auto-scrolling**: Automatically scrolls to the latest message, disabled when user scrolls up
- ✅ **Message Status**: Track whether messages have been seen by recipients
- ✅ **Responsive Mobile Layout**: Full-featured chat on mobile with optimized UI
- ✅ **Server Timestamps**: Consistent message timing across all clients
- ✅ **Message History**: All messages ordered chronologically
- ✅ **Quick Access**: Message button on accepted bookings for instant chat initiation

## 📁 Project Structure

```
src/
├── components/
│   ├── ChatSidebar.jsx        # Left sidebar showing all conversations
│   ├── ChatInput.jsx          # Message input form with auto-resize
│   ├── MessageBubble.jsx      # Individual message display with status
│   └── BookingCard.jsx        # Updated with Message button
├── pages/
│   ├── ChatPage.jsx           # Main chat interface
│   ├── CustomerBookings.jsx   # Updated with chat props
│   └── WorkerBookings.jsx     # Updated with chat props
└── firebase/
    └── firebase.js            # Firebase configuration
```

## 🚀 Getting Started

### 1. Firebase Setup

The chat system is already integrated with your Firebase configuration. Ensure these are exported from `src/firebase/firebase.js`:

```javascript
export const auth = getAuth(app)
export const db = getFirestore(app)
```

### 2. Component Usage

#### ChatPage - Main Interface
```javascript
import ChatPage from './pages/ChatPage'

// Route: /chat/:roomId or /chats
```

**Features:**
- List of all user's conversations (sidebar)
- Message display area with auto-scroll
- Message input with Ctrl+Enter to send
- Seen status indicators
- Mobile-responsive layout

#### MessageBubble - Individual Messages
```javascript
import MessageBubble from './components/MessageBubble'

<MessageBubble
  message={{ text: "Hello!", senderId: "user1", createdAt: {...}, seen: true }}
  isOwn={true}
  showSender={true}
/>
```

#### ChatInput - Message Composer
```javascript
import ChatInput from './components/ChatInput'

<ChatInput
  value={text}
  onChange={(text) => setText(text)}
  onSubmit={handleSend}
  disabled={false}
  isLoading={false}
/>
```

## 🔄 How It Works

### Message Flow

1. **User types and sends message** → ChatInput component
2. **Message saved to Firestore** with `serverTimestamp()`
3. **Room's lastMessage updated** for sidebar sorting
4. **onSnapshot listener triggers** on both clients
5. **UI updates with new message** in real-time
6. **Auto-scroll to bottom** (if enabled)
7. **Recipient marked message as seen** after 1 second delay

### Room ID Generation

Rooms use a deterministic ID to prevent duplicates:

```javascript
function roomIdFor(userA, userB) {
  return `chat_${[userA, userB].sort().join('_')}`
}
// Example: chat_user123_user456 (sorted alphabetically)
```

### Auto-Scroll Logic

```javascript
// Scroll is automatically enabled when:
- New messages arrive
- User scrolls down near bottom (100px threshold)

// Scroll is disabled when:
- User manually scrolls up
- Allows reading older messages without jumping
```

### Seen Status

```javascript
// Messages marked as seen:
- After 1 second delay when message comes into view
- Only for messages sent by OTHER users
- Batch update for efficiency

// Visual indicators:
- ✓ (single check) = sent
- ✓✓ (double check) = seen
```

## 📊 Firestore Structure

### Collections

**chatRooms**
```
/chatRooms/{roomId}
  ├── id: "chat_user1_user2"
  ├── participants: ["customerId", "workerId"]
  ├── lastMessage: "Your last message here"
  ├── lastUpdated: timestamp
  └── createdAt: timestamp
```

**messages** (subcollection)
```
/chatRooms/{roomId}/messages/{messageId}
  ├── senderId: "userId"
  ├── senderName: "User Name"
  ├── text: "Message content"
  ├── createdAt: timestamp
  └── seen: boolean
```

## 🎨 UI Styling

All components use the WorkNear premium blue-white color scheme:

- **Brand Blue**: `bg-brand-600`, `text-brand-600`
- **Brand Light**: `bg-brand-50`, `border-brand-200`
- **Text**: `text-slate-900` (dark), `text-slate-500` (secondary)
- **Borders**: `border-slate-200`
- **Backgrounds**: `bg-white`, `bg-slate-50`

### Responsive Breakpoints

- **Mobile** (`< 768px`): Chat list shown on separate page, full-height chat area
- **Tablet** (`768px - 1024px`): Side-by-side layout with optimized widths
- **Desktop** (`> 1024px`): Full two-column layout with sticky sidebar

## 🔐 Security

The system respects Firebase security rules. Only users who are participants in a chat room can:
- Read the room
- Read messages
- Send messages
- Update message status

## 📱 Mobile Optimization

### Mobile-First Features

1. **Stack Layout**: Chat list and message area stack on mobile
2. **Full Height**: Message container takes full viewport height
3. **Touch Friendly**: Large tap targets (48px minimum)
4. **Keyboard**: Auto-focuses input on mobile
5. **Status Indicators**: Minimal, non-distracting design

### Mobile Navigation

- Chat list shown when no room selected
- Back button to return to chat list
- Bottom input area remains visible while scrolling

## 🚦 Starting a Chat from Bookings

When a booking is accepted, a **Message** button appears on the BookingCard:

```javascript
// Generates deterministic room ID
const roomId = roomIdFor(currentUserId, otherUserId)

// Navigates to chat
navigate(`/chat/${roomId}`)

// Room auto-created if doesn't exist
```

## 🐛 Troubleshooting

### Messages not appearing?
- Check Firestore security rules allow read/write
- Verify `onSnapshot` listeners are active
- Check browser console for errors

### Auto-scroll not working?
- Ensure `messagesEndRef` is properly set
- Verify `shouldAutoScroll` state is true
- Check container has `overflow-y-auto`

### Seen status not updating?
- Wait 1+ seconds for batch update
- Check both users are in participants array
- Verify message `seen` field exists

### Performance issues with many messages?
- Implement message pagination (load older messages on demand)
- Limit initial message load to last 50 messages
- Use Firestore composite indexes for large datasets

## 📈 Future Enhancements

### Planned Features
- [ ] Typing indicators ("User is typing...")
- [ ] Message reactions (emoji, thumbs up, etc.)
- [ ] Image/file attachments
- [ ] Message search
- [ ] Chat archiving
- [ ] Unread message counter
- [ ] Notification system integration
- [ ] Read receipts with exact timestamps
- [ ] Message pagination for large chats
- [ ] Voice message support

### Performance Improvements
- Implement virtual scrolling for 1000+ messages
- Add message compression for old chats
- Implement offline message queue
- Cache user data locally

## 🔗 File References

- **Main Chat Page**: [ChatPage.jsx](src/pages/ChatPage.jsx)
- **Sidebar Component**: [ChatSidebar.jsx](src/components/ChatSidebar.jsx)
- **Message Display**: [MessageBubble.jsx](src/components/MessageBubble.jsx)
- **Input Component**: [ChatInput.jsx](src/components/ChatInput.jsx)
- **Booking Card Integration**: [BookingCard.jsx](src/components/BookingCard.jsx)
- **Firebase Structure**: [CHAT_SYSTEM_FIRESTORE.md](CHAT_SYSTEM_FIRESTORE.md)

## 💡 Code Examples

### Send Message
```javascript
const handleSend = async (event) => {
  event.preventDefault()
  if (!currentRoom || !text.trim()) return

  try {
    await addDoc(
      collection(db, 'chatRooms', currentRoom.id, 'messages'),
      {
        senderId: user.uid,
        senderName: userProfile?.name,
        text: text.trim(),
        createdAt: serverTimestamp(),
        seen: false
      }
    )
    await updateDoc(doc(db, 'chatRooms', currentRoom.id), {
      lastMessage: text.trim(),
      lastUpdated: serverTimestamp()
    })
    setText('')
  } catch (error) {
    console.error('Error sending message:', error)
  }
}
```

### Listen to Messages
```javascript
useEffect(() => {
  if (!currentRoom) return
  
  const q = query(
    collection(db, 'chatRooms', currentRoom.id, 'messages'),
    orderBy('createdAt', 'asc')
  )
  
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const msgs = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
    setMessages(msgs)
  })
  
  return () => unsubscribe()
}, [currentRoom])
```

### Mark Messages as Seen
```javascript
const markMessagesAsSeen = useCallback(async () => {
  const unreadMessages = messages.filter(
    msg => msg.senderId !== user.uid && !msg.seen
  )
  
  if (unreadMessages.length === 0) return
  
  const batch = writeBatch(db)
  unreadMessages.forEach(msg => {
    batch.update(
      doc(db, 'chatRooms', currentRoom.id, 'messages', msg.id),
      { seen: true }
    )
  })
  await batch.commit()
}, [currentRoom, messages, user])
```

## 📞 Support

For issues or questions about the chat system:
1. Check the troubleshooting section above
2. Review Firestore security rules
3. Check browser console for Firebase errors
4. Verify all Firestore listeners are properly subscribed/unsubscribed

---

**Last Updated**: May 2026
**Version**: 1.0
**Status**: Production Ready ✅
