import React, { useState, useEffect } from "react";
import { synth } from "../utils/synthesizer";
import { Volume2, VolumeX, Play, Pause, Waves, Brain, Music, Sparkles, Activity, Eye } from "lucide-react";
import { motion } from "motion/react";

interface BrainwavePreset {
  id: string;
  name: string;
  freq: number;
  label: string;
  description: string;
}

interface SolfeggioPreset {
  freq: number;
  name: string;
  purpose: string;
  tag: string;
}

const BRAINWAVES: BrainwavePreset[] = [
  { id: "delta", name: "Delta", freq: 2.5, label: "2.5 Hz", description: "Deep physical healing & recovery" },
  { id: "theta", name: "Theta", freq: 6.0, label: "6.0 Hz", description: "Anxiety relief & emotional reset" },
  { id: "alpha", name: "Alpha", freq: 10.0, label: "10.0 Hz", description: "Flow state & mindful focus" },
  { id: "beta", name: "Beta", freq: 15.0, label: "15.0 Hz", description: "Problem solving & clear thoughts" },
  { id: "gamma", name: "Gamma", freq: 40.0, label: "40.0 Hz", description: "High-level integration & manifestation" },
];

const SOLFEGGIOS: SolfeggioPreset[] = [
  { freq: 396, name: "396 Hz • Fear Release", purpose: "Dissolves stress, guilt, and nervous blocks", tag: "Stress Melt" },
  { freq: 432, name: "432 Hz • Cosmic Accord", purpose: "Deep natural body relaxation & harmony", tag: "Deep Peace" },
  { freq: 528, name: "528 Hz • Miracles & Healing", purpose: "Transformative repair & DNA vibrational charge", tag: "Transformation" },
  { freq: 852, name: "852 Hz • Manifestation", purpose: "Attracts abundance & awakens pure intuition", tag: "Law of Attraction" },
  { freq: 963, name: "963 Hz • Crown Connection", purpose: "Pure cosmic alignment & transcendental thoughts", tag: "Divine Clarity" },
];

export default function SoundscapeMixer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [binauralVol, setBinauralVol] = useState(0.2);
  const [selectedWave, setSelectedWave] = useState<BrainwavePreset>(BRAINWAVES[1]); // theta default
  const [selectedSolfeggio, setSelectedSolfeggio] = useState<SolfeggioPreset>(SOLFEGGIOS[1]); // 432Hz default
  const [oceanVol, setOceanVol] = useState(0.3);
  const [droneVol, setDroneVol] = useState(0.25);

  // Stop all audio on unmount to prevent lingering sounds
  useEffect(() => {
    return () => {
      synth.stopBinaural();
      synth.stopOcean();
      synth.stopDrone();
    };
  }, []);

  const togglePlayback = () => {
    if (isPlaying) {
      synth.stopBinaural();
      synth.stopOcean();
      synth.stopDrone();
      setIsPlaying(false);
    } else {
      synth.init();
      // Start sounds based on current volumes
      if (binauralVol > 0) {
        // We use Solfeggio as the left ear carrier frequency, and Solfeggio + selectedWave.freq in the right ear
        synth.startBinaural(selectedSolfeggio.freq, selectedWave.freq, binauralVol);
      }
      if (oceanVol > 0) {
        synth.startOcean(oceanVol);
      }
      if (droneVol > 0) {
        synth.startDrone(droneVol);
      }
      setIsPlaying(true);
    }
  };

  const handleBinauralVolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setBinauralVol(val);
    if (isPlaying) {
      if (val === 0) {
        synth.stopBinaural();
      } else {
        synth.startBinaural(selectedSolfeggio.freq, selectedWave.freq, val);
      }
    }
  };

  const selectWavePreset = (wave: BrainwavePreset) => {
    setSelectedWave(wave);
    if (isPlaying && binauralVol > 0) {
      synth.startBinaural(selectedSolfeggio.freq, wave.freq, binauralVol);
    }
  };

  const selectSolfeggioPreset = (solf: SolfeggioPreset) => {
    setSelectedSolfeggio(solf);
    if (isPlaying && binauralVol > 0) {
      synth.startBinaural(solf.freq, selectedWave.freq, binauralVol);
    }
  };

  const handleOceanVolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setOceanVol(val);
    if (isPlaying) {
      if (val === 0) {
        synth.stopOcean();
      } else {
        synth.startOcean(val);
      }
    }
  };

  const handleDroneVolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setDroneVol(val);
    if (isPlaying) {
      if (val === 0) {
        synth.stopDrone();
      } else {
        synth.startDrone(val);
      }
    }
  };

  return (
    <div id="soundscape-mixer-card" className="bg-white rounded-3xl p-6 shadow-sm border border-neutral-100 flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 id="soundscape-title" className="text-xl font-bold text-neutral-800 tracking-tight flex items-center gap-2">
              <Music className="w-5 h-5 text-emerald-600" />
              Somatic Soundscape Tuner
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
              Select target wave frequencies & Solfeggio healing resonance.
            </p>
          </div>

          <button
            id="master-play-pause-btn"
            onClick={togglePlayback}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              isPlaying
                ? "bg-red-50 text-red-600 hover:bg-red-100"
                : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-100"
            }`}
            title={isPlaying ? "Mute All" : "Play Soundscape"}
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>
        </div>

        {/* Visualizer animation when playing */}
        <div className="h-16 bg-neutral-900 rounded-2xl flex items-center justify-center gap-1.5 mb-5 overflow-hidden relative border border-neutral-850">
          {isPlaying ? (
            <div className="flex items-end gap-1 h-8">
              {[...Array(16)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1.5 bg-emerald-500 rounded-full"
                  animate={{
                    height: [
                      "15%",
                      i % 2 === 0 ? "85%" : "55%",
                      "25%",
                      i % 3 === 0 ? "95%" : "45%",
                      "15%"
                    ]
                  }}
                  transition={{
                    duration: 1.2 + (i * 0.08),
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-neutral-400 font-mono tracking-widest">TUNER STANDBY • TAP PLAY</p>
          )}

          {isPlaying && (
            <div className="absolute top-2 right-3 flex items-center gap-1 bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
              <Activity className="w-2.5 h-2.5 animate-pulse text-emerald-400" />
              <span>{selectedSolfeggio.freq}Hz + {selectedWave.freq}Hz Binaural</span>
            </div>
          )}
        </div>

        {/* Sliders and Tuners Container */}
        <div className="space-y-5">
          
          {/* Section 1: Brainwave Entrainment Preset Toggles */}
          <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <Brain className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-neutral-800 block">1. Select Target Mindstate</span>
                <span className="text-[10px] text-neutral-500 block">Determines the binaural pulse beat rate</span>
              </div>
            </div>

            {/* Premium Multi-Preset Row */}
            <div className="grid grid-cols-5 gap-1 mb-3">
              {BRAINWAVES.map((wave) => (
                <button
                  key={wave.id}
                  id={`preset-wave-${wave.id}`}
                  onClick={() => selectWavePreset(wave)}
                  className={`py-2 px-1 rounded-xl text-center border transition-all flex flex-col items-center justify-center ${
                    selectedWave.id === wave.id
                      ? "bg-indigo-600 border-indigo-700 text-white shadow-xs"
                      : "bg-white hover:bg-neutral-100 border-neutral-150 text-neutral-700"
                  }`}
                  title={wave.description}
                >
                  <span className="text-xs font-bold block">{wave.name}</span>
                  <span className={`text-[9px] block ${selectedWave.id === wave.id ? "text-indigo-200" : "text-neutral-400"}`}>
                    {wave.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Explanation box for selected wave */}
            <div className="text-[11px] bg-indigo-50/50 text-indigo-950 p-2.5 rounded-xl border border-indigo-100/50 mb-4">
              <strong>{selectedWave.name} Wave:</strong> {selectedWave.description}
            </div>

            {/* Volume controller */}
            <div className="flex items-center gap-3 mt-2">
              <VolumeX className="w-4 h-4 text-neutral-400" />
              <input
                id="binaural-volume-slider"
                type="range"
                min="0"
                max="0.6"
                step="0.01"
                value={binauralVol}
                onChange={handleBinauralVolChange}
                className="w-full accent-indigo-600 h-1.5 bg-neutral-200 rounded-lg cursor-pointer"
              />
              <Volume2 className="w-4 h-4 text-neutral-600" />
              <span className="text-xs font-mono text-neutral-500 w-8 text-right">
                {Math.round((binauralVol / 0.6) * 100)}%
              </span>
            </div>
          </div>

          {/* Section 2: Vibrational Solfeggio Carrier Tuning */}
          <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-neutral-800 block">2. Solfeggio Carrier Resonance</span>
                <span className="text-[10px] text-neutral-500 block">Tunes the carrier wave itself to healing vibrations</span>
              </div>
            </div>

            {/* Scrollable / Stacked list for Solfeggios */}
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {SOLFEGGIOS.map((solf) => (
                <button
                  key={solf.freq}
                  id={`solfeggio-select-${solf.freq}`}
                  onClick={() => selectSolfeggioPreset(solf)}
                  className={`w-full text-left p-2 rounded-xl border transition-all flex items-center justify-between ${
                    selectedSolfeggio.freq === solf.freq
                      ? "bg-emerald-600 border-emerald-700 text-white shadow-xs"
                      : "bg-white hover:bg-neutral-100 border-neutral-150 text-neutral-700"
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="text-xs font-bold leading-tight">{solf.name}</span>
                    <span className={`text-[10px] ${selectedSolfeggio.freq === solf.freq ? "text-emerald-100" : "text-neutral-500"}`}>
                      {solf.purpose}
                    </span>
                  </div>
                  <span className={`text-[9px] px-2 py-0.5 rounded-full uppercase font-mono tracking-wider font-semibold shrink-0 ml-2 ${
                    selectedSolfeggio.freq === solf.freq
                      ? "bg-emerald-700 text-emerald-100"
                      : "bg-neutral-100 text-neutral-600"
                  }`}>
                    {solf.tag}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Section 3: Ocean & Drone Ambient Backgrounds */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Ocean Waves */}
            <div className="bg-neutral-50 p-3 rounded-2xl border border-neutral-100">
              <div className="flex items-center gap-1.5 mb-2">
                <Waves className="w-3.5 h-3.5 text-teal-600" />
                <span className="text-xs font-semibold text-neutral-800 block truncate">Ocean Noise Swells</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="ocean-volume-slider"
                  type="range"
                  min="0"
                  max="0.8"
                  step="0.01"
                  value={oceanVol}
                  onChange={handleOceanVolChange}
                  className="w-full accent-teal-600 h-1 bg-neutral-200 rounded-lg cursor-pointer"
                />
                <span className="text-[10px] font-mono text-neutral-500 shrink-0 w-6 text-right">
                  {Math.round((oceanVol / 0.8) * 100)}%
                </span>
              </div>
            </div>

            {/* Drone Ambient */}
            <div className="bg-neutral-50 p-3 rounded-2xl border border-neutral-100">
              <div className="flex items-center gap-1.5 mb-2">
                <Activity className="w-3.5 h-3.5 text-amber-600" />
                <span className="text-xs font-semibold text-neutral-800 block truncate">Harmonized Drone Chord</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="drone-volume-slider"
                  type="range"
                  min="0"
                  max="0.6"
                  step="0.01"
                  value={droneVol}
                  onChange={handleDroneVolChange}
                  className="w-full accent-amber-600 h-1 bg-neutral-200 rounded-lg cursor-pointer"
                />
                <span className="text-[10px] font-mono text-neutral-500 shrink-0 w-6 text-right">
                  {Math.round((droneVol / 0.6) * 100)}%
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-neutral-100 text-[10px] text-neutral-400 flex items-center gap-1">
        <span>💡</span>
        <span>Headphones activate full spatial separation for active brainwave alignment.</span>
      </div>
    </div>
  );
}

