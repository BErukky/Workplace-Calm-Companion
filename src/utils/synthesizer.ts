/**
 * CalmingAudioSynthesizer
 * Uses the HTML5 Web Audio API to procedurally generate therapeutic soundscapes:
 * 1. Binaural Beats (Alpha/Theta waves for flow state and calm)
 * 2. Ocean Waves / Pink Noise (using filtered random noise)
 * 3. Warm Ambient Drone (harmonized detuned chords)
 * 4. Breathing Swell (modulated sound that tracks inhale/exhale cycles)
 */

export class CalmingAudioSynthesizer {
  private ctx: AudioContext | null = null;
  private isInitialized = false;

  // Soundscape nodes
  private masterGain: GainNode | null = null;
  private binauralL: OscillatorNode | null = null;
  private binauralR: OscillatorNode | null = null;
  private binauralGain: GainNode | null = null;
  private pannerL: StereoPannerNode | null = null;
  private pannerR: StereoPannerNode | null = null;

  // Noise (Ocean/Rain) nodes
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private noiseLFO: OscillatorNode | null = null;
  private noiseLFOGain: GainNode | null = null;

  // Warm drone nodes
  private droneOscs: OscillatorNode[] = [];
  private droneGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;

  // Breathing synth nodes
  private breathOsc: OscillatorNode | null = null;
  private breathGain: GainNode | null = null;
  private breathFilter: BiquadFilterNode | null = null;

  constructor() {
    // Lazy initialize on first play due to browser user-gesture requirements
  }

  init() {
    if (this.isInitialized) return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();

      // Master Output
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.isInitialized = true;
    } catch (e) {
      console.error("Web Audio API is not supported in this browser:", e);
    }
  }

  // Ensure AudioContext is running (resuming if suspended by browser autoplay policy)
  private async ensureContext(): Promise<AudioContext> {
    this.init();
    if (!this.ctx) throw new Error("AudioContext not supported");
    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * 1. BINAURAL BEATS ENTRAINMENT
   * Generates a base carrier frequency in one ear and a carrier + offset in the other.
   * - Alpha (10 Hz): For calm focus and light relaxation
   * - Theta (6 Hz): For deep anxiety relief and meditation
   */
  startBinaural(frequency: number = 150, beatFreq: number = 6, volume: number = 0.3) {
    this.ensureContext().then((ctx) => {
      this.stopBinaural();

      this.binauralGain = ctx.createGain();
      this.binauralGain.gain.setValueAtTime(volume, ctx.currentTime);
      this.binauralGain.connect(this.masterGain!);

      // Left Channel - Carrier Frequency
      this.binauralL = ctx.createOscillator();
      this.binauralL.type = "sine";
      this.binauralL.frequency.setValueAtTime(frequency, ctx.currentTime);

      this.pannerL = ctx.createStereoPanner();
      this.pannerL.pan.setValueAtTime(-1, ctx.currentTime);

      this.binauralL.connect(this.pannerL);
      this.pannerL.connect(this.binauralGain);

      // Right Channel - Carrier + Beat Frequency
      this.binauralR = ctx.createOscillator();
      this.binauralR.type = "sine";
      this.binauralR.frequency.setValueAtTime(frequency + beatFreq, ctx.currentTime);

      this.pannerR = ctx.createStereoPanner();
      this.pannerR.pan.setValueAtTime(1, ctx.currentTime);

      this.binauralR.connect(this.pannerR);
      this.pannerR.connect(this.binauralGain);

      // Start
      this.binauralL.start();
      this.binauralR.start();
    }).catch(err => console.error(err));
  }

  setBinauralVolume(volume: number) {
    if (this.binauralGain && this.ctx) {
      this.binauralGain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.2);
    }
  }

  stopBinaural() {
    if (this.binauralL) {
      try { this.binauralL.stop(); } catch (e) {}
      this.binauralL = null;
    }
    if (this.binauralR) {
      try { this.binauralR.stop(); } catch (e) {}
      this.binauralR = null;
    }
    this.binauralGain = null;
  }

  /**
   * 2. PROCEDURAL OCEAN WAVES (Pink Noise with LFO-modulated lowpass filter)
   */
  startOcean(volume: number = 0.4) {
    this.ensureContext().then((ctx) => {
      this.stopOcean();

      // Create pink/brown noise buffer
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);

      // Simple pink/brownish noise algorithm
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Lowpass filter to brown noise
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5; // Amplify slightly
      }

      this.noiseSource = ctx.createBufferSource();
      this.noiseSource.buffer = noiseBuffer;
      this.noiseSource.loop = true;

      // Filter for waves
      this.noiseFilter = ctx.createBiquadFilter();
      this.noiseFilter.type = "lowpass";
      this.noiseFilter.Q.setValueAtTime(1, ctx.currentTime);
      this.noiseFilter.frequency.setValueAtTime(300, ctx.currentTime);

      this.noiseGain = ctx.createGain();
      this.noiseGain.gain.setValueAtTime(volume, ctx.currentTime);

      // Connect LFO to modulate filter frequency (creates swelling wave effect)
      this.noiseLFO = ctx.createOscillator();
      this.noiseLFO.type = "sine";
      this.noiseLFO.frequency.setValueAtTime(0.08, ctx.currentTime); // very slow cycle (12 seconds)

      this.noiseLFOGain = ctx.createGain();
      this.noiseLFOGain.gain.setValueAtTime(150, ctx.currentTime); // Modulate filter between 150Hz and 450Hz

      // Connect LFO modulating filter
      this.noiseLFO.connect(this.noiseLFOGain);
      this.noiseLFOGain.connect(this.noiseFilter.frequency);

      // Audio path
      this.noiseSource.connect(this.noiseFilter);
      this.noiseFilter.connect(this.noiseGain);
      this.noiseGain.connect(this.masterGain!);

      // Start
      this.noiseSource.start();
      this.noiseLFO.start();
    }).catch(err => console.error(err));
  }

  setOceanVolume(volume: number) {
    if (this.noiseGain && this.ctx) {
      this.noiseGain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.2);
    }
  }

  stopOcean() {
    if (this.noiseSource) {
      try { this.noiseSource.stop(); } catch (e) {}
      this.noiseSource = null;
    }
    if (this.noiseLFO) {
      try { this.noiseLFO.stop(); } catch (e) {}
      this.noiseLFO = null;
    }
    this.noiseGain = null;
  }

  /**
   * 3. COZY AMBIENT DRONE
   * Generates a rich, warm, meditative detuned chord (e.g., F major 9 or Eb maj 7)
   */
  startDrone(volume: number = 0.3) {
    this.ensureContext().then((ctx) => {
      this.stopDrone();

      this.droneGain = ctx.createGain();
      this.droneGain.gain.setValueAtTime(0, ctx.currentTime); // fade in
      this.droneGain.connect(this.masterGain!);

      this.droneFilter = ctx.createBiquadFilter();
      this.droneFilter.type = "lowpass";
      this.droneFilter.frequency.setValueAtTime(450, ctx.currentTime);
      this.droneFilter.Q.setValueAtTime(2, ctx.currentTime);

      // Base calming notes (Hz)
      // Eb2 (77.78), Bb2 (116.54), Eb3 (155.56), G3 (196.00), D4 (293.66)
      const frequencies = [77.78, 116.54, 155.56, 196.0, 293.66];

      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        // Triangle wave is very soft and wood-wind like
        osc.type = "triangle";
        // Slightly detune for warm chorusing
        const detuneValue = (Math.random() * 2 - 1) * 8; // -8 to +8 cents
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.detune.setValueAtTime(detuneValue, ctx.currentTime);

        const oscGain = ctx.createGain();
        // Lower volume for higher notes to avoid shrillness
        const relativeVol = 1 / (idx + 1);
        oscGain.gain.setValueAtTime(relativeVol * 0.2, ctx.currentTime);

        osc.connect(oscGain);
        oscGain.connect(this.droneFilter!);
        
        osc.start();
        this.droneOscs.push(osc);
      });

      this.droneFilter.connect(this.droneGain);
      
      // Smooth fade-in
      this.droneGain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 3);
    }).catch(err => console.error(err));
  }

  setDroneVolume(volume: number) {
    if (this.droneGain && this.ctx) {
      this.droneGain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.3);
    }
  }

  stopDrone() {
    this.droneOscs.forEach(osc => {
      try { osc.stop(); } catch (e) {}
    });
    this.droneOscs = [];
    this.droneGain = null;
    this.droneFilter = null;
  }

  /**
   * 4. BREATHING GUIDANCE SWELLS
   * Synthesizes audio swells to physically guide breathing in/out, syncing perfectly with visual states.
   */
  startBreathingSynth() {
    this.ensureContext().then((ctx) => {
      if (this.breathOsc) return; // already active

      this.breathFilter = ctx.createBiquadFilter();
      this.breathFilter.type = "lowpass";
      this.breathFilter.frequency.setValueAtTime(200, ctx.currentTime);

      this.breathGain = ctx.createGain();
      this.breathGain.gain.setValueAtTime(0.02, ctx.currentTime); // idle whisper volume

      this.breathOsc = ctx.createOscillator();
      this.breathOsc.type = "sine";
      this.breathOsc.frequency.setValueAtTime(120, ctx.currentTime); // low soothing hum

      // Connect
      this.breathOsc.connect(this.breathFilter);
      this.breathFilter.connect(this.breathGain);
      this.breathGain.connect(this.masterGain!);

      this.breathOsc.start();
    }).catch(err => console.error(err));
  }

  /**
   * Modulates the breathing synthesizer based on current visual cycle
   * @param phase "inhale" | "exhale" | "hold"
   * @param duration seconds for transition
   */
  modulateBreath(phase: "inhale" | "exhale" | "hold", duration: number) {
    if (!this.ctx || !this.breathGain || !this.breathFilter || !this.breathOsc) return;

    const now = this.ctx.currentTime;

    if (phase === "inhale") {
      // Inhale: Sound swells up in volume and rises in pitch, sounding like an expansive inhalation
      this.breathGain.gain.cancelScheduledValues(now);
      this.breathGain.gain.linearRampToValueAtTime(0.35, now + duration);

      this.breathFilter.frequency.cancelScheduledValues(now);
      this.breathFilter.frequency.exponentialRampToValueAtTime(600, now + duration);

      this.breathOsc.frequency.cancelScheduledValues(now);
      this.breathOsc.frequency.linearRampToValueAtTime(170, now + duration);
    } else if (phase === "exhale") {
      // Exhale: Sound gently swooshes down and fades, like a sigh of release
      this.breathGain.gain.cancelScheduledValues(now);
      this.breathGain.gain.linearRampToValueAtTime(0.04, now + duration);

      this.breathFilter.frequency.cancelScheduledValues(now);
      this.breathFilter.frequency.exponentialRampToValueAtTime(150, now + duration);

      this.breathOsc.frequency.cancelScheduledValues(now);
      this.breathOsc.frequency.linearRampToValueAtTime(110, now + duration);
    } else {
      // Hold: A steady, comforting, locked vibrational sound
      this.breathGain.gain.cancelScheduledValues(now);
      this.breathGain.gain.linearRampToValueAtTime(0.12, now + 0.5);

      this.breathFilter.frequency.cancelScheduledValues(now);
      this.breathFilter.frequency.linearRampToValueAtTime(250, now + 0.5);

      this.breathOsc.frequency.cancelScheduledValues(now);
      this.breathOsc.frequency.linearRampToValueAtTime(130, now + 0.5);
    }
  }

  stopBreathingSynth() {
    if (this.breathOsc) {
      try { this.breathOsc.stop(); } catch (e) {}
      this.breathOsc = null;
    }
    this.breathGain = null;
    this.breathFilter = null;
  }

  /**
   * Close and cleanup audio resources
   */
  shutdown() {
    this.stopBinaural();
    this.stopOcean();
    this.stopDrone();
    this.stopBreathingSynth();
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
    this.isInitialized = false;
  }
}

// Export a singleton instance
export const synth = new CalmingAudioSynthesizer();
