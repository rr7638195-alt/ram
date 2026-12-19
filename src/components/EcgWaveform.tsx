import { useEffect, useRef } from 'react';

interface EcgWaveformProps {
  bpm: number;
  active: boolean;
  accentColor?: string;
}

/**
 * Generates a stylized PQRST cardiac pulse amplitude for phase t in [0, 1).
 */
function ecgSample(t: number): number {
  if (t < 0.08) {
    // P wave
    return Math.sin((t / 0.08) * Math.PI) * 0.14;
  }
  if (t >= 0.14 && t < 0.17) {
    // Q dip
    return -Math.sin(((t - 0.14) / 0.03) * Math.PI) * 0.18;
  }
  if (t >= 0.17 && t < 0.22) {
    // R spike
    return Math.sin(((t - 0.17) / 0.05) * Math.PI) * 0.96;
  }
  if (t >= 0.22 && t < 0.26) {
    // S dip
    return -Math.sin(((t - 0.22) / 0.04) * Math.PI) * 0.34;
  }
  if (t >= 0.38 && t < 0.56) {
    // T wave
    return Math.sin(((t - 0.38) / 0.18) * Math.PI) * 0.25;
  }
  return 0;
}

export function EcgWaveform({
  bpm,
  active,
  accentColor = '#5be3c8',
}: EcgWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);
  const samplesRef = useRef<number[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const totalPoints = 240;
    if (samplesRef.current.length !== totalPoints) {
      samplesRef.current = new Array(totalPoints).fill(0);
    }

    let rafId = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = canvas.width;
      const h = canvas.height;
      const midY = h * 0.56;
      const amp = h * 0.36;

      if (active) {
        const beatsPerSec = Math.max(0.4, bpm / 60);
        const steps = Math.max(1, Math.round(dt * 95));
        const phaseStep = (dt * beatsPerSec) / steps;
        for (let i = 0; i < steps; i++) {
          phaseRef.current = (phaseRef.current + phaseStep) % 1;
          const val = ecgSample(phaseRef.current) + (Math.random() - 0.5) * 0.015;
          samplesRef.current.push(val);
          samplesRef.current.shift();
        }
      } else {
        samplesRef.current.push(0);
        samplesRef.current.shift();
      }

      ctx.clearRect(0, 0, w, h);

      // Subtle oscilloscope grid
      ctx.strokeStyle = 'rgba(130, 180, 200, 0.07)';
      ctx.lineWidth = Math.max(1, dpr * 0.8);
      const gridStepX = 36 * dpr;
      const gridStepY = 28 * dpr;
      ctx.beginPath();
      for (let x = 0; x <= w; x += gridStepX) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y <= h; y += gridStepY) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Waveform line with tail fade
      const data = samplesRef.current;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < data.length; i++) {
        const x = (i / (data.length - 1)) * w;
        const y = midY - data[i] * amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, `${accentColor}15`);
      grad.addColorStop(0.55, `${accentColor}99`);
      grad.addColorStop(1, accentColor);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2 * dpr;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = active ? 10 * dpr : 0;
      ctx.stroke();

      // Leading dot
      const lastVal = data[data.length - 1];
      ctx.beginPath();
      ctx.arc(w - 3 * dpr, midY - lastVal * amp, 3.8 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = active ? '#eef6f8' : `${accentColor}88`;
      ctx.fill();
      ctx.restore();

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [bpm, active, accentColor]);

  return (
    <div className="relative h-[190px] w-full overflow-hidden rounded-xl border border-[#82b4c8]/12 bg-[#08121a]">
      <canvas ref={canvasRef} className="h-full w-full block" />
      {!active && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#08121a]/45">
          <span className="rounded-full border border-[#82b4c8]/20 bg-[#0d1d29]/90 px-3.5 py-1.5 text-[12px] font-medium text-[#8ea7b3]">
            Monitoring paused — press Start monitoring
          </span>
        </div>
      )}
    </div>
  );
}
