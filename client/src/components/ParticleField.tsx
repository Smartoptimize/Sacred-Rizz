import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  color: string;
}

export function ParticleField({ count = 30, className = "" }: { count?: number; className?: string }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const colors = [
      'rgba(240, 77, 152, 0.6)',
      'rgba(255, 183, 77, 0.5)',
      'rgba(247, 206, 215, 0.4)',
      'rgba(198, 113, 78, 0.5)',
      'rgba(255, 255, 255, 0.3)',
    ];

    const newParticles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 4 + 1,
        opacity: Math.random() * 0.5 + 0.2,
        duration: Math.random() * 15 + 10,
        delay: Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    setParticles(newParticles);
  }, [count]);

  return (
    <div className={`fixed inset-0 pointer-events-none overflow-hidden ${className}`} style={{ zIndex: 0 }}>
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full"
          style={{
            left: `${particle.x}%`,
            width: particle.size,
            height: particle.size,
            backgroundColor: particle.color,
            boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`,
          }}
          initial={{ y: '100vh', opacity: 0 }}
          animate={{
            y: ['-10vh', '110vh'],
            opacity: [0, particle.opacity, particle.opacity, 0],
            x: [
              `${particle.x}%`,
              `${particle.x + (Math.random() - 0.5) * 20}%`,
              `${particle.x + (Math.random() - 0.5) * 20}%`,
              `${particle.x}%`,
            ],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}

export function EmberGlow({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      <motion.div
        className="absolute w-96 h-96 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(240, 77, 152, 0.15) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
        animate={{
          x: ['-20%', '120%'],
          y: ['10%', '60%', '20%'],
          scale: [1, 1.2, 0.9, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="absolute w-80 h-80 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(255, 183, 77, 0.12) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
        animate={{
          x: ['120%', '-20%'],
          y: ['70%', '20%', '50%'],
          scale: [0.8, 1.1, 1, 0.8],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="absolute w-64 h-64 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(198, 113, 78, 0.1) 0%, transparent 70%)',
          filter: 'blur(35px)',
        }}
        animate={{
          x: ['50%', '30%', '70%', '50%'],
          y: ['-10%', '50%', '30%', '-10%'],
          scale: [1, 0.7, 1.3, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  );
}

export function MorphingBlob({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute pointer-events-none ${className}`}>
      <motion.svg
        viewBox="0 0 200 200"
        className="w-full h-full"
        style={{ filter: 'blur(2px)' }}
      >
        <defs>
          <linearGradient id="blobGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <motion.stop
              offset="0%"
              animate={{
                stopColor: ['#F04D98', '#FFB74D', '#C6714E', '#F04D98'],
              }}
              transition={{ duration: 8, repeat: Infinity }}
            />
            <motion.stop
              offset="100%"
              animate={{
                stopColor: ['#8B5CF6', '#F04D98', '#FFB74D', '#8B5CF6'],
              }}
              transition={{ duration: 8, repeat: Infinity }}
            />
          </linearGradient>
        </defs>
        <motion.path
          fill="url(#blobGradient)"
          fillOpacity={0.3}
          animate={{
            d: [
              "M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.5,90,-16.3,88.5,-0.9C87,14.6,81.4,29.1,73.1,42.1C64.8,55.1,53.8,66.5,40.5,74.1C27.2,81.7,11.6,85.4,-3.4,83.4C-18.4,81.4,-32.8,73.7,-45.6,64.4C-58.4,55.1,-69.6,44.2,-77.1,31C-84.6,17.8,-88.4,2.3,-86.1,-12.1C-83.8,-26.5,-75.4,-39.8,-64.4,-50.8C-53.4,-61.8,-39.8,-70.5,-25.6,-77.5C-11.4,-84.5,3.4,-89.8,17.8,-88.3C32.2,-86.8,46.2,-78.5,44.7,-76.4Z",
              "M47.3,-79.9C62.1,-71.9,75.4,-60.6,83.4,-46.4C91.4,-32.2,94.1,-15.1,92.6,-0.9C91.1,13.4,85.4,26.7,77.4,38.8C69.4,50.9,59.1,61.7,46.5,69.8C33.9,77.9,19,83.3,2.4,84.4C-14.2,85.5,-32.3,82.3,-47.3,74.3C-62.3,66.3,-74.2,53.5,-81.3,38.6C-88.4,23.7,-90.7,6.7,-87.8,-8.9C-84.9,-24.5,-76.8,-38.7,-65.7,-50.1C-54.6,-61.5,-40.5,-70.1,-25.8,-78.1C-11.1,-86.1,4.2,-93.5,19.2,-93.1C34.2,-92.7,48.9,-84.5,47.3,-79.9Z",
              "M42.1,-72.1C55.3,-65.3,67.3,-55.3,75.6,-42.6C83.9,-29.9,88.5,-14.5,88.2,-0.2C87.9,14.1,82.7,28.2,74.6,40.4C66.5,52.6,55.5,62.9,42.6,70.3C29.7,77.7,14.9,82.2,-0.7,83.4C-16.3,84.6,-32.6,82.5,-46.2,75.4C-59.8,68.3,-70.7,56.2,-78.1,42.3C-85.5,28.4,-89.4,12.7,-87.6,-1.1C-85.8,-14.9,-78.3,-26.8,-69.4,-37.9C-60.5,-49,-50.2,-59.3,-38.1,-67.1C-26,-74.9,-12,-80.2,1.5,-82.8C15,-85.4,28.9,-78.9,42.1,-72.1Z",
              "M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.5,90,-16.3,88.5,-0.9C87,14.6,81.4,29.1,73.1,42.1C64.8,55.1,53.8,66.5,40.5,74.1C27.2,81.7,11.6,85.4,-3.4,83.4C-18.4,81.4,-32.8,73.7,-45.6,64.4C-58.4,55.1,-69.6,44.2,-77.1,31C-84.6,17.8,-88.4,2.3,-86.1,-12.1C-83.8,-26.5,-75.4,-39.8,-64.4,-50.8C-53.4,-61.8,-39.8,-70.5,-25.6,-77.5C-11.4,-84.5,3.4,-89.8,17.8,-88.3C32.2,-86.8,46.2,-78.5,44.7,-76.4Z",
            ],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          transform="translate(100 100)"
        />
      </motion.svg>
    </div>
  );
}

export function MagneticButton({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 15, stiffness: 150 };
  const xSpring = useSpring(x, springConfig);
  const ySpring = useSpring(y, springConfig);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distanceX = (e.clientX - centerX) * 0.3;
    const distanceY = (e.clientY - centerY) * 0.3;
    x.set(distanceX);
    y.set(distanceY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: xSpring, y: ySpring }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PulsingRing({ className = "", size = 200 }: { className?: string; size?: number }) {
  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute inset-0 rounded-full border-2"
          style={{
            borderColor: 'rgba(240, 77, 152, 0.3)',
          }}
          animate={{
            scale: [1, 2, 2.5],
            opacity: [0.6, 0.3, 0],
          }}
          transition={{
            duration: 3,
            delay: i * 1,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      ))}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(240, 77, 152, 0.2) 0%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.8, 1, 0.8],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  );
}

export function GlowingOrb({ className = "", color = "#F04D98" }: { className?: string; color?: string }) {
  return (
    <motion.div
      className={`relative ${className}`}
      animate={{
        scale: [1, 1.05, 1],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle, ${color}40 0%, transparent 70%)`,
          filter: 'blur(20px)',
        }}
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <div
        className="relative rounded-full w-full h-full"
        style={{
          background: `linear-gradient(135deg, ${color} 0%, ${color}80 100%)`,
          boxShadow: `0 0 40px ${color}60, 0 0 80px ${color}30`,
        }}
      />
    </motion.div>
  );
}
