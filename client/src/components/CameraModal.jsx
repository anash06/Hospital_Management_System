import { useState, useRef, useEffect } from 'react'
import { FaCamera, FaTimes, FaVideo } from 'react-icons/fa'

const CameraModal = ({ isOpen, onClose, onCapture }) => {
  const [stream, setStream] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const videoRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      startCamera()
    } else {
      stopCamera()
    }
    return () => stopCamera()
  }, [isOpen])

  const startCamera = async () => {
    setLoading(true)
    setError('')
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 480, height: 480, facingMode: 'user' },
        audio: false,
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }
    } catch (err) {
      console.error('Camera access error:', err)
      setError('Could not access camera. Please check permissions.')
    } finally {
      setLoading(false)
    }
  }

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }
  }

  const handleCapture = () => {
    if (!videoRef.current) return
    const video = videoRef.current
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 480
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
      onCapture(dataUrl)
      stopCamera()
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl animate-fade-in border border-gray-100 dark:border-gray-700">
        
        {/* Header */}
        <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FaVideo className="text-primary-600 dark:text-primary-400 text-lg" />
            <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg">Take Profile Photo</h3>
          </div>
          <button
            onClick={() => {
              stopCamera()
              onClose()
            }}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <FaTimes />
          </button>
        </div>

        {/* Camera Feed area */}
        <div className="relative aspect-square bg-gray-900 flex items-center justify-center overflow-hidden">
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white space-y-3 bg-gray-900">
              <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-medium">Initializing camera...</p>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 text-red-400 bg-gray-900 space-y-2">
              <p className="font-semibold text-sm">{error}</p>
              <button
                onClick={startCamera}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-lg transition-colors"
              >
                Retry Access
              </button>
            </div>
          )}

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transform -scale-x-100 ${
              loading || error ? 'opacity-0' : 'opacity-100'
            }`}
          />
        </div>

        {/* Footer controls */}
        <div className="p-5 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-center gap-4">
          <button
            onClick={() => {
              stopCamera()
              onClose()
            }}
            className="px-5 py-2.5 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCapture}
            disabled={loading || !!error || !stream}
            className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white rounded-xl text-sm font-semibold shadow-lg hover:shadow-primary-500/20 flex items-center gap-2 transition-all"
          >
            <FaCamera />
            <span>Capture Photo</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default CameraModal
