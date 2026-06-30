export interface StressLog {
  id: string;
  timestamp: string; // ISO string
  moodBefore: number; // 1-10
  moodAfter: number | null; // 1-10 (logged after exercises)
  role: string;
  trigger: string;
  completedBreathing: boolean;
  completedGrounding: boolean;
  notes?: string;
}

export interface GroundingGuide {
  mindfulReframing: string;
  affirmation: string;
  somaticRelease: string[];
  microBreakAction: string;
  isMock?: boolean;
}

export interface BreathingPattern {
  name: string;
  inhale: number; // seconds
  hold1: number; // seconds
  exhale: number; // seconds
  hold2: number; // seconds
  description: string;
  benefit: string;
}

