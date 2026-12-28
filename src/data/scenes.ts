export 
const IMAGE_BASE = `${import.meta.env.BASE_URL}src/assets/images/`;

export const MEDIA_ASSETS = {
  openingEye: `${IMAGE_BASE}opening_eye_macro_1798448830439.jpg`,
  ayeshaCommunity: `${IMAGE_BASE}ayesha_community_portrait_1798448831232.jpg`,
  ayeshaCloseup: `${IMAGE_BASE}ayesha_closeup_dramatic_1798448832714.jpg`,
  ayeshaClinic: `${IMAGE_BASE}ayesha_clinic_screening_1798448833446.jpg`,
  fundusHealthy: `${IMAGE_BASE}fundus_healthy_retina_1798448833580.jpg`,
  fundusDR: `${IMAGE_BASE}fundus_dr_retina_1798448832718.jpg`,
} as const;

export const STREAMLIT_APP_URL =
  'https://optisight-ai-c2zk3marhnjfwlyqpbrk82.streamlit.app/';

export type AudioPhase = 1 | 2 | 3;

export interface SceneDefinition {
  id: number;
  code: string;
  title: string;
  shortTitle: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  timeRangeLabel: string;
  phase: AudioPhase;
  phaseLabel: string;
  headline: string;
  subheadline?: string;
  voiceover: string;
  voiceStyle: string;
  thumbnail: string;
}

export const SCENES: SceneDefinition[] = [
  {
    id: 1,
    code: '01',
    title: 'The Eye That Sees',
    shortTitle: 'The Opening Eye',
    startSec: 0,
    endSec: 15,
    durationSec: 15,
    timeRangeLabel: '00:00–00:15',
    phase: 1,
    phaseLabel: 'Emotional Connection',
    headline: 'What if we could see the warning before vision is lost?',
    voiceover:
      'Every eye tells a story. But sometimes, the greatest danger is the one we cannot see.',
    voiceStyle:
      'Intimate, quiet, deeply evocative female documentary narrator opening a keynote film. Slow measured pacing with a gentle pause after the first sentence.',
    thumbnail: MEDIA_ASSETS.openingEye,
  },
  {
    id: 2,
    code: '02',
    title: 'Meet Ayesha',
    shortTitle: 'Meet Ayesha',
    startSec: 15,
    endSec: 35,
    durationSec: 20,
    timeRangeLabel: '00:15–00:35',
    phase: 1,
    phaseLabel: 'Emotional Connection',
    headline: 'This is Ayesha.',
    subheadline: 'And her story represents a community.',
    voiceover:
      'Meet Ayesha. Like many people living with diabetes, she may face barriers to accessing timely eye screening. Her story reminds us that healthcare innovation must reach people, not just hospitals.',
    voiceStyle:
      'Warm, empathetic, dignified female documentary voice. Natural storytelling cadence, respectful and grounded.',
    thumbnail: MEDIA_ASSETS.ayeshaCommunity,
  },
  {
    id: 3,
    code: '03',
    title: 'The Invisible Threat',
    shortTitle: 'Diabetic Retinopathy',
    startSec: 35,
    endSec: 55,
    durationSec: 20,
    timeRangeLabel: '00:35–00:55',
    phase: 1,
    phaseLabel: 'Emotional Connection',
    headline: 'Diabetic Retinopathy',
    subheadline: 'A silent threat to vision',
    voiceover:
      'Diabetic retinopathy damages the retina through changes in its tiny blood vessels. Without appropriate examination and timely care, it can threaten sight.',
    voiceStyle:
      'Calm, authoritative scientific narrator. Clear articulation, balanced seriousness without alarmism.',
    thumbnail: MEDIA_ASSETS.fundusDR,
  },
  {
    id: 4,
    code: '04',
    title: 'The Community Challenge',
    shortTitle: 'Access Barriers',
    startSec: 55,
    endSec: 75,
    durationSec: 20,
    timeRangeLabel: '00:55–01:15',
    phase: 1,
    phaseLabel: 'Emotional Connection',
    headline: 'The challenge is not just detection.',
    subheadline: 'It is access.',
    voiceover:
      'Across communities, access to screening can be challenging. Specialist availability, resources, and accessibility can create barriers between people and the eye examinations they need.',
    voiceStyle:
      'Thoughtful, persuasive keynote speaker voice, speaking clearly to international judges with grounded empathy.',
    thumbnail: MEDIA_ASSETS.ayeshaCommunity,
  },
  {
    id: 5,
    code: '05',
    title: 'The Question That Inspired the Idea',
    shortTitle: 'The Question',
    startSec: 75,
    endSec: 90,
    durationSec: 15,
    timeRangeLabel: '01:15–01:30',
    phase: 1,
    phaseLabel: 'Emotional Connection',
    headline: 'What if technology could help bridge this gap?',
    voiceover:
      'What if artificial intelligence could help analyse retinal images and support the identification of people who may need further examination?',
    voiceStyle:
      'Reflective, poised, leaning gently into curiosity and anticipation. Soft pause at the end.',
    thumbnail: MEDIA_ASSETS.ayeshaCloseup,
  },
  {
    id: 6,
    code: '06',
    title: 'The Reveal: OptiSight AI',
    shortTitle: 'OptiSight AI',
    startSec: 90,
    endSec: 110,
    durationSec: 20,
    timeRangeLabel: '01:30–01:50',
    phase: 2,
    phaseLabel: 'Scientific Discovery',
    headline: 'OptiSight AI',
    subheadline: 'Beyond Vision. Towards accessible retinal screening.',
    voiceover:
      'Introducing OptiSight AI, an AI-assisted diabetic retinopathy classification concept designed to explore a more accessible approach to retinal screening.',
    voiceStyle:
      'Confident, crisp, inspiring product-launch narrator. Warm clarity, dignified conviction.',
    thumbnail: MEDIA_ASSETS.openingEye,
  },
  {
    id: 7,
    code: '07',
    title: 'The Hardware Innovation',
    shortTitle: 'Portable Device',
    startSec: 110,
    endSec: 135,
    durationSec: 25,
    timeRangeLabel: '01:50–02:15',
    phase: 2,
    phaseLabel: 'Scientific Discovery',
    headline: 'Portable Retinal Imaging',
    subheadline: 'Designed with accessibility in mind',
    voiceover:
      'Our vision is to explore a portable retinal imaging solution that can bring image acquisition closer to communities, with AI-assisted analysis supporting the screening workflow.',
    voiceStyle:
      'Refined, forward-looking design-keynote narrator. Measured enthusiasm and scientific clarity.',
    thumbnail: MEDIA_ASSETS.ayeshaClinic,
  },
  {
    id: 8,
    code: '08',
    title: 'Inside the AI Engine',
    shortTitle: 'The AI Engine',
    startSec: 135,
    endSec: 160,
    durationSec: 25,
    timeRangeLabel: '02:15–02:40',
    phase: 2,
    phaseLabel: 'Scientific Discovery',
    headline: 'From Retinal Image to AI-Assisted Classification',
    voiceover:
      'OptiSight AI explores deep learning and transfer learning to analyse retinal fundus images, identify relevant visual patterns, and generate a classification output.',
    voiceStyle:
      'Lucid, articulate science communicator. Smooth rhythmic cadence that honors technical precision.',
    thumbnail: MEDIA_ASSETS.fundusHealthy,
  },
  {
    id: 9,
    code: '09',
    title: 'Two Classification Outcomes',
    shortTitle: 'Binary Classification',
    startSec: 160,
    endSec: 180,
    durationSec: 20,
    timeRangeLabel: '02:40–03:00',
    phase: 2,
    phaseLabel: 'Scientific Discovery',
    headline: 'Two Categories. One Clearer Pathway.',
    voiceover:
      'The initial screening workflow focuses on two categories: non-referable and referable diabetic retinopathy. Images classified as referable can be prioritised for further ophthalmic assessment.',
    voiceStyle:
      'Clear, balanced, medically responsible narrator. Crisp distinction between the two categories.',
    thumbnail: MEDIA_ASSETS.fundusDR,
  },
  {
    id: 10,
    code: '10',
    title: 'From Research to Application',
    shortTitle: 'Live Application',
    startSec: 180,
    endSec: 200,
    durationSec: 20,
    timeRangeLabel: '03:00–03:20',
    phase: 2,
    phaseLabel: 'Scientific Discovery',
    headline: 'From Research to Application',
    subheadline: 'Interactive Streamlit classification workflow',
    voiceover:
      'This idea is already moving beyond a concept. We have developed an interactive Streamlit application to demonstrate the retinal image classification workflow.',
    voiceStyle:
      'Assured, optimistic female presenter voice, emphasizing tangible progress while staying honest and grounded.',
    thumbnail: MEDIA_ASSETS.fundusHealthy,
  },
  {
    id: 11,
    code: '11',
    title: 'The Impact We Want to Create',
    shortTitle: 'Future Impact',
    startSec: 200,
    endSec: 220,
    durationSec: 20,
    timeRangeLabel: '03:20–03:40',
    phase: 3,
    phaseLabel: 'Hope & Finale',
    headline: 'Accessibility. Earlier Identification. Community-Focused Screening.',
    voiceover:
      'Our long-term vision is to explore partnerships with healthcare providers and community organisations to make AI-assisted retinal screening more accessible, while ensuring that clinical decisions remain with qualified eye-care professionals.',
    voiceStyle:
      'Warm, hopeful, visionary female speaker. Heartfelt, principled, respectful of clinicians and communities.',
    thumbnail: MEDIA_ASSETS.ayeshaClinic,
  },
  {
    id: 12,
    code: '12',
    title: 'The Hult Prize Finale',
    shortTitle: 'Beyond Vision',
    startSec: 220,
    endSec: 240,
    durationSec: 20,
    timeRangeLabel: '03:40–04:00',
    phase: 3,
    phaseLabel: 'Hope & Finale',
    headline: 'Because everyone deserves the chance to see tomorrow.',
    subheadline: 'OptiSight AI — Beyond Vision.',
    voiceover:
      'We are not simply building a technology to analyse retinal images. We are exploring a way to bring the possibility of earlier identification closer to the people who need it. Because behind every retinal image is a human life, a family, and a future worth protecting. Thank you.',
    voiceStyle:
      'Deeply moving, poised, memorable finale delivered with quiet strength and grace. Unhurried closing pause before Thank you.',
    thumbnail: MEDIA_ASSETS.ayeshaCloseup,
  },
];

export const TOTAL_DURATION_SEC = 240;

export function formatTimeMMSS(seconds: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION_SEC, Math.floor(seconds)));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
