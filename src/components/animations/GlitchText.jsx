import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

const GlitchText = ({ 
  children, 
  speed = 1, 
  enableShadows = true,
  className = "",
  trigger = "hover" // "hover", "continuous", "view"
}) => {
  const textRef = useRef(null)
  const glitchRef = useRef(null)
  const animationRef = useRef(null)
  
  useEffect(() => {
    if (!textRef.current) return
    
    // Create glitch layers
    const createGlitchLayers = () => {
      const container = textRef.current.parentElement
      if (!container || glitchRef.current) return
      
      const glitchContainer = document.createElement('div')
      glitchContainer.className = 'absolute inset-0 pointer-events-none'
      glitchRef.current = glitchContainer
      
      // Create multiple glitch layers
      for (let i = 0; i < 3; i++) {
        const layer = document.createElement('span')
        layer.textContent = children
        layer.className = `absolute inset-0 ${className}`
        layer.style.clipPath = `inset(${Math.random() * 100}% 0 ${Math.random() * 100}% 0)`
        
        if (i === 0) {
          layer.style.color = '#ff0080' // Neon pink
          layer.style.transform = 'translateX(-2px)'
        } else if (i === 1) {
          layer.style.color = '#00f5ff' // Neon blue
          layer.style.transform = 'translateX(2px)'
        } else {
          layer.style.color = '#bf00ff' // Neon purple
          layer.style.transform = 'translateY(1px)'
        }
        
        glitchContainer.appendChild(layer)
      }
      
      container.appendChild(glitchContainer)
    }
    
    createGlitchLayers()
    
    return () => {
      if (glitchRef.current && glitchRef.current.parentElement) {
        glitchRef.current.parentElement.removeChild(glitchRef.current)
        glitchRef.current = null
      }
    }
  }, [children, className])
  
  const startGlitch = () => {
    if (!glitchRef.current || animationRef.current) return
    
    const layers = glitchRef.current.children
    
    const glitchAnimation = () => {
      Array.from(layers).forEach((layer, index) => {
        gsap.set(layer, {
          clipPath: `inset(${Math.random() * 100}% 0 ${Math.random() * 100}% 0)`,
          x: (Math.random() - 0.5) * 4,
          y: (Math.random() - 0.5) * 2,
          opacity: Math.random() * 0.8 + 0.2,
        })
      })
    }
    
    animationRef.current = gsap.timeline({ repeat: -1 })
      .add(() => glitchAnimation())
      .to({}, { duration: 0.1 / speed })
      .add(() => glitchAnimation())
      .to({}, { duration: 0.1 / speed })
      .add(() => glitchAnimation())
      .to({}, { duration: Math.random() * 0.5 + 0.2 })
  }
  
  const stopGlitch = () => {
    if (animationRef.current) {
      animationRef.current.kill()
      animationRef.current = null
    }
    
    if (glitchRef.current) {
      Array.from(glitchRef.current.children).forEach(layer => {
        gsap.set(layer, {
          clipPath: 'none',
          x: 0,
          y: 0,
          opacity: 0,
        })
      })
    }
  }
  
  const handleMouseEnter = () => {
    if (trigger === "hover") {
      startGlitch()
    }
  }
  
  const handleMouseLeave = () => {
    if (trigger === "hover") {
      stopGlitch()
    }
  }
  
  useEffect(() => {
    if (trigger === "continuous") {
      startGlitch()
    } else if (trigger === "view") {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              startGlitch()
            } else {
              stopGlitch()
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
        stopGlitch()
      }
    }
    
    return () => stopGlitch()
  }, [trigger, speed])
  
  return (
    <div className="relative inline-block">
      <span
        ref={textRef}
        className={`relative z-10 ${className} ${enableShadows ? 'drop-shadow-lg' : ''}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 'bold',
          textShadow: enableShadows ? '0 0 10px currentColor' : 'none',
        }}
      >
        {children}
      </span>
    </div>
  )
}

export default GlitchText
