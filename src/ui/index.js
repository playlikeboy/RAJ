// Feature area: ui. Owner: the ui agent (docs/PLAN.md section 8).
// The HUD and G.ui live in src/ui.js (called directly by main.js); this file registers the
// area for game-start hooks and the test scene.
//   ?test=ui                  the title screen over the live city
//   ?test=ui&view=hud         the HUD over the game (money, badges, weapon, title card, subtitle)
//   ?test=ui&view=settings | chapters | pause | photo | card
import { register } from '../core/systems.js';
import { resetProgress } from './chapters.js';

register({
  name: 'ui',
  order: 100,
  onStart(isContinue) { if (!isContinue) resetProgress(); },
  async test({ G }) {
    const view = G.params.get('view') || 'title';
    const p = G.player;
    if (view === 'title') { G.started = false; G.paused = true; G.ui.showTitle(true); return; }
    // a believable mid-game state
    G.save = { mission: 4, pamphlets: [], done: false };
    G.money = 12450; G.wanted = 3; G.time = 17 * 60 + 40;
    p.owned = { fist: true, revolver: true }; p.cur = 'revolver';
    p.ammo = { revolver: 36, rifle: 0, tommy: 0, bomb: 2 }; p.clip = { revolver: 5, rifle: 0, tommy: 0 };
    p.hp = 72; p.armour = 40; p.maxArmour = 100;
    G.cam.yaw = Math.PI * 0.8; G.cam.pitch = -0.12;
    if (view === 'hud') {
      G.ui.objective('Get the Munim to the ghat before the police cordon closes.');
      G.ui.timer(94);
      G.ui.banner('THE MUNIM', 'Burrabazar · Kidnap', '#e8a83a', 600);
      document.querySelector('#banner .kick').textContent = 'Chapter I · Mission 7'; document.querySelector('#banner .kick').style.display = '';
      G.ui.toast('Pamphlet found (4 / 30)'); G.ui.toast('₹ 250 — Bhola Da pays his debts');
      document.getElementById('rec').style.display = 'flex'; document.getElementById('recLive').classList.add('on');
      const line = [['Imran', 'Arjun bhai, the Seth\'s men are on the bridge. Take the gali by the chai shop!']];
      const keep = () => {
        G.ui.prompt('E — pick up the ledger'); G.ui.district('Burrabazar');
        if (!G.ui.dialogActive()) G.ui.dialog(line, false);
        requestAnimationFrame(keep);
      };
      keep();
    } else if (view === 'settings') G.ui.openSettings();
    else if (view === 'chapters') G.ui.openChapters();
    else if (view === 'pause') { G.paused = true; G.ui.pause(true); }
    else if (view === 'card') G.ui.card('CHAPTER I — BURRABAZAR', 'Calcutta, September 1940.\nThe war is far away in Europe, but the price of rice has doubled\nand every godown on the river has a new padlock.');
    else if (view === 'photo') { await new Promise((r) => setTimeout(r, 300)); G.ui.photoMode(true); }
  },
});
