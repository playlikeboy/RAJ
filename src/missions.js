// The campaign. Owner: story-a. The engine lives in src/missions/engine.js, the story
// in src/missions/ch0-3.js (story-a) and src/missions/ch4-7.js (story-b).
import { G } from './state.js';
import { A, M, setMissions, addPlaces, onChapterEnd, updateMissions, startMission, resetMissions, cheat, place } from './missions/engine.js';
import { CH0_3, STORY_PLACES, GOSSIP_0_3 } from './missions/ch0-3.js';
import { CH4_7, STORY_PLACES_4_7, GOSSIP_4_7 } from './missions/ch4-7.js';

addPlaces(STORY_PLACES); addPlaces(STORY_PLACES_4_7);

/** Every mission in story order. G.save.mission is an index into this list. */
export const MISSIONS = [...CH0_3, ...CH4_7];
setMissions(MISSIONS);

/** Chapter metadata for the chapter select. first: index into MISSIONS of the chapter's
 *  first mission (-1 if none yet); missions: indices into MISSIONS. */
export const CHAPTERS = [
  { id: 0, name: 'Prologue', title: 'Homecoming' },
  { id: 1, name: 'Chapter 1', title: 'Burrabazar' },
  { id: 2, name: 'Chapter 2', title: 'The River' },
  { id: 3, name: 'Chapter 3', title: 'College Street' },
  { id: 4, name: 'Chapter 4', title: 'Chowringhee' },
  { id: 5, name: 'Chapter 5', title: 'Tiretta and the Docks' },
  { id: 6, name: 'Chapter 6', title: 'The Village and the Sundarbans' },
  { id: 7, name: 'Chapter 7', title: 'Durga Puja' },
].map((c) => {
  const missions = MISSIONS.map((m, i) => (m.chapter === c.id ? i : -1)).filter((i) => i >= 0);
  return { ...c, missions, first: missions.length ? missions[0] : -1 };
});

/** Chai-shop gossip lines by chapter: GOSSIP[chapter] = [string, ...]. */
export const GOSSIP = { ...GOSSIP_0_3, ...GOSSIP_4_7 };
/** The player's current chapter (gossip, chapter select, title screen). */
export const currentChapter = () => { const m = MISSIONS[Math.min(G.save.mission, MISSIONS.length - 1)]; return m ? m.chapter : 0; };
/** Start a chapter from its first mission (chapter select). */
export const startChapter = (id) => { const c = CHAPTERS[id]; if (c && c.first >= 0) return startMission(c.first); return null; };

onChapterEnd((ended, next) => {
  const a = CHAPTERS[ended], b = CHAPTERS[next];
  if (a && b) setTimeout(() => G.ui.banner(`END OF ${a.name.toUpperCase()}`, `Next: ${b.name} — ${b.title}`, '#ffcf3f', 6), 5200);
});

export { updateMissions, startMission, resetMissions, place };
/** Test and debugging handle: engine state, the API and the playthrough cheat. */
export const _M = { M, A, cheat, MISSIONS, CHAPTERS, GOSSIP };
