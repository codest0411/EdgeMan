// Simple wrapper component without animations
const ScrollFloat = ({ 
  children, 
  animationDuration = 1, 
  delay = 0,
  yOffset = 50,
  className = ''
}) => {
  // Just return children without any animation
  return (
    <div className={className}>
      {children}
    </div>
  )
}

export default ScrollFloat
