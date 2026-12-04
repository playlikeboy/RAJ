// Builds assets/chars/* from the CC0 Quaternius sources. Not bundled.
// Needs @gltf-transform/{core,extensions,functions}, meshoptimizer and sharp. ESM resolves
// packages next to the script, so copy it into a folder that has them and run:
//   node build-assets.mjs <repoDir> <ubcDir> <ual1Glb> <ual1RmGlb> <ual2Glb> <ual2RmGlb>
import fs from 'fs';
import path from 'path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { unpartition, prune, dedup, resample, meshopt, textureCompress, simplify, weld, mergeDocuments, cloneDocument } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const [REPO, UBC, UAL1, UAL1RM, UAL2, UAL2RM] = process.argv.slice(2);
const OUT = path.join(REPO, 'assets/chars');
fs.mkdirSync(OUT, { recursive: true });
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

const KEEP_ATTR = new Set(['POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0']);
function stripAttributes(doc) {
  for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) {
    for (const s of prim.listSemantics()) if (!KEEP_ATTR.has(s)) prim.setAttribute(s, null);
  }
}
async function finish(doc, file, { tex = 1024 } = {}) {
  await doc.transform(
    unpartition(), prune(), dedup(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [tex, tex], quality: 82 }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  );
  await io.write(path.join(OUT, file), doc);
  console.log(file, (fs.statSync(path.join(OUT, file)).size / 1024).toFixed(0), 'KB');
}

// ---- Base bodies --------------------------------------------------------------------------
const BASE = path.join(UBC, 'Base Characters/Godot - UE');
for (const [name, src, light] of [['male', 'Superhero_Male_FullBody.gltf', 'T_Superhero_Male_Ligh.png'], ['female', 'Superhero_Female_FullBody.gltf', 'T_Superhero_Female_Light_BaseColor.png']]) {
  const doc = await io.read(path.join(BASE, src));
  stripAttributes(doc);
  for (const m of doc.getRoot().listMaterials()) {
    m.setMetallicRoughnessTexture(null); m.setMetallicFactor(0); m.setRoughnessFactor(0.7);
    const bc = m.getBaseColorTexture();
    if (/Superhero/.test(m.getName()) && bc) { // use the light skin texture as the tintable base
      bc.setImage(fs.readFileSync(path.join(UBC, 'Base Characters/Textures', light))).setMimeType('image/png');
    }
  }
  for (const n of doc.getRoot().listNodes()) if (n.getMesh()) n.getMesh().setName(/Superhero|Retopology/.test(n.getMesh().getName()) || /SuperHero|Superhero/.test(n.getName()) ? 'Body' : n.getName());
  // LOD1: simplified body only, no textures (the runtime shares LOD0's material)
  const lod = cloneDocument(doc);
  for (const n of lod.getRoot().listNodes()) if (n.getMesh() && n.getMesh().getName() !== 'Body') { n.getMesh().dispose(); }
  for (const t of lod.getRoot().listTextures()) t.dispose();
  await lod.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 0.22, error: 0.01 }));
  await finish(lod, `base_${name}_lod1.glb`);
  await finish(doc, `base_${name}.glb`);
}

// ---- Hair, beard and eyebrows (static meshes in character space) ---------------------------
{
  const dir = path.join(UBC, 'Hairstyles/Origin at 0/glTF (Godot)');
  const files = ['Hair_SimpleParted', 'Hair_Buzzed', 'Hair_Long', 'Hair_Buns', 'Hair_Beard', 'Hair_BuzzedFemale', 'Eyebrows_Regular', 'Eyebrows_Female'];
  const doc = await io.read(path.join(dir, files[0] + '.gltf'));
  for (const f of files.slice(1)) mergeDocuments(doc, await io.read(path.join(dir, f + '.gltf')));
  const scene = doc.getRoot().listScenes()[0];
  for (const s of doc.getRoot().listScenes()) if (s !== scene) { for (const c of s.listChildren()) scene.addChild(c); s.dispose(); }
  doc.getRoot().setDefaultScene(scene);
  stripAttributes(doc);
  for (const m of doc.getRoot().listMaterials()) { m.setMetallicFactor(0); m.setRoughnessFactor(0.8); }
  for (const n of doc.getRoot().listNodes()) if (n.getMesh()) n.getMesh().setName(n.getName());
  await finish(doc, 'hair.glb', { tex: 512 });
}

// ---- Animations ---------------------------------------------------------------------------
// final name -> [source file key, source clip]
const CLIPS = {
  idle: [1, 'Idle_Loop'], idle_talk: [1, 'Idle_Talking_Loop'], idle_torch: [1, 'Idle_Torch_Loop'],
  idle_fold: [2, 'Idle_FoldArms_Loop'], idle_phone: [2, 'Idle_TalkingPhone_Loop'], idle_rail: [2, 'Idle_Rail_Loop'],
  yes: [2, 'Yes'], no: [2, 'Idle_No_Loop'],
  walk: [1, 'Walk_Loop'], walk_formal: [1, 'Walk_Formal_Loop'], jog: [1, 'Jog_Fwd_Loop'], sprint: [1, 'Sprint_Loop'],
  walk_carry: [2, 'Walk_Carry_Loop'], crouch_walk: [1, 'Crouch_Fwd_Loop'], crouch_idle: [1, 'Crouch_Idle_Loop'],
  jump_start: [1, 'Jump_Start'], jump_loop: [1, 'Jump_Loop'], jump_land: [1, 'Jump_Land'], roll: [1, 'Roll'],
  punch_jab: [1, 'Punch_Jab'], punch_cross: [1, 'Punch_Cross'], punch_hook: [2, 'Melee_Hook'],
  swing_a: [2, 'Sword_Regular_A'], swing_b: [2, 'Sword_Regular_B'], swing_c: [2, 'Sword_Regular_C'], sword_idle: [1, 'Sword_Idle'],
  pistol_idle: [1, 'Pistol_Idle_Loop'], pistol_aim: [1, 'Pistol_Aim_Neutral'], pistol_aim_up: [1, 'Pistol_Aim_Up'], pistol_aim_down: [1, 'Pistol_Aim_Down'],
  pistol_shoot: [1, 'Pistol_Shoot'], pistol_reload: [1, 'Pistol_Reload'],
  throw: [2, 'OverhandThrow'], hit_chest: [1, 'Hit_Chest'], hit_head: [1, 'Hit_Head'], hit_knock: [2, 'Hit_Knockback'],
  death: [1, 'Death01'], lay_to_idle: [2, 'LayToIdle'],
  sit_enter: [1, 'Sitting_Enter'], sit_idle: [1, 'Sitting_Idle_Loop'], sit_talk: [1, 'Sitting_Talking_Loop'], sit_exit: [1, 'Sitting_Exit'],
  kneel: [1, 'Fixing_Kneeling'], drink: [2, 'Consume'], pickup: [1, 'PickUp_Table'], interact: [1, 'Interact'], push: [1, 'Push_Loop'],
  drive: [1, 'Driving_Loop'], dance: [1, 'Dance_Loop'], swim: [1, 'Swim_Fwd_Loop'], swim_idle: [1, 'Swim_Idle_Loop'],
  farm: [2, 'Farm_Harvest'], chop: [2, 'TreeChopping_Loop'], climb: [2, 'ClimbUp_1m'], cast: [1, 'Spell_Simple_Shoot'],
};
const SPEED_CLIPS = ['walk', 'walk_formal', 'jog', 'sprint', 'walk_carry', 'crouch_walk'];
{
  const a = await io.read(UAL1), b = await io.read(UAL2);
  // root-motion speeds from the _RM variants
  const speeds = {};
  for (const [key, file] of [[1, UAL1RM], [2, UAL2RM]]) {
    const d = await io.read(file);
    for (const an of d.getRoot().listAnimations()) {
      const name = Object.keys(CLIPS).find((k) => CLIPS[k][0] === key && CLIPS[k][1] === an.getName());
      if (!name || !SPEED_CLIPS.includes(name)) continue;
      for (const ch of an.listChannels()) {
        if (ch.getTargetPath() !== 'translation' || !['root', 'pelvis'].includes(ch.getTargetNode().getName())) continue;
        const s = ch.getSampler(), t = s.getInput().getArray(), v = s.getOutput().getArray(), n = t.length;
        const dur = t[n - 1] - t[0]; if (dur <= 0) continue;
        const dx = v[(n - 1) * 3] - v[0], dy = v[(n - 1) * 3 + 1] - v[1], dz = v[(n - 1) * 3 + 2] - v[2];
        const sp = Math.hypot(dx, dy, dz) / dur;
        if (sp > (speeds[name] || 0)) speeds[name] = +sp.toFixed(3);
      }
    }
  }
  const nodeByName = new Map(a.getRoot().listNodes().map((n) => [n.getName(), n]));
  mergeDocuments(a, b);
  const keep = new Map(Object.entries(CLIPS).map(([k, [f, c]]) => [f + ':' + c, k]));
  const ual2Anims = new Set();
  const allAnims = a.getRoot().listAnimations();
  // animations from b come after a's in the merged list
  const nA = allAnims.length - b.getRoot().listAnimations().length;
  allAnims.forEach((an, i) => { if (i >= nA) ual2Anims.add(an); });
  for (const an of allAnims) {
    const key = (ual2Anims.has(an) ? 2 : 1) + ':' + an.getName();
    const nm = keep.get(key);
    if (!nm) { an.dispose(); continue; }
    an.setName(nm);
    for (const ch of an.listChannels()) {
      const node = ch.getTargetNode(), p = ch.getTargetPath(), bn = node.getName();
      if (p === 'scale' || (p === 'translation' && bn !== 'pelvis')) { ch.getSampler().dispose(); ch.dispose(); continue; }
      if (ual2Anims.has(an)) ch.setTargetNode(nodeByName.get(bn));
    }
  }
  // drop meshes and the second scene
  for (const m of a.getRoot().listMeshes()) m.dispose();
  for (const s of a.getRoot().listScenes().slice(1)) s.dispose();
  for (const sk of a.getRoot().listSkins()) sk.dispose();
  await a.transform(unpartition(), resample({ tolerance: 0.0005 }), prune({ keepLeaves: true }), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(path.join(OUT, 'anims.glb'), a);
  console.log('anims.glb', (fs.statSync(path.join(OUT, 'anims.glb')).size / 1024).toFixed(0), 'KB', a.getRoot().listAnimations().length, 'clips');
  fs.writeFileSync(path.join(OUT, 'anims.json'), JSON.stringify({ speeds }, null, 1));
  console.log('speeds', speeds);
}
