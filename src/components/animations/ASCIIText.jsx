import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'

const ASCIITextMesh = ({ text, enableWaves, asciiFontSize }) => {
  const meshRef = useRef()
  const originalPositions = useRef([])
  
  useFrame((state) => {
    if (!meshRef.current || !enableWaves) return
    
    const time = state.clock.getElapsedTime()
    const geometry = meshRef.current.geometry
    
    if (geometry && geometry.attributes.position) {
      const positions = geometry.attributes.position.array
      
      // Store original positions on first run
      if (originalPositions.current.length === 0) {
        originalPositions.current = [...positions]
      }
      
      // Apply wave effect
      for (let i = 0; i < positions.length; i += 3) {
        const x = originalPositions.current[i]
        const y = originalPositions.current[i + 1]
        const z = originalPositions.current[i + 2]
        
        positions[i] = x + Math.sin(time * 2 + x * 0.1) * 0.1
        positions[i + 1] = y + Math.cos(time * 1.5 + y * 0.1) * 0.1
        positions[i + 2] = z + Math.sin(time * 1.8 + z * 0.1) * 0.05
      }
      
      geometry.attributes.position.needsUpdate = true
    }
  })
  
  return (
    <Text
      ref={meshRef}
      text={text}
      fontSize={asciiFontSize || 8}
      anchorX="center"
      anchorY="middle"
      fillOpacity={0.8}
      strokeWidth={0.02}
      strokeColor="#00f5ff"
    >
      <meshStandardMaterial
        color="#ffffff"
        emissive="#00f5ff"
        emissiveIntensity={0.2}
        transparent
        opacity={0.9}
      />
    </Text>
  )
}

const ASCIIText = ({ text = "API_LAB", enableWaves = true, asciiFontSize = 8, className = "" }) => {
  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 50], fov: 75 }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#bf00ff" />
        
        <ASCIITextMesh
          text={text}
          enableWaves={enableWaves}
          asciiFontSize={asciiFontSize}
        />
      </Canvas>
    </div>
  )
}

export default ASCIIText
