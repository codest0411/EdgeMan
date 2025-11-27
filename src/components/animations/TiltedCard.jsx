import { useRef, useState } from 'react';

const springValues = {
  damping: 30,
  stiffness: 100,
  mass: 2
};

export default function TiltedCard({
  children,
  containerHeight = '300px',
  containerWidth = '100%',
  scaleOnHover = 1.05,
  rotateAmplitude = 8,
  showMobileWarning = false,
  className = ''
}) {
  const ref = useRef(null);
  const [transform, setTransform] = useState('');
  const [scale, setScale] = useState(1);

  function handleMouse(e) {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left - rect.width / 2;
    const offsetY = e.clientY - rect.top - rect.height / 2;

    const rotationX = (offsetY / (rect.height / 2)) * -rotateAmplitude;
    const rotationY = (offsetX / (rect.width / 2)) * rotateAmplitude;

    setTransform(`perspective(800px) rotateX(${rotationX}deg) rotateY(${rotationY}deg) scale(${scale})`);
  }

  function handleMouseEnter() {
    setScale(scaleOnHover);
  }

  function handleMouseLeave() {
    setScale(1);
    setTransform('perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)');
  }

  return (
    <div
      ref={ref}
      className={`relative w-full h-full transition-transform duration-200 ease-out ${className}`}
      style={{
        height: containerHeight,
        width: containerWidth,
        transform: transform || `perspective(800px) rotateX(0deg) rotateY(0deg) scale(${scale})`,
        transformStyle: 'preserve-3d'
      }}
      onMouseMove={handleMouse}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {showMobileWarning && (
        <div className="absolute top-4 text-center text-sm block sm:hidden z-10">
          This effect is not optimized for mobile. Check on desktop.
        </div>
      )}
      
      <div className="w-full h-full" style={{ transform: 'translateZ(0)' }}>
        {children}
      </div>
    </div>
  );
}
