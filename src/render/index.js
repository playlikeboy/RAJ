// Feature area: render. Owner: the render agent (docs/PLAN.md section 8).
import { register } from '../core/systems.js';

register({
  name: 'render',
  // preload() { preload(() => gltf('assets/render/...')); },
  // init(ctx) {},
  // update(dt) {},
});
