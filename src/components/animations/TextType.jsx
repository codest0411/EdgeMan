import { useEffect, useRef, useState } from 'react'

const TextType = ({ 
  text = [], 
  typingSpeed = 70, 
  pauseDuration = 1500, 
  showCursor = true,
  className = "",
  onComplete = null
}) => {
  const [displayText, setDisplayText] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isTyping, setIsTyping] = useState(true)
  const [showCursorState, setShowCursorState] = useState(true)
  const timeoutRef = useRef(null)
  const intervalRef = useRef(null)
  
  // Cursor blinking effect
  useEffect(() => {
    if (!showCursor) return
    
    const cursorInterval = setInterval(() => {
      setShowCursorState(prev => !prev)
    }, 500)
    
    return () => clearInterval(cursorInterval)
  }, [showCursor])
  
  // Main typing effect
  useEffect(() => {
    if (!text.length) return
    
    const currentText = text[currentIndex]
    let charIndex = 0
    let isDeleting = false
    
    const type = () => {
      if (!isDeleting) {
        // Typing forward
        if (charIndex < currentText.length) {
          setDisplayText(currentText.substring(0, charIndex + 1))
          charIndex++
          timeoutRef.current = setTimeout(type, typingSpeed)
        } else {
          // Finished typing, pause then start deleting
          setIsTyping(false)
          timeoutRef.current = setTimeout(() => {
            isDeleting = true
            setIsTyping(true)
            type()
          }, pauseDuration)
        }
      } else {
        // Deleting backward
        if (charIndex > 0) {
          setDisplayText(currentText.substring(0, charIndex - 1))
          charIndex--
          timeoutRef.current = setTimeout(type, typingSpeed / 2) // Delete faster
        } else {
          // Finished deleting, move to next text
          isDeleting = false
          setCurrentIndex((prev) => (prev + 1) % text.length)
          setIsTyping(true)
          timeoutRef.current = setTimeout(type, typingSpeed)
          
          if (onComplete && currentIndex === text.length - 1) {
            onComplete()
          }
        }
      }
    }
    
    // Start typing
    timeoutRef.current = setTimeout(type, typingSpeed)
    
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [currentIndex, text, typingSpeed, pauseDuration, onComplete])
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])
  
  return (
    <span className={`inline-block ${className}`}>
      <span
        style={{
          fontFamily: 'JetBrains Mono, monospace',
          letterSpacing: '0.05em',
        }}
      >
        {displayText}
      </span>
      {showCursor && (
        <span
          className={`inline-block w-0.5 h-6 bg-current ml-1 transition-opacity duration-100 ${
            showCursorState ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            animation: isTyping ? 'none' : 'pulse 1s infinite',
          }}
        />
      )}
    </span>
  )
}

export default TextType
