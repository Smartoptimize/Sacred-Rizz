import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';

export function FloatingElement({ children, delay = 0, amplitude = 10 }: { children: React.ReactNode; delay?: number; amplitude?: number }) {
  return (
    <motion.div
      animate={{
        y: [-amplitude, amplitude, -amplitude],
        rotate: [-1, 1, -1],
      }}
      transition={{
        duration: 6,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      {children}
    </motion.div>
  );
}

export function RevealOnScroll({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [50, 0, 0, -50]);
  const scale = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.9, 1, 1, 0.9]);

  return (
    <motion.div ref={ref} style={{ opacity, y, scale }} className={className}>
      {children}
    </motion.div>
  );
}

export function StaggeredReveal({ children, staggerDelay = 0.1 }: { children: React.ReactNode[]; staggerDelay?: number }) {
  return (
    <>
      {children.map((child, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.6,
            delay: index * staggerDelay,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        >
          {child}
        </motion.div>
      ))}
    </>
  );
}

export function GlassCard({ children, className = "", blur = 12 }: { children: React.ReactNode; className?: string; blur?: number }) {
  return (
    <motion.div
      whileHover={{ 
        scale: 1.02,
        boxShadow: '0 25px 80px rgba(139, 0, 0, 0.2), 0 0 60px rgba(205, 127, 50, 0.1)',
      }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`relative overflow-hidden ${className}`}
      style={{
        background: 'rgba(15, 8, 8, 0.7)',
        backdropFilter: `blur(${blur}px)`,
        WebkitBackdropFilter: `blur(${blur}px)`,
        border: '1px solid rgba(205, 127, 50, 0.2)',
        borderRadius: '28px',
      }}
    >
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 50%, rgba(139, 0, 0, 0.05) 100%)',
        }}
      />
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-0"
        whileHover={{ opacity: 1 }}
        style={{
          background: 'radial-gradient(circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(139, 0, 0, 0.15) 0%, transparent 50%)',
        }}
      />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

export function ShimmerButton({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(205, 127, 50, 0.2), transparent)',
        }}
        animate={{
          x: ['-100%', '200%'],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          repeatDelay: 3,
          ease: 'easeInOut',
        }}
      />
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}

export function BreathingGlow({ children, className = "", color = "rgba(139, 0, 0, 0.4)" }: { children: React.ReactNode; className?: string; color?: string }) {
  return (
    <motion.div
      className={`relative ${className}`}
      animate={{
        boxShadow: [
          `0 0 20px ${color}, 0 0 40px transparent`,
          `0 0 40px ${color}, 0 0 80px ${color}`,
          `0 0 20px ${color}, 0 0 40px transparent`,
        ],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      {children}
    </motion.div>
  );
}

export function LiquidBackground({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
          </filter>
          <linearGradient id="liquidGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(139, 0, 0, 0.08)" />
            <stop offset="50%" stopColor="rgba(169, 113, 66, 0.05)" />
            <stop offset="100%" stopColor="rgba(205, 127, 50, 0.08)" />
          </linearGradient>
        </defs>
        <g filter="url(#goo)">
          <motion.circle
            cx="20"
            cy="50"
            r="15"
            fill="url(#liquidGrad)"
            animate={{
              cx: [20, 80, 50, 20],
              cy: [50, 30, 70, 50],
              r: [15, 20, 12, 15],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="80"
            cy="50"
            r="12"
            fill="url(#liquidGrad)"
            animate={{
              cx: [80, 30, 60, 80],
              cy: [50, 70, 20, 50],
              r: [12, 18, 14, 12],
            }}
            transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="50"
            cy="80"
            r="10"
            fill="url(#liquidGrad)"
            animate={{
              cx: [50, 70, 25, 50],
              cy: [80, 40, 60, 80],
              r: [10, 15, 12, 10],
            }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      </svg>
    </div>
  );
}

export function CursorGlow() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
      setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.body.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.body.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const springX = useSpring(mousePos.x, { damping: 25, stiffness: 200 });
  const springY = useSpring(mousePos.y, { damping: 25, stiffness: 200 });

  return (
    <motion.div
      className="fixed pointer-events-none z-50"
      style={{
        x: springX,
        y: springY,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        opacity: isVisible ? 1 : 0,
        scale: isVisible ? 1 : 0.5,
      }}
      transition={{ duration: 0.2 }}
    >
      <div
        className="w-40 h-40 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(139, 0, 0, 0.12) 0%, transparent 70%)',
          filter: 'blur(20px)',
        }}
      />
    </motion.div>
  );
}

export function AuroraBackground({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <motion.div
        className="absolute w-[200%] h-[200%] -left-1/2 -top-1/2"
        style={{
          background: `
            radial-gradient(ellipse at 20% 30%, rgba(139, 0, 0, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 70%, rgba(169, 113, 66, 0.06) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, rgba(205, 127, 50, 0.04) 0%, transparent 60%)
          `,
        }}
        animate={{
          rotate: [0, 360],
        }}
        transition={{
          duration: 120,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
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
            borderColor: 'rgba(139, 0, 0, 0.3)',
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
          background: 'radial-gradient(circle, rgba(139, 0, 0, 0.2) 0%, transparent 70%)',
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

export function GlowingOrb({ className = "", color = "#8B0000" }: { className?: string; color?: string }) {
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
