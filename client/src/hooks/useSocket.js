import { useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from '../context/AuthContext'

const useSocket = (onEvent) => {
  const { user } = useAuth()
  const socketRef = useRef(null)

  useEffect(() => {
    if (!user) return

    socketRef.current = io(window.location.origin, { transports: ['websocket'] })

    socketRef.current.on('connect', () => {
      socketRef.current.emit('join', user._id)
    })

    if (onEvent) {
      Object.entries(onEvent).forEach(([event, handler]) => {
        socketRef.current.on(event, handler)
      })
    }

    return () => {
      if (socketRef.current) socketRef.current.disconnect()
    }
  }, [user])

  return socketRef.current
}

export default useSocket
