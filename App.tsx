import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
} from "recharts";

// -----------------------------
// Small UI helpers
// -----------------------------
const Section = ({ title, subtitle, children }: any) => (
  <motion.section
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="rounded-2xl bg-white/70 border shadow-sm p-5 md:p-6"
  >
    <div className="mb-3">
      <h2 className="text-xl md:text-2xl font-semibold tracking-tight">{title}</h2>
      {subtitle && (
        <p className="text-sm text-gray-500 mt-1 leading-relaxed">{subtitle}</p>
      )}
    </div>
    {children}
  </motion.section>
);

const Num = ({ label, value, setValue, min, max, step = 1, suffix = "" }: any) => (
  <label className="flex flex-col gap-1 text-sm">
    <span className="text-gray-600">{label}</span>
    <div className="flex items-center gap-2">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="w-40"
      />
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="w-28 px-2 py-1 border rounded-md"
      />
      <span className="text-gray-500">{suffix}</span>
    </div>
  </label>
);

// -----------------------------
// (1) MECHANICAL / COFFEE COOLING
// -----------------------------
function MechanicalEntropySim() {
  const [m, setM] = useState(0.25);
  const [c, setC] = useState(4180);
  const [k, setK] = useState(0.002);
  const [T0C, setT0C] = useState(80);
  const [TaC, setTaC] = useState(22);
  const [tmax, setTmax] = useState(3600);
  const [dt, setDt] = useState(5);

  const data = useMemo(() => {
    let T = T0C + 273.15;
    const Ta = TaC + 273.15;
    let S_coffee = 0;
    let S_env = 0;
    const out: any[] = [];

    for (let t = 0; t <= tmax; t += dt) {
      const S_total = S_coffee + S_env;
      out.push({ t, T: T - 273.15, S_coffee, S_env, S_total });
      const dT = -k * (T - Ta) * dt;
      const dQ = m * c * dT;
      S_coffee += dQ / T;
      S_env += -dQ / Ta;
      T += dT;
    }
    return out;
  }, [m, c, k, T0C, TaC, tmax, dt]);

  return (
    <Section
      title="(1) Mekanik Entropi — Kahvenin Soğuması"
      subtitle="Newton soğuma yasası ile kahve sıcaklığı ve entropi değişimleri: dQ = m·c·dT; dS_kahve = dQ/T; dS_çevre = -dQ/Ta; toplam ΔS ≥ 0."
    >
      <div className="grid md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-3">
          <Num label="Kütle (m)" value={m} setValue={setM} min={0.1} max={1.0} step={0.01} suffix="kg" />
          <Num label="Özgül ısı (c)" value={c} setValue={setC} min={2000} max={5000} step={10} suffix="J/(kg·K)" />
          <Num label="Soğuma katsayısı (k)" value={k} setValue={setK} min={0.0005} max={0.01} step={0.0005} suffix="1/s" />
          <Num label="Başlangıç Sıcaklığı" value={T0C} setValue={setT0C} min={30} max={95} step={1} suffix="°C" />
          <Num label="Ortam Sıcaklığı" value={TaC} setValue={setTaC} min={0} max={40} step={1} suffix="°C" />
          <Num label="Toplam süre" value={tmax} setValue={setTmax} min={600} max={7200} step={60} suffix="s" />
          <Num label="Zaman adımı" value={dt} setValue={setDt} min={1} max={30} step={1} suffix="s" />
          <p className="text-xs text-gray-500 mt-1">Not: Entropiler J/K cinsindendir.</p>
        </div>
        <div className="flex flex-col gap-6">
          <div className="h-64 w-full">
            <ResponsiveContainer>
              <LineChart data={data} margin={{ top: 5, right: 15, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="t" tickFormatter={(v) => `${Math.round((v as number) / 60)} dk`} />
                <YAxis yAxisId="left" label={{ value: "°C", angle: -90, position: "insideLeft" }} />
                <Tooltip formatter={(v: any) => (typeof v === "number" ? v.toFixed(3) : v)} />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="T" name="Kahve Sıcaklığı" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer>
              <LineChart data={data} margin={{ top: 5, right: 15, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="t" tickFormatter={(v) => `${Math.round((v as number) / 60)} dk`} />
                <YAxis label={{ value: "Entropi (J/K)", angle: -90, position: "insideLeft" }} />
                <Tooltip formatter={(v: any) => (typeof v === "number" ? v.toFixed(6) : v)} />
                <Legend />
                <Line type="monotone" dataKey="S_coffee" name="ΔS_kahve" dot={false} />
                <Line type="monotone" dataKey="S_env" name="ΔS_çevre" dot={false} />
                <Line type="monotone" dataKey="S_total" name="ΔS_toplam" strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Section>
  );
}

// -----------------------------
// (2) STATISTICAL / PERFUME DIFFUSION — ADVANCED
// -----------------------------
function DiffusionEntropySim() {
  const [N, setN] = useState(40);
  const [D, setD] = useState(1.0e-3);
  const [dx, setDx] = useState(0.05);
  const [dt, setDt] = useState(1.0);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(30);
  const [boundary, setBoundary] = useState<'reflect' | 'open' | 'periodic'>('reflect');
  const [srcStrength, setSrcStrength] = useState(1000);
  const [srcRadius, setSrcRadius] = useState(1);
  const [windX0, setWindX0] = useState(0.0);
  const [windY0, setWindY0] = useState(0.0);
  const [windAmp, setWindAmp] = useState(0.2);
  const [windFreq, setWindFreq] = useState(0.01);
  const [showParticles, setShowParticles] = useState(true);
  const [palette, setPalette] = useState<'viridis' | 'inferno' | 'gray'>('viridis');
  const [showContours, setShowContours] = useState(true);
  const [contourLevels, setContourLevels] = useState(8);

  const particlesRef = useRef<Array<{ x: number; y: number }>>([]);
  const gridRef = useRef<Float32Array | null>(null);
  const totalRef = useRef(0);
  const stepRef = useRef(0);
  const [entropySeries, setEntropySeries] = useState<any[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const alpha = useMemo(() => (D * dt) / (dx * dx), [D, dx, dt]);

  // Color maps
  const cmap = (t: number): [number, number, number] => {
    const clamp = (x: number) => Math.min(1, Math.max(0, x));
    t = clamp(t);
    if (palette === 'gray') {
      const g = Math.floor(255 * (1 - t));
      return [g, g, g];
    }
    if (palette === 'inferno') {
      const r = clamp(0.5 + 1.5 * t - 1.0 * t * t);
      const g = clamp(0.2 + 1.2 * t - 0.8 * t * t);
      const b = clamp(0.1 + 0.7 * (1 - t));
      return [Math.floor(255 * r), Math.floor(255 * g), Math.floor(255 * b)];
    }
    const r = Math.min(1, Math.max(0, 0.267 + 2.003 * t - 1.517 * t * t));
    const g = Math.min(1, Math.max(0, 0.005 + 2.4 * t - 1.9 * t * t));
    const b = Math.min(1, Math.max(0, 0.33 + 1.2 * (1 - t)));
    return [Math.floor(255 * r), Math.floor(255 * g), Math.floor(255 * b)];
  };

  // Full reset
  const resetSim = () => {
    const size = N * N;
    const arr = new Float32Array(size);
    gridRef.current = arr;
    totalRef.current = 0;
    stepRef.current = 0;
    setEntropySeries([{ step: 0, Hnats: 0, Hbits: 0, total: 0, mean: 0 }]);
    particlesRef.current = [];
    draw();
  };

  // Init on N change
  useEffect(() => {
    const size = N * N;
    const arr = new Float32Array(size);
    const mid = Math.floor(N / 2);
    for (let i = mid - 1; i <= mid + 1; i++) {
      for (let j = mid - 1; j <= mid + 1; j++) {
        arr[i * N + j] = 1000;
      }
    }
    gridRef.current = arr;
    totalRef.current = arr.reduce((a, b) => a + b, 0);
    stepRef.current = 0;
    setEntropySeries([{ step: 0, Hnats: 0, Hbits: 0, total: totalRef.current, mean: (totalRef.current || 0) / (N * N) }]);
    particlesRef.current = Array.from({ length: 50 }, () => ({ x: Math.random() * N, y: Math.random() * N }));
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [N]);

  const sample = (g: Float32Array, i: number, j: number): number => {
    if (i >= 0 && i < N && j >= 0 && j < N) return g[i * N + j];
    if (boundary === 'reflect') {
      const ii = Math.min(N - 1, Math.max(0, i));
      const jj = Math.min(N - 1, Math.max(0, j));
      return g[ii * N + jj];
    }
    if (boundary === 'open') return 0;
    const ii = (i + N) % N; // periodic
    const jj = (j + N) % N;
    return g[ii * N + jj];
  };

  const draw = () => {
    const canvas = canvasRef.current;
    const grid = gridRef.current;
    if (!canvas || !grid) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    const cellW = W / N;
    const cellH = H / N;
    ctx.clearRect(0, 0, W, H);

    const max = Math.max(...grid);
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const v = grid[i * N + j] / (max || 1);
        const [r, g, b] = cmap(v);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(j * cellW, i * cellH, cellW + 1, cellH + 1);
      }
    }

    // simple contour grid overlay (cell-edge strokes where threshold crosses)
    if (showContours) {
      const L = Math.max(2, contourLevels | 0);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      for (let l = 1; l < L; l++) {
        const thr = (l / L) * (max || 1);
        for (let i = 0; i < N; i++) {
          for (let j = 0; j < N; j++) {
            const c = grid[i * N + j];
            const up = sample(grid, i - 1, j);
            const dn = sample(grid, i + 1, j);
            const lf = sample(grid, i, j - 1);
            const rt = sample(grid, i, j + 1);
            const cross = (c - thr) * (up - thr) <= 0 || (c - thr) * (dn - thr) <= 0 || (c - thr) * (lf - thr) <= 0 || (c - thr) * (rt - thr) <= 0;
            if (cross) ctx.strokeRect(j * cellW, i * cellH, cellW + 0.5, cellH + 0.5);
          }
        }
      }
    }

    if (showParticles) {
      ctx.fillStyle = 'black';
      particlesRef.current.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x * cellW, p.y * cellH, 2, 0, 2 * Math.PI);
        ctx.fill();
      });
    }
  };

  const step = () => {
    const grid = gridRef.current;
    if (!grid) return;
    const next = new Float32Array(grid.length);
    const t = stepRef.current * dt;
    const uX = windX0 + windAmp * Math.sin(2 * Math.PI * windFreq * t);
    const uY = windY0 + windAmp * Math.cos(2 * Math.PI * windFreq * t);

    // update field
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const c = sample(grid, i, j);
        const up = sample(grid, i - 1, j);
        const dn = sample(grid, i + 1, j);
        const lf = sample(grid, i, j - 1);
        const rt = sample(grid, i, j + 1);
        let val = (1 - 4 * alpha) * c + alpha * (up + dn + lf + rt);
        // upwind advection
        if (uX > 0) val += -uX * (c - lf); else if (uX < 0) val += -uX * (rt - c);
        if (uY > 0) val += -uY * (c - up); else if (uY < 0) val += -uY * (dn - c);
        next[i * N + j] = Math.max(0, val);
      }
    }

    gridRef.current = next;
    stepRef.current += 1;

    // particle update
    if (showParticles) {
      particlesRef.current = particlesRef.current.map((p) => {
        let x = p.x + (uX * dt) / dx + (Math.random() - 0.5) * 0.1;
        let y = p.y + (uY * dt) / dx + (Math.random() - 0.5) * 0.1;
        if (boundary === 'periodic') { x = (x + N) % N; y = (y + N) % N; }
        else { x = Math.min(N - 1, Math.max(0, x)); y = Math.min(N - 1, Math.max(0, y)); }
        return { x, y };
      });
    }

    // metrics
    const total = next.reduce((a, b) => a + b, 0) || 1;
    totalRef.current = total;
    let Hnats = 0;
    for (let k = 0; k < next.length; k++) {
      const p = next[k] / total;
      if (p > 0) Hnats += -p * Math.log(p);
    }
    const Hbits = Hnats / Math.log(2);
    setEntropySeries((s) => [...s.slice(-500), { step: stepRef.current, Hnats, Hbits, total, mean: total / (N * N) }]);
    draw();
  };

  // click to add source
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const j = Math.floor((x / canvas.width) * N);
      const i = Math.floor((y / canvas.height) * N);
      deposit(i, j, srcStrength, srcRadius);
    };
    canvas.addEventListener('click', onClick);
    return () => canvas.removeEventListener('click', onClick);
  }, [N, srcStrength, srcRadius, boundary]);

  const deposit = (ci: number, cj: number, amount: number, radius: number) => {
    const g = gridRef.current; if (!g) return;
    for (let di = -radius; di <= radius; di++) {
      for (let dj = -radius; dj <= radius; dj++) {
        const ii = ci + di; const jj = cj + dj;
        if (boundary === 'periodic') {
          const iii = (ii + N) % N; const jjj = (jj + N) % N; g[iii * N + jjj] += amount / (1 + di * di + dj * dj);
        } else {
          if (ii < 0 || ii >= N || jj < 0 || jj >= N) continue;
          g[ii * N + jj] += amount / (1 + di * di + dj * dj);
        }
      }
    }
    totalRef.current = g.reduce((a, b) => a + b, 0);
    draw();
  };

  // CSV export
  const exportCSV = () => {
    let csv = "step,Hbits,total,mean\n";
    entropySeries.forEach((row) => {
      csv += `${row.step},${row.Hbits},${row.total},${row.mean}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "entropy_data.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // animation loop
  useEffect(() => {
    if (!running) return;
    let id: any;
    const loop = () => {
      for (let i = 0; i < Math.max(1, Math.round(speed / 10)); i++) step();
      id = setTimeout(loop, 1000 / speed);
    };
    loop();
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, speed, alpha, windX0, windY0, windAmp, windFreq, boundary, N, dx, dt, D, palette, showContours, contourLevels]);

  return (
    <Section
      title="(2) İstatistiksel Entropi — Parfümün Yayılması"
      subtitle="Difüzyon + sınırlar (yansıtıcı/açık/periyodik), salınımlı rüzgâr, parçacık izleyici, renk paletleri ve kontur çizgileri. Fiziksel parametreler (D, dx, dt) ile α otomatik hesaplanır."
    >
      <div className="grid md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-3">
          <Num label="Izgara boyutu (N×N)" value={N} setValue={setN} min={20} max={80} step={2} />
          <Num label="D (m²/s)" value={D} setValue={setD} min={1e-4} max={1e-2} step={1e-4} />
          <Num label="dx (m)" value={dx} setValue={setDx} min={0.01} max={0.2} step={0.01} />
          <Num label="dt (s)" value={dt} setValue={setDt} min={0.1} max={5} step={0.1} />
          <div className="rounded-xl border p-3 text-xs bg-white/60">α = {(alpha).toFixed(4)}</div>
          <Num label="Hız (adım/sn)" value={speed} setValue={setSpeed} min={5} max={60} step={1} />
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Sınır</label>
            <select value={boundary} onChange={(e) => setBoundary(e.target.value as any)} className="px-2 py-1 border rounded-md">
              <option value="reflect">Yansıtıcı</option>
              <option value="open">Açık</option>
              <option value="periodic">Periyodik</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Num label="Rüzgâr X0" value={windX0} setValue={setWindX0} min={-0.5} max={0.5} step={0.01} />
            <Num label="Rüzgâr Y0" value={windY0} setValue={setWindY0} min={-0.5} max={0.5} step={0.01} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Num label="Rüzgâr genliği" value={windAmp} setValue={setWindAmp} min={0} max={0.5} step={0.01} />
            <Num label="Rüzgâr frekansı" value={windFreq} setValue={setWindFreq} min={0.001} max={0.1} step={0.001} />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Palet</label>
            <select value={palette} onChange={(e) => setPalette(e.target.value as any)} className="px-2 py-1 border rounded-md">
              <option value="viridis">Viridis</option>
              <option value="inferno">Inferno</option>
              <option value="gray">Gri</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" checked={showContours} onChange={(e) => setShowContours(e.target.checked)} />
            <span className="text-sm">Kontur çizgileri</span>
          </div>
          <Num label="Kontur seviye sayısı" value={contourLevels} setValue={setContourLevels} min={2} max={20} step={1} />
          <div className="grid grid-cols-2 gap-2">
            <Num label="Kaynak gücü" value={srcStrength} setValue={setSrcStrength} min={50} max={5000} step={50} />
            <Num label="Kaynak yarıçapı" value={srcRadius} setValue={setSrcRadius} min={0} max={4} step={1} />
          </div>
          <div className="flex gap-2 mt-1">
            <button onClick={() => step()} className="px-3 py-1.5 rounded-xl border shadow-sm">Tek Adım</button>
            <button onClick={() => setRunning((r) => !r)} className="px-3 py-1.5 rounded-xl border shadow-sm">{running ? "Durdur" : "Çalıştır"}</button>
            <button onClick={resetSim} className="px-3 py-1.5 rounded-xl border shadow-sm">Sıfırla</button>
            <button onClick={exportCSV} className="px-3 py-1.5 rounded-xl border shadow-sm">CSV İndir</button>
          </div>
          <p className="text-xs text-gray-500">Kanvasa tıklayarak yeni kaynak ekleyebilirsin. Açık sınırda kütle dışarı kaçabilir; periyodikte karşı taraftan geri girer.</p>
        </div>
        <div className="flex flex-col gap-4">
          <canvas ref={canvasRef} width={480} height={320} className="w-full h-64 rounded-xl border" />
          <div className="h-64 w-full">
            <ResponsiveContainer>
              <AreaChart data={entropySeries} margin={{ top: 5, right: 15, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="step" />
                <YAxis yAxisId="left" label={{ value: "H (bits)", angle: -90, position: "insideLeft" }} />
                <YAxis yAxisId="right" orientation="right" label={{ value: "Kütle / Ortalama", angle: 90, position: "insideRight" }} />
                <Tooltip formatter={(v) => (typeof v === "number" ? Number(v).toFixed(4) : v)} />
                <Legend />
                <Area yAxisId="left" type="monotone" dataKey="Hbits" name="H (bits)" dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="total" name="Toplam kütle" dot={false} strokeDasharray="5 2" />
                <Line yAxisId="right" type="monotone" dataKey="mean" name="Ortalama konsantrasyon" dot={false} strokeDasharray="2 2" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Section>
  );
}

// -----------------------------
// (3) INFORMATIONAL / COIN ENTROPY
// -----------------------------
function CoinEntropySim() {
  const [p, setP] = useState(0.5);
  const [n, setN] = useState(200);
  const [series, setSeries] = useState<any[]>([]);

  const Hbits = useMemo(() => {
    const clamp = (x: number) => Math.min(0.999, Math.max(0.001, x));
    const pp = clamp(p);
    return -pp * Math.log2(pp) - (1 - pp) * Math.log2(1 - pp);
  }, [p]);

  const simulate = () => {
    const pp = Math.min(0.999, Math.max(0.001, p));
    const out: any[] = [];
    let avg = 0;
    for (let i = 1; i <= n; i++) {
      const x = Math.random() < pp ? 1 : 0;
      const surprise = x === 1 ? -Math.log2(pp) : -Math.log2(1 - pp);
      avg += (surprise - avg) / i;
      out.push({ i, surprise, avg });
    }
    setSeries(out);
  };

  useEffect(() => { simulate(); }, [p, n]);

  return (
    <Section
      title="(3) Bilgi Entropisi — Yazı-Tura"
      subtitle="Yazı-tura için Shannon entropisi H(p). Koşan ortalama, teorik değere yaklaşır."
    >
      <div className="grid md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-3">
          <Num label="p (yazı olasılığı)" value={p} setValue={setP} min={0.01} max={0.99} step={0.01} />
          <Num label="Atış sayısı" value={n} setValue={setN} min={20} max={2000} step={10} />
          <div className="rounded-xl border p-3 text-sm bg-white/60">
            <div className="flex items-baseline gap-2">
              <span className="text-gray-600">Teorik H(p):</span>
              <span className="text-lg font-semibold">{Hbits.toFixed(4)} bit</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">p = 0.5 → maksimum 1 bit. p → 0 veya 1 iken belirsizlik sıfıra iner.</p>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer>
            <LineChart data={series} margin={{ top: 5, right: 15, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="i" />
              <YAxis label={{ value: "bits", angle: -90, position: "insideLeft" }} />
              <Tooltip formatter={(v: any) => (typeof v === "number" ? v.toFixed(4) : v)} />
              <Legend />
              <Line type="monotone" dataKey="surprise" name="Anlık sürpriz" dot={false} />
              <Line type="monotone" dataKey="avg" name="Koşan ortalama" strokeDasharray="5 5" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Section>
  );
}

// -----------------------------
// MAIN APP
// -----------------------------
export default function EntropyPlayground() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-emerald-50 text-gray-900">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-10">
        <header className="mb-6 md:mb-8">
          <motion.h1
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-2xl md:text-4xl font-bold tracking-tight"
          >
            Entropi Oyun Alanı — Kahve ☕, Parfüm 💨, Yazı-Tura 🪙
          </motion.h1>
          <p className="text-gray-600 mt-2 max-w-3xl">
            Üç farklı entropi tanımını canlı olarak keşfet: Newton soğuması ile enerji dağılması,
            difüzyon ile mikro durumların çoğalması ve olasılık belirsizliği ile Shannon entropisi.
          </p>
        </header>

        <div className="grid gap-6 md:gap-8">
          <MechanicalEntropySim />
          <DiffusionEntropySim />
          <CoinEntropySim />
        </div>

        <footer className="mt-10 text-xs text-gray-500">
          <p>
            Not: Modeller eğitim amaçlıdır; sayısal şemalar basitleştirilmiştir. Birimler: Mekanik J/K; difüzyonda H bits; yazı‑tura bits.
          </p>
        </footer>
      </div>
    </div>
  );
}

