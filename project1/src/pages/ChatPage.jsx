import React, { useEffect, useState, useRef, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { db } from '../services/firebase'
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
import { MessageSquare, Loader } from 'lucide-react'
import ChatSidebar from '../components/ChatSidebar'
import MessageBubble from '../components/MessageBubble'
import ChatInput from '../components/ChatInput'

function roomIdFor(userA, userB) {
  return `chat_${[userA, userB].sort().join('_')}`
}

function parseRoomId(roomId) {
  return roomId.replace(/^chat_/, '').split('_')
}

export default function ChatPage() {
  const { user, userProfile } = useAuth()
  const { roomId } = useParams()
  const navigate = useNavigate()
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)
  const [rooms, setRooms] = useState([])
  const [participantNames, setParticipantNames] = useState({})
  const [currentRoom, setCurrentRoom] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true)

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = useCallback(() => {
    if (shouldAutoScroll && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [shouldAutoScroll])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  // Track scroll position to disable auto-scroll when user scrolls up
  const handleScroll = useCallback((e) => {
    const container = e.target
    const isAtBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100
    setShouldAutoScroll(isAtBottom)
  }, [])

  // Listen to rooms
  useEffect(() => {
    if (!user) return
    const roomsQuery = query(
      collection(db, 'chatRooms'),
      where('participants', 'array-contains', user.uid),
      orderBy('lastUpdated', 'desc')
    )
    const unsubscribe = onSnapshot(roomsQuery, (snapshot) => {
      setRooms(snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() })))
    })
    return () => unsubscribe()
  }, [user])

  // Load or create current room
  useEffect(() => {
    const loadRoom = async () => {
      if (!user || !userProfile) {
        setLoading(false)
        return
      }
      if (!roomId) {
        setCurrentRoom(null)
        setMessages([])
        setLoading(false)
        return
      }

      try {
        const roomRef = doc(db, 'chatRooms', roomId)
        const snapshot = await getDoc(roomRef)
        if (snapshot.exists()) {
          setCurrentRoom({ id: snapshot.id, ...snapshot.data() })
          setLoading(false)
          return
        }

        const participants = parseRoomId(roomId)
        if (!participants.includes(user.uid) || participants.length !== 2) {
          setCurrentRoom(null)
          setLoading(false)
          return
        }

        const otherId = participants.find((id) => id !== user.uid)
        const roomDoc = {
          id: roomId,
          participants,
          customerId: userProfile.role === 'customer' ? user.uid : otherId,
          workerId: userProfile.role === 'worker' ? user.uid : otherId,
          lastMessage: '',
          lastUpdated: serverTimestamp()
        }
        await setDoc(roomRef, roomDoc)
        setCurrentRoom(roomDoc)
        setLoading(false)
      } catch (error) {
        console.error('Error loading room:', error)
        setLoading(false)
      }
    }
    loadRoom()
  }, [roomId, user, userProfile])

  // Listen to messages
  useEffect(() => {
    if (!currentRoom) {
      setMessages([])
      return
    }
    const messagesQuery = query(
      collection(db, 'chatRooms', currentRoom.id, 'messages'),
      orderBy('createdAt', 'asc')
    )
    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      setMessages(snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() })))
    })
    return () => unsubscribe()
  }, [currentRoom])

  // Load participant names
  useEffect(() => {
    if (!rooms.length || !user) return
    const otherIds = rooms.flatMap((room) => room.participants?.filter((id) => id !== user.uid) ?? [])
    const uniqueIds = [...new Set(otherIds.filter((id) => !participantNames[id]))]
    if (!uniqueIds.length) return

    const loadNames = async () => {
      const entries = await Promise.all(
        uniqueIds.map(async (id) => {
          const userSnap = await getDoc(doc(db, 'users', id))
          const userData = userSnap.exists() ? userSnap.data() : null
          return [id, userData?.name || userData?.email || 'Unknown']
        })
      )
      setParticipantNames((prev) => ({ ...prev, ...Object.fromEntries(entries) }))
    }
    loadNames()
  }, [rooms, user, participantNames])

  // Handle sending message
  const handleSend = async (event) => {
    event.preventDefault()
    if (!currentRoom || !text.trim() || !user || sending) return

    setSending(true)
    try {
      const messageData = {
        senderId: user.uid,
        senderName: userProfile?.name || user.email,
        text: text.trim(),
        createdAt: serverTimestamp(),
        seen: false
      }
      await addDoc(collection(db, 'chatRooms', currentRoom.id, 'messages'), messageData)
      await updateDoc(doc(db, 'chatRooms', currentRoom.id), {
        lastMessage: text.trim(),
        lastUpdated: serverTimestamp()
      })
      setText('')
      setShouldAutoScroll(true)
    } catch (error) {
      console.error('Error sending message:', error)
      alert('Failed to send message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const currentOtherId = currentRoom?.participants?.find((id) => id !== user.uid)
  const currentOtherName = currentOtherId ? participantNames[currentOtherId] : null

  if (!user) {
    return (
      <div className="mx-auto mt-12 max-w-4xl rounded-[32px] border border-slate-200 bg-white p-8 shadow-soft">
        <div className="text-center">
          <MessageSquare size={32} className="mx-auto text-slate-400 mb-4" />
          <p className="text-sm uppercase tracking-[0.24em] text-brand-600">Chat</p>
          <h1 className="mt-4 text-3xl font-bold text-slate-900">Sign in to start messaging</h1>
          <p className="mt-3 text-sm text-slate-500">Chat with workers or respond to new booking requests once you're logged in.</p>
          <button
            onClick={() => navigate('/auth')}
            className="mt-6 rounded-3xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700 transition"
          >
            Sign in now
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto mt-12 pb-8 px-4 sm:px-6 lg:px-0">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.5fr]">
        {/* Chat Sidebar */}
        <div className="hidden lg:block">
          <ChatSidebar
            rooms={rooms}
            participantNames={participantNames}
            currentRoomId={roomId}
            onNavigateHome={() => navigate('/')}
          />
        </div>

        {/* Mobile Chat List */}
        <div className="lg:hidden">
          {!roomId ? (
            <ChatSidebar
              rooms={rooms}
              participantNames={participantNames}
              currentRoomId={roomId}
              onNavigateHome={() => navigate('/')}
            />
          ) : null}
        </div>

        {/* Chat Area */}
        <div className="rounded-[32px] border border-slate-200 bg-white shadow-soft flex flex-col h-[calc(100vh-200px)] lg:h-auto lg:min-h-[600px]">
          {roomId ? (
            <>
              {/* Header */}
              <div className="border-b border-slate-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.24em] text-brand-600">Conversation</p>
                    <h3 className="mt-1 text-xl font-semibold text-slate-900">
                      {currentOtherName ? `Chat with ${currentOtherName}` : currentRoom?.workerId === user.uid ? 'Customer chat' : 'Worker chat'}
                    </h3>
                  </div>
                  <div className="hidden sm:flex items-center gap-3">
                    <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-600">
                      {messages.length} messages
                    </span>
                    <button
                      onClick={() => navigate('/chats')}
                      className="lg:hidden rounded-3xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition"
                    >
                      Back
                    </button>
                  </div>
                </div>
              </div>

              {/* Messages Container */}
              <div
                ref={messagesContainerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto p-6 space-y-4"
              >
                {loading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <Loader size={32} className="mx-auto animate-spin text-brand-600 mb-2" />
                      <p className="text-sm text-slate-500">Loading conversation…</p>
                    </div>
                  </div>
                ) : !currentRoom ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-sm text-slate-500">Conversation not found.</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <MessageSquare size={32} className="mx-auto text-slate-300 mb-2" />
                      <p className="text-sm text-slate-500">No messages yet. Start the conversation!</p>
                    </div>
                  </div>
                ) : (
                  messages.map((message, index) => {
                    const isOwn = message.senderId === user.uid
                    const showSender = index === 0 || messages[index - 1].senderId !== message.senderId
                    return (
                      <MessageBubble
                        key={message.id}
                        message={message}
                        isOwn={isOwn}
                        showSender={showSender}
                      />
                    )
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="border-t border-slate-200 p-6">
                <ChatInput
                  value={text}
                  onChange={setText}
                  onSubmit={handleSend}
                  disabled={!currentRoom}
                  isLoading={sending}
                  placeholder="Type your message..."
                />
              </div>
            </>
          ) : (
            <div className="hidden lg:flex items-center justify-center h-full">
              <div className="text-center">
                <MessageSquare size={48} className="mx-auto text-slate-300 mb-4" />
                <p className="text-sm text-slate-500">Select a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
