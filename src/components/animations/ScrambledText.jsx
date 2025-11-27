import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

const ScrambledText = ({ 
  children, 
  radius = 90, 
  duration = 1, 
  speed = 0.5,
  className = "",
  trigger = "hover" // "hover", "view", "immediate"
}) => {
  const textRef = useRef(null)
  const [isAnimating, setIsAnimating] = useState(false)
  const originalText = useRef("")
  const animationRef = useRef(null)
  
  const chars = "!@#$%^&*()_+-=[]{}|;:,.<>?ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  
  useEffect(() => {
    if (textRef.current) {
      originalText.current = textRef.current.textContent
    }
  }, [children])
  
  const scrambleText = () => {
    if (isAnimating || !textRef.current) return
    
    setIsAnimating(true)
    const text = originalText.current
    const textLength = text.length
    
    // Clear any existing animation
    if (animationRef.current) {
      animationRef.current.kill()
    }
    
    let iteration = 0
    
    animationRef.current = gsap.to({}, {
      duration: duration,
      ease: "power2.out",
      onUpdate: function() {
        const progress = this.progress()
        const revealCount = Math.floor(progress * textLength)
        
        let scrambledText = ""
        
        for (let i = 0; i < textLength; i++) {
          if (text[i] === " ") {
            scrambledText += " "
          } else if (i < revealCount) {
            scrambledText += text[i]
          } else {
            scrambledText += chars[Math.floor(Math.random() * chars.length)]
          }
        }
        
        if (textRef.current) {
          textRef.current.textContent = scrambledText
        }
        
        iteration++
      },
      onComplete: () => {
        if (textRef.current) {
          textRef.current.textContent = originalText.current
        }
        setIsAnimating(false)
      }
    })
  }
  
  const handleMouseEnter = () => {
    if (trigger === "hover") {
      scrambleText()
    }
  }
  
  useEffect(() => {
    if (trigger === "immediate") {
      scrambleText()
    } else if (trigger === "view") {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              scrambleText()
              observer.unobserve(entry.target)
            }
          })
        },
        { threshold: 0.1 }
      )
      
      if (textRef.current) {
        observer.observe(textRef.current)
      }
      
      return () => observer.disconnect()
    }
  }, [trigger])
  
  return (
    <span
      ref={textRef}
      className={`inline-block cursor-pointer transition-all duration-300 ${className}`}
      onMouseEnter={handleMouseEnter}
      style={{
        fontFamily: 'JetBrains Mono, monospace',
        letterSpacing: '0.05em',
      }}
    >
      {children}
    </span>
  )
}

export default ScrambledText
