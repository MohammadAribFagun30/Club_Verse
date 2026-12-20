import { EventItem } from '../types';

const TOPIC_POOLS = {
  robotics: [
    '/images/events/robotics.jpg',
    '/images/events/robotics2.jpg',
  ],
  contest: [
    '/images/events/competition.jpg',
    '/images/events/competition2.jpg',
    '/images/events/competition3.jpg',
    '/images/events/hackathon2.jpg',
  ],
  hackathon: [
    '/images/events/hackathon.jpg',
    '/images/events/hackathon3.jpg',
    '/images/events/hackathon2.jpg',
    '/images/events/robotics2.jpg',
  ],
  seminar: [
    '/images/events/seminar.jpg',
    '/images/events/seminar2.jpg',
    '/images/events/seminar3.jpg',
    '/images/events/seminar4.png',
  ],
  workshop: [
    '/images/events/workshop.jpg',
    '/images/events/workshop2.jpg',
    '/images/events/workshop3.jpg',
  ],
  pitch: [
    '/images/events/hackathon4.jpg',
    '/images/events/seminar4.png',
    '/images/events/seminar2.jpg',
  ],
  social: [
    '/images/events/meetup.jpg',
    '/images/events/workshop2.jpg',
  ],
} as const;

// Explicit unique covers for current catalog events so no two visible cards repeat a photo.
const EXACT_COVERS_BY_TITLE: Record<string, string> = {
  // Upcoming & recent active events
  'iiuc robowars & drone racing championship 2026': '/images/events/hackathon2.jpg',
  'campus venture pitch & angel match day': '/images/events/hackathon4.jpg',
  'iiuc fintech & digital banking hackathon 2026': '/images/events/hackathon.jpg',
  'smart campus iot & embedded hackathon': '/images/events/robotics2.jpg',
  'genai & agents innovation hackathon 2026': '/images/events/hackathon3.jpg',
  'future of generative ai & research pathways in academia': '/images/events/seminar.jpg',
  '5g networks & zero-trust cybersecurity seminar': '/images/events/seminar2.jpg',
  'building scalable startups from university campuses': '/images/events/seminar3.jpg',
  'iiuc inter-university competitive programming contest 2026': '/images/events/competition.jpg',
  'autonomous line follower & maze solver challenge': '/images/events/robotics.jpg',
  'full-stack typescript & cloud deployment bootcamp': '/images/events/workshop.jpg',
  'rag pipelines & fine-tuning open-weight llms': '/images/events/workshop3.jpg',
  'programming contest': '/images/events/competition2.jpg',
  'lets code': '/images/events/competition3.jpg',
  'meet up': '/images/events/meetup.jpg',
  'code': '/images/events/workshop2.jpg',
  // Completed / participated events
  'ai agents & multimodal llms symposium 2026': '/images/events/seminar.jpg',
  'deep learning with pytorch: from tensors to transformers': '/images/events/workshop3.jpg',
  'cybersecurity red teaming & cloud infrastructure defense': '/images/events/seminar2.jpg',
  'abcd': '/images/events/hackathon.jpg',
  'autonomous robotics & ros2 hands-on lab': '/images/events/robotics.jpg',
  'mastering distributed systems & microservices': '/images/events/workshop.jpg',
  'national collegiate hackathon 2026 (codestorm iiuc)': '/images/events/hackathon3.jpg',
  'competitive programming bootcamp: dynamic programming masterclass': '/images/events/competition.jpg',
  'modern web & cloud deployment essentials': '/images/events/workshop2.jpg',
  'annual iiuc tech gala & inter-club networking night': '/images/events/meetup.jpg',
  'testing event': '/images/events/competition2.jpg',
  'aura farming': '/images/events/robotics2.jpg',
};

const pickFromPool = (pool: readonly string[], seedText: string, id: number): string => {
  let hash = id * 31;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 33 + seedText.charCodeAt(i)) >>> 0;
  }
  return pool[hash % pool.length];
};

/**
 * Resolves a distinct local editorial campus photograph matching the event's topic or type.
 */
export const getEventCoverImage = (
  event: Pick<EventItem, 'id' | 'title' | 'eventType' | 'club'>
): string => {
  const normalizedTitle = event.title.trim().toLowerCase();
  if (EXACT_COVERS_BY_TITLE[normalizedTitle]) {
    return EXACT_COVERS_BY_TITLE[normalizedTitle];
  }

  const type = (event.eventType || '').toUpperCase();
  const titleAndType = `${normalizedTitle} ${type.toLowerCase()}`;

  if (/\b(robot|robowars|drone|iot|embedded|hardware|arduino|ros2|maze|line\s*follower)\b/.test(titleAndType)) {
    return pickFromPool(TOPIC_POOLS.robotics, normalizedTitle, event.id);
  }

  if (/\b(pitch|venture|angel|startup)\b/.test(titleAndType)) {
    return type === 'SEMINAR'
      ? pickFromPool(TOPIC_POOLS.seminar, normalizedTitle, event.id)
      : pickFromPool(TOPIC_POOLS.pitch, normalizedTitle, event.id);
  }

  if (type === 'SOCIAL' || /\b(meet\s*up|meetup|gala|networking|social)\b/.test(titleAndType)) {
    return pickFromPool(TOPIC_POOLS.social, normalizedTitle, event.id);
  }

  if (type === 'HACKATHON' || /\bhackathon\b/.test(titleAndType)) {
    return pickFromPool(TOPIC_POOLS.hackathon, normalizedTitle, event.id);
  }

  if (type === 'SEMINAR' || /\b(seminar|symposium|conference|talk|research|5g|cybersecurity)\b/.test(titleAndType)) {
    return pickFromPool(TOPIC_POOLS.seminar, normalizedTitle, event.id);
  }

  if (
    type === 'COMPETITION' ||
    type === 'CONTEST' ||
    /\b(programming|contest|icpc|coding|code|algorithm|competition|challenge|championship)\b/.test(titleAndType)
  ) {
    return pickFromPool(TOPIC_POOLS.contest, normalizedTitle, event.id);
  }

  return pickFromPool(TOPIC_POOLS.workshop, normalizedTitle, event.id);
};
