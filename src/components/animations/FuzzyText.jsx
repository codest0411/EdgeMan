import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

const FuzzyText = ({ 
  children, 
  baseIntensity = 0.2, 
  hoverIntensity = 0.5,
  className = "",
  trigger = "hover" // "hover", "continuous", "view"
}) => {
  const textRef = useRef(null)
  const [isActive, setIsActive] = useState(false)
  const animationRef = useRef(null)
  
  const createFuzzyEffect = (intensity) => {
    if (!textRef.current) return
    
    const blur = intensity * 10
    const opacity = 1 - (intensity * 0.3)
    const scale = 1 + (intensity * 0.1)
    
    gsap.to(textRef.current, {
      filter: `blur(${blur}px) contrast(${1 + intensity}) brightness(${1 + intensity * 0.5})`,
      opacity: opacity,
      scale: scale,
      duration: 0.3,
      ease: "power2.out"
    })
    
    // Add text shadow for glow effect
    const glowIntensity = intensity * 20
    textRef.current.style.textShadow = `
      0 0 ${glowIntensity}px currentColor,
      0 0 ${glowIntensity * 2}px currentColor,
      0 0 ${glowIntensity * 3}px currentColor
    `
  }
  
  const startContinuousFuzzy = () => {
    if (animationRef.current) return
    
    const animate = () => {
      const randomIntensity = baseIntensity + (Math.random() * 0.3)
      createFuzzyEffect(randomIntensity)
      
      animationRef.current = setTimeout(animate, 100 + Math.random() * 200)
    }
    
    animate()
  }
  
  const stopContinuousFuzzy = () => {
    if (animationRef.current) {
      clearTimeout(animationRef.current)
      animationRef.current = null
    }
    createFuzzyEffect(baseIntensity)
  }
  
  const handleMouseEnter = () => {
    if (trigger === "hover") {
      setIsActive(true)
      createFuzzyEffect(hoverIntensity)
    }
  }
  
  const handleMouseLeave = () => {
    if (trigger === "hover") {
      setIsActive(false)
      createFuzzyEffect(baseIntensity)
    }
  }
  
  useEffect(() => {
    // Initialize with base intensity
    createFuzzyEffect(baseIntensity)
    
    if (trigger === "continuous") {
      startContinuousFuzzy()
    } else if (trigger === "view") {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              startContinuousFuzzy()
            } else {
              stopContinuousFuzzy()
            }
          })
        },
        { threshold: 0.1 }
      )
      
      if (textRef.current) {
        observer.observe(textRef.current)
      }
      
      return () => {
        observer.disconnect()
        stopContinuousFuzzy()
      }
    }
    
    return () => stopContinuousFuzzy()
  }, [trigger, baseIntensity, hoverIntensity])
  
  return (
    <span
      ref={textRef}
      className={`inline-block transition-all duration-300 cursor-pointer ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        fontFamily: 'JetBrains Mono, monospace',
        fontWeight: 'bold',
        willChange: 'filter, transform, opacity',
      }}
    >
      {children}
    </span>
  )
}

export default FuzzyText
