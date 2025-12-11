import { useCallback, useRef } from 'react';

const audioContext = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

export function useSoundscape() {
  const lastPlayTime = useRef(0);
  const minInterval = 100;

  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.03) => {
    if (!audioContext) return;
    
    const now = Date.now();
    if (now - lastPlayTime.current < minInterval) return;
    lastPlayTime.current = now;

    try {
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }

      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume, audioContext.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (e) {
      console.log('Audio not available');
    }
  }, []);

  const playWhisper = useCallback(() => {
    playTone(280, 0.3, 'sine', 0.02);
    setTimeout(() => playTone(350, 0.25, 'sine', 0.015), 100);
  }, [playTone]);

  const playCaress = useCallback(() => {
    playTone(440, 0.15, 'sine', 0.02);
    setTimeout(() => playTone(550, 0.12, 'sine', 0.015), 50);
  }, [playTone]);

  const playHeartbeat = useCallback(() => {
    playTone(60, 0.15, 'sine', 0.04);
    setTimeout(() => playTone(55, 0.12, 'sine', 0.03), 150);
  }, [playTone]);

  const playAchievement = useCallback(() => {
    playTone(523, 0.15, 'sine', 0.025);
    setTimeout(() => playTone(659, 0.15, 'sine', 0.025), 100);
    setTimeout(() => playTone(784, 0.25, 'sine', 0.03), 200);
  }, [playTone]);

  const playSuccess = useCallback(() => {
    playTone(392, 0.12, 'sine', 0.02);
    setTimeout(() => playTone(523, 0.2, 'sine', 0.025), 80);
  }, [playTone]);

  const playHover = useCallback(() => {
    playTone(600, 0.08, 'sine', 0.01);
  }, [playTone]);

  return {
    playWhisper,
    playCaress,
    playHeartbeat,
    playAchievement,
    playSuccess,
    playHover,
    playTone
  };
}
