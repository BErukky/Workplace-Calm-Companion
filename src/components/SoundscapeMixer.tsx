import React, { useState, useEffect } from "react";
import { synth } from "../utils/synthesizer";
import { Volume2, VolumeX, Play, Pause, Waves, Brain, Music, Sparkles } from "lucide-react";
import { motion } from "motion/react";

export default function SoundscapeMixer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [binauralVol, setBinauralVol] = useState(0.2);
  const [binauralType, setBinauralType] = useState<"theta" | "alpha">("theta");
  const [oceanVol, setOceanVol] = useState(0.3);
  const [droneVol, setDroneVol] = useState(0.25);

  // Initialize synthesizer
  useEffect(() => {
    // Stop all audio on unmount to prevent lingering sounds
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
        synth.startBinaural(140, binauralType === "theta" ? 6 : 10, binauralVol);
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
        // If it was muted and now increased, restart it
        synth.startBinaural(140, binauralType === "theta" ? 6 : 10, val);
      }
    }
  };

  const handleBinauralTypeToggle = (type: "theta" | "alpha") => {
    setBinauralType(type);
    if (isPlaying && binauralVol > 0) {
      synth.startBinaural(140, type === "theta" ? 6 : 10, binauralVol);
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
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 id="soundscape-title" className="text-xl font-bold text-neutral-800 tracking-tight flex items-center gap-2">
              <Music className="w-5 h-5 text-emerald-600" />
              Procedural Soundscape
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
              Synthesized live in your browser for customized neuroscience calming.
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
        <div className="h-16 bg-neutral-50 rounded-2xl flex items-center justify-center gap-1.5 mb-6 overflow-hidden relative border border-neutral-100/50">
          {isPlaying ? (
            <div className="flex items-end gap-1 h-8">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1.5 bg-emerald-500 rounded-full"
                  animate={{
                    height: [
                      "15%",
                      i % 2 === 0 ? "80%" : "60%",
                      "30%",
                      i % 3 === 0 ? "95%" : "40%",
                      "15%"
                    ]
                  }}
                  transition={{
                    duration: 1.5 + (i * 0.1),
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-neutral-400 font-mono">SOUNDS SUSPENDED • TAP PLAY</p>
          )}

          {/* Sound source watermarks */}
          {isPlaying && (
            <div className="absolute top-2 right-3 flex gap-2">
              <span className="text-[9px] bg-emerald-100 text-emerald-800 font-mono px-1.5 py-0.5 rounded uppercase tracking-wider">
                Procedural Web Audio
              </span>
            </div>
          )}
        </div>

        {/* Sliders Container */}
        <div className="space-y-6">
          {/* Slider 1: Binaural Beats */}
          <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Brain className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-neutral-800 block">Binaural Beats</span>
                  <span className="text-[10px] text-neutral-500 block">Brainwave entrainment</span>
                </div>
              </div>
              <div className="flex bg-neutral-200 p-0.5 rounded-lg text-xs font-medium">
                <button
                  id="binaural-theta-toggle"
                  onClick={() => handleBinauralTypeToggle("theta")}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    binauralType === "theta"
                      ? "bg-white text-indigo-700 shadow-xs font-semibold"
                      : "text-neutral-600 hover:text-neutral-800"
                  }`}
                  title="Theta waves (6Hz) promote deep rest & relaxation"
                >
                  Theta (6Hz)
                </button>
                <button
                  id="binaural-alpha-toggle"
                  onClick={() => handleBinauralTypeToggle("alpha")}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    binauralType === "alpha"
                      ? "bg-white text-indigo-700 shadow-xs font-semibold"
                      : "text-neutral-600 hover:text-neutral-800"
                  }`}
                  title="Alpha waves (10Hz) promote cognitive calm focus"
                >
                  Alpha (10Hz)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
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

          {/* Slider 2: Ocean Waves */}
          <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-teal-50 text-teal-600 rounded-lg">
                <Waves className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-semibold text-neutral-800 block">Resonant Ocean Waves</span>
                <span className="text-[10px] text-neutral-500 block">Modulating brown noise swells</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <VolumeX className="w-4 h-4 text-neutral-400" />
              <input
                id="ocean-volume-slider"
                type="range"
                min="0"
                max="0.8"
                step="0.01"
                value={oceanVol}
                onChange={handleOceanVolChange}
                className="w-full accent-teal-600 h-1.5 bg-neutral-200 rounded-lg cursor-pointer"
              />
              <Volume2 className="w-4 h-4 text-neutral-600" />
              <span className="text-xs font-mono text-neutral-500 w-8 text-right">
                {Math.round((oceanVol / 0.8) * 100)}%
              </span>
            </div>
          </div>

          {/* Slider 3: Harmonic Drone */}
          <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-semibold text-neutral-800 block">Warm Ambient Drone</span>
                <span className="text-[10px] text-neutral-500 block">Soothing major fifth frequencies</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <VolumeX className="w-4 h-4 text-neutral-400" />
              <input
                id="drone-volume-slider"
                type="range"
                min="0"
                max="0.6"
                step="0.01"
                value={droneVol}
                onChange={handleDroneVolChange}
                className="w-full accent-amber-600 h-1.5 bg-neutral-200 rounded-lg cursor-pointer"
              />
              <Volume2 className="w-4 h-4 text-neutral-600" />
              <span className="text-xs font-mono text-neutral-500 w-8 text-right">
                {Math.round((droneVol / 0.6) * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-neutral-100 text-[10px] text-neutral-400 flex items-center gap-1">
        <span>💡</span>
        <span>Use headphones for maximum binaural entrainment efficacy.</span>
      </div>
    </div>
  );
}
