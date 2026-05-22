# Chat System Architecture Diagrams

## 🏗️ Component Hierarchy

```
App
└── ChatPage (Protected Route)
    ├── ChatSidebar
    │   └── Chat Room List
    │       └── Chat Room Button
    │
    ├── Messages Container
    │   └── MessageBubble (repeated)
    │       ├── Sender Name
    │       ├── Message Text
    │       ├── Timestamp
    │       └── Seen Status (✓ or ✓✓)
    │
    └── ChatInput
        ├── Textarea (auto-resize)
        ├── Character Counter
        └── Send Button
```

---

## 🔄 Real-time Message Flow

```
┌─────────────┐
│   User A    │
│  Sends Msg  │
└──────┬──────┘
       │
       ▼
┌─────────────────────────┐
│ ChatInput (Form Submit) │
└──────┬──────────────────┘
       │
       ▼
┌──────────────────────────────────┐
│ addDoc() - Add message           │
│ updateDoc() - Update last msg    │
│ (Firestore)                      │
└──────┬───────────────────────────┘
       │
       ▼
┌────────────────────────────────────┐
│ onSnapshot Listener Triggered      │
│ (Both users' listeners)            │
└──────┬─────────────────────────────┘
       │
       ▼
┌──────────────────────────────────┐
│ setMessages() - Update state     │
└──────┬───────────────────────────┘
       │
       ▼
┌──────────────────────────────────┐
│ MessageBubble Re-renders         │
└──────┬───────────────────────────┘
       │
       ▼
┌──────────────────────────────────┐
│ scrollToBottom() - Auto-scroll   │
└──────┬───────────────────────────┘
       │
       ▼ (after 1 second)
┌──────────────────────────────────┐
│ markMessagesAsSeen()             │
│ writeBatch() - Mark seen: true   │
└──────┬───────────────────────────┘
       │
       ▼
┌──────────────────────────────────┐
│ onSnapshot Updates (both users)  │
│ Message shows ✓✓ (double check)  │
└──────────────────────────────────┘
```

---

## 📊 Firestore Collection Structure

```
Firebase Project
│
└── Firestore Database
    │
    ├── chatRooms (Collection)
    │   │
    │   └── chat_user123_user456 (Document)
    │       ├── id: "chat_user123_user456"
    │       ├── participants: ["user123", "user456"]
    │       ├── customerId: "user123"
    │       ├── workerId: "user456"
    │       ├── lastMessage: "See you tomorrow!"
    │       ├── lastUpdated: 2026-05-22 14:30:00
    │       ├── createdAt: 2026-05-20 09:15:00
    │       │
    │       └── messages (Subcollection)
    │           │
    │           ├── msg_001 (Document)
    │           │   ├── senderId: "user123"
    │           │   ├── senderName: "John Doe"
    │           │   ├── text: "Hi, I need your service"
    │           │   ├── createdAt: 2026-05-20 09:15:00
    │           │   └── seen: true
    │           │
    │           ├── msg_002 (Document)
    │           │   ├── senderId: "user456"
    │           │   ├── senderName: "Jane Smith"
    │           │   ├── text: "Sure! I'm available"
    │           │   ├── createdAt: 2026-05-20 09:16:30
    │           │   └── seen: true
    │           │
    │           └── msg_003 (Document)
    │               ├── senderId: "user123"
    │               ├── senderName: "John Doe"
    │               ├── text: "See you tomorrow!"
    │               ├── createdAt: 2026-05-22 14:30:00
    │               └── seen: false
    │
    ├── users (Collection) [existing]
    │   ├── user123 (Document)
    │   │   ├── uid: "user123"
    │   │   ├── email: "john@example.com"
    │   │   ├── name: "John Doe"
    │   │   └── role: "customer"
    │   │
    │   └── user456 (Document)
    │       ├── uid: "user456"
    │       ├── email: "jane@example.com"
    │       ├── name: "Jane Smith"
    │       └── role: "worker"
    │
    └── bookings (Collection) [existing]
        └── booking_001 (Document)
            ├── customerId: "user123"
            ├── workerId: "user456"
            └── status: "accepted"
```

---

## 🔐 Data Flow & Access Control

```
┌─────────────────────────────────────────────────┐
│ User A (Authenticated)                          │
│ uid: "user123"                                  │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
        ┌─────────────────────┐
        │ Firebase Auth Check │
        │ (onAuthStateChanged)│
        └─────────────┬───────┘
                      │
                      ▼
        ┌──────────────────────────────┐
        │ Can Access chatRooms where:  │
        │ uid in participants[]        │
        └─────────────┬────────────────┘
                      │
                      ▼
        ┌──────────────────────────────┐
        │ Query with security rules:   │
        │ where(participants, contains,│
        │       user.uid)              │
        └─────────────┬────────────────┘
                      │
                      ▼
        ┌──────────────────────────────┐
        │ Can READ messages where:     │
        │ uid in room.participants[]   │
        │                              │
        │ Can WRITE messages where:    │
        │ uid == senderId &&           │
        │ uid in room.participants[]   │
        │                              │
        │ Can UPDATE messages where:   │
        │ uid in room.participants[]   │
        └──────────────────────────────┘
```

---

## 📱 Mobile vs Desktop Layout

```
DESKTOP (lg: ≥ 1024px)
┌────────────────────────────────────┐
│  ChatPage Container                │
│  ┌──────────┬───────────────────┐  │
│  │Sidebar   │ Chat Area         │  │
│  │          │ ┌───────────────┐ │  │
│  │ ┌──────┐ │ │ Header        │ │  │
│  │ │Room1 │ │ │               │ │  │
│  │ │Room2 │ │ │ Messages      │ │  │
│  │ │Room3 │ │ │               │ │  │
│  │ │Room4 │ │ │               │ │  │
│  │ └──────┘ │ │ ChatInput     │ │  │
│  │          │ └───────────────┘ │  │
│  └──────────┴───────────────────┘  │
└────────────────────────────────────┘

MOBILE (< 768px)
┌────────────────────┐
│ ChatPage Container │
│                    │
│ WITHOUT ROOM:      │
│ ┌────────────────┐ │
│ │ Sidebar        │ │
│ │ (Full width)   │ │
│ │ ┌────────────┐ │ │
│ │ │ Room 1     │ │ │
│ │ │ Room 2     │ │ │
│ │ │ Room 3     │ │ │
│ │ └────────────┘ │ │
│ └────────────────┘ │
│                    │
│ WITH ROOM:         │
│ ┌────────────────┐ │
│ │ Header         │ │
│ │ (Back button)  │ │
│ ├────────────────┤ │
│ │ Messages       │ │
│ │ (Scrollable)   │ │
│ │                │ │
│ │                │ │
│ ├────────────────┤ │
│ │ ChatInput      │ │
│ │ (Bottom fixed) │ │
│ └────────────────┘ │
└────────────────────┘
```

---

## 🔄 Auto-scroll Mechanism

```
User Scroll Event
       │
       ▼
┌─────────────────────────────────┐
│ handleScroll() Triggered        │
└────────────────┬────────────────┘
                 │
                 ▼
        ┌─────────────────────┐
        │ Calculate position: │
        │ scrollHeight -      │
        │ scrollTop -         │
        │ clientHeight < 100? │
        └────────┬────────────┘
                 │
        ┌────────┴────────┐
        │                 │
        ▼                 ▼
    YES: Close          NO: Far from
    to bottom           bottom
        │                 │
        ▼                 ▼
   Set Auto-scroll   Disable Auto-
   TRUE (enabled)    scroll FALSE
        │                 │
        └────────┬────────┘
                 │
    New Message Arrives
                 │
                 ▼
        ┌─────────────────────┐
        │ scrollToBottom()    │
        │ IF shouldAutoScroll │
        │ === TRUE            │
        └────────┬────────────┘
                 │
                 ▼
        ┌─────────────────────┐
        │ messagesEndRef.     │
        │ scrollIntoView()    │
        │ with smooth effect  │
        └─────────────────────┘
```

---

## 👤 User Role Integration

```
┌─────────────────────────────────────┐
│ Authentication Layer                │
│ ┌───────────┐        ┌───────────┐ │
│ │ Customer  │        │  Worker   │ │
│ │ (role)    │        │  (role)   │ │
│ └─────┬─────┘        └─────┬─────┘ │
└───────┼──────────────────────┼──────┘
        │                      │
        ▼                      ▼
┌──────────────┐       ┌──────────────┐
│ Book Service │       │ Accept Booking
│              │       │
│ Creates      │       │ Updates status
│ Booking      │       │ to 'accepted'
└──────┬───────┘       └──────┬───────┘
       │                      │
       ▼                      ▼
┌──────────────────────────────────────┐
│ Room Auto-Created                    │
│                                      │
│ participants: [customerId, workerId] │
│ customerId: (customer's uid)         │
│ workerId: (worker's uid)             │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│ Both Can Now:                        │
│ - View chat room                     │
│ - Send messages                      │
│ - See other's messages               │
│ - Mark messages as seen              │
└──────────────────────────────────────┘
```

---

## 📈 Performance Timeline

```
T=0ms   - User types and sends message
T=0-5ms - addDoc() + updateDoc() fire to Firestore
T=5-50ms - Firestore triggers onSnapshot listeners
T=50-100ms - React state updates, components re-render
T=100-150ms - New MessageBubble components mount
T=150-200ms - Auto-scroll animation begins (smooth behavior)
T=200-500ms - Scroll complete, messages visible
T=1000ms - markMessagesAsSeen() fires
T=1000-1050ms - writeBatch() updates seen field
T=1050-1100ms - onSnapshot updates trigger again
T=1100-1150ms - UI updates to show ✓✓ (double check)
```

---

## 🔗 Route Navigation Flow

```
BookingCard
(Accepted Booking)
    │
    ▼
┌─────────────────┐
│ Message Button  │
│ onClick         │
└────────┬────────┘
         │
         ▼
┌──────────────────────────┐
│ generateRoomId()         │
│ chat_user1_user2         │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ navigate(                │
│   `/chat/${roomId}`      │
│ )                        │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ ChatPage Mounts          │
│ with roomId param        │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ Load/Create Room         │
│ (useEffect)              │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ Setup Listeners          │
│ (onSnapshot)             │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ Render Chat Interface    │
│ Display Messages         │
└──────────────────────────┘
```

---

**Last Updated**: May 2026
**Version**: 1.0
