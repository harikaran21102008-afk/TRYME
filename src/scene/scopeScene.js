import {
  Color,
  ExtrudeGeometry,
  Group,
  Mesh,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  Shape,
  WebGLRenderer,
} from 'three';

// Three surfaces share one studio lighting model. The bevel catches the
// softbox reflection, while the scan follows the object as it tilts.
const vertexShader = `
varying vec3 p, n, local;
void main(){
  local = position;
  n = normalize(normalMatrix * normal);
  vec4 view = modelViewMatrix * vec4(position, 1.);
  p = view.xyz;
  gl_Position = projectionMatrix * view;
}`;
const fragmentShader = `
varying vec3 p, n, local;
uniform vec3 lightColor, symbol;
uniform float layer, sweep;
void main(){
  vec3 N = normalize(n);
  float front = smoothstep(.055,.115,local.z);
  float stripe = p.x*.4 - p.y;
  float gloss = (1.-smoothstep(.1,.11,abs(stripe+.87)))*.27
              + (1.-smoothstep(.018,.025,abs(stripe+.7)))*.48
              + (1.-smoothstep(.18,.21,abs(stripe-.32)))*.19;
  float fresnel = pow(1.-max(N.z,0.),3.);
  float scan = exp(-pow(abs(p.y-sweep)*5.,2.));
  float spec = pow(max(0.,dot(N,normalize(vec3(-.48,-.5,.8)))),8.);
  vec3 white=vec3(1.);
  vec3 cobalt=vec3(.14,.29,.9);
  float reflection=.5+.5*sin(p.x*3.+N.x*2.+.3+local.z*25.);
  vec3 metal=mix(vec3(.22,.44,.78),white,min(1.,reflection*.62+spec*.35+.21));
  vec3 col;
  if(layer >= 3.){
    vec3 ink=layer>3.5?symbol:cobalt;
    col=mix(ink*.65,ink*1.19,clamp(.55+p.y*.2+p.x*.17,0.,1.));
    col=mix(col,white,.5*spec+.12*gloss+.19*scan+.14*fresnel);
  }else{
    vec2 corner=abs(local.xy)-1.70;
    float edge=length(max(corner,0.))+min(max(corner.x,corner.y),0.)+1.70;
    float t=clamp(.55+p.y*.28-p.x*.13,0.,1.);
    vec3 glass=mix(vec3(.53,.72,.99),vec3(.985,1.,1.),t);
    if(layer == 1.) glass=mix(glass,lightColor,.47);
    else glass=mix(glass,lightColor,.105);
    if(layer<2.) glass*=.81+.19*smoothstep(1.15,1.96,edge);
    glass=mix(glass,white,gloss+.035+spec);
    glass=mix(glass,white,.84*smoothstep(1.96,1.99,edge));
    glass=mix(glass,cobalt,.32*(1.-smoothstep(.001,.009,abs(edge-1.81))));
    col=mix(metal,glass,front);
    col=mix(col,white,.42*smoothstep(.06,.1,local.z)*fresnel);
    col=mix(col,white,.88*(1.-smoothstep(.003,.012,abs(local.z-.108))));
    float band=1.-smoothstep(.012,.03,abs(local.z-.029));
    col=mix(col,lightColor,band);
    float indicator=step(.98,local.x)*step(local.x,1.53)*step(-1.94,local.y)*step(local.y,-1.89);
    col=mix(col,lightColor,indicator);
    col=mix(col,white,.46*scan*band);
    col=mix(col,white,scan*.53);
  }
  gl_FragColor=vec4(col,1.);
}`;

function plate() {
  const shape = new Shape();
  shape.moveTo(-1.72, -2);
  shape.lineTo(1.72, -2);
  shape.quadraticCurveTo(2, -2, 2, -1.72);
  shape.lineTo(2, 1.72);
  shape.quadraticCurveTo(2, 2, 1.72, 2);
  shape.lineTo(-1.72, 2);
  shape.quadraticCurveTo(-2, 2, -2, 1.72);
  shape.lineTo(-2, -1.72);
  shape.quadraticCurveTo(-2, -2, -1.72, -2);
  return shape;
}

function polygon(points) {
  const s = new Shape();
  s.moveTo(...points[0]);
  for (const pt of points.slice(1)) s.lineTo(...pt);
  s.closePath();
  return s;
}

function dot(x, y) {
  const s = new Shape();
  s.absarc(x, y, 0.14, 0, Math.PI * 2);
  return s;
}

function glyphs() {
  const tick = polygon([
    [-0.65, -0.09],
    [-0.48, 0.11],
    [-0.12, -0.19],
    [0.39, 0.69],
    [0.63, 0.55],
    [-0.06, -0.61],
  ]);
  const q = new Shape();
  q.moveTo(-0.55, 0.33);
  q.bezierCurveTo(-0.54, 1.09, 0.56, 1.05, 0.56, 0.37);
  q.bezierCurveTo(0.56, 0.02, 0.14, 0.01, 0.14, -0.27);
  q.lineTo(-0.14, -0.27);
  q.bezierCurveTo(-0.14, 0.12, 0.27, 0.13, 0.27, 0.38);
  q.bezierCurveTo(0.27, 0.72, -0.28, 0.73, -0.28, 0.33);
  q.closePath();
  return {
    Confirmed: tick,
    Unclear: [q, dot(0, -0.64)],
    Missing: [-0.52, 0, 0.52].map((x) => dot(x, 0)),
  };
}

const tones = {
  Confirmed: [0x12e5ca, 0x008471],
  Unclear: [0xffab36, 0xb55200],
  Missing: [0xb493ff, 0x783cce],
};

export function createScene(root, initial, fallback) {
  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  });
  const canvas = renderer.domElement;
  root.append(canvas);
  const scene = new Scene();
  const camera = new OrthographicCamera(-3.65, 3.65, 2.52, -2.52, 0.1, 40);
  camera.position.z = 12;
  const stack = new Group();
  stack.rotation.order = 'XYZ';
  scene.add(stack);
  const shared = {
    lightColor: { value: new Color() },
    symbol: { value: new Color() },
    sweep: { value: 3 },
  };
  function mesh(shape, layer, depth, bevel) {
    const geometry = new ExtrudeGeometry(shape, {
      depth,
      bevelSegments: 4,
      bevelSize: bevel,
      bevelThickness: bevel,
      curveSegments: 16,
    });
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { ...shared, layer: { value: layer } },
    });
    const obj = new Mesh(geometry, material);
    stack.add(obj);
    return obj;
  }
  const plates = [0, 1, 2].map((i) => mesh(plate(), i, 0.115, 0.052));
  const bracket = polygon([
    [-1.34, -1],
    [-0.73, -1],
    [-0.73, -0.75],
    [-1.09, -0.75],
    [-1.09, 0.75],
    [-0.73, 0.75],
    [-0.73, 1],
    [-1.34, 1],
  ]);
  const left = mesh(bracket, 3, 0.07, 0.016);
  const right = mesh(bracket, 3, 0.07, 0.016);
  right.rotation.z = Math.PI;
  const marks = Object.entries(glyphs()).map(([id, shape]) => [
    id,
    mesh(shape, 4, 0.085, 0.014),
  ]);
  let frame = 0,
    paused = false,
    disposed = false,
    start = 0,
    changed = 0,
    previous = 0;
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    slow = 0;
  function draw(now) {
    frame = 0;
    if (!start) start = changed = now;
    const delta = now - previous;
    if (previous && delta > 44) slow++;
    else slow = 0;
    if (slow > 14 && renderer.getPixelRatio() > 1) resize(1);
    if (slow > 28) return fallback();
    previous = now;
    const age = now - start;
    const u = Math.max(
      0,
      Math.min(1, (now - changed) / (changed === start ? 880 : 450)),
    );
    const t = Math.min(1, age / 760);
    const follow = 1 - Math.exp(-Math.min(delta, 60) / 90);
    x += (targetX - x) * follow;
    y += (targetY - y) * follow;
    stack.rotation.set(-1.077 + y, 0, -Math.PI / 4 + x);
    const spacing = 0.96 - 0.63 * (1 - t) ** 3 + 0.064 * Math.sin(u * Math.PI);
    plates.forEach((obj, i) => {
      obj.position.z = (i - 1) * spacing - 0.075;
    });
    left.position.z = right.position.z = spacing + 0.117;
    for (const [, obj] of marks) {
      obj.position.z = spacing + 0.117 + 0.11 * Math.sin(u * Math.PI);
    }
    shared.sweep.value = 3.25 - 6.5 * u;
    renderer.render(scene, camera);
    root.classList.add('ready');
    if (
      t < 1 ||
      u < 1 ||
      Math.abs(targetX - x) + Math.abs(targetY - y) > 0.0001
    )
      schedule();
    else previous = 0;
  }
  function schedule() {
    if (!frame && !disposed && !paused) frame = requestAnimationFrame(draw);
  }
  function select(phase) {
    const [edge, ink] = tones[phase];
    shared.lightColor.value.setHex(edge).convertLinearToSRGB();
    shared.symbol.value.setHex(ink).convertLinearToSRGB();
    for (const [id, obj] of marks) obj.visible = id === phase;
    changed = performance.now();
    schedule();
  }
  function resize(ratio) {
    renderer.setPixelRatio(
      ratio ?? Math.min(devicePixelRatio, root.clientWidth < 460 ? 1 : 1.5),
    );
    renderer.setSize(root.clientWidth, root.clientHeight, false);
    schedule();
  }
  function tilt(e) {
    if (e.pointerType !== 'mouse') return;
    const rect = root.getBoundingClientRect();
    targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.12;
    targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.085;
    schedule();
  }
  function reset() {
    targetX = targetY = 0;
    schedule();
  }
  const observer = new ResizeObserver(() => resize());
  observer.observe(root);
  canvas.addEventListener('webglcontextlost', fallback);
  root.addEventListener('pointermove', tilt);
  root.addEventListener('pointerleave', reset);
  resize();
  select(initial);
  return {
    select,
    pause(value) {
      paused = value;
      if (paused) {
        cancelAnimationFrame(frame);
        frame = previous = 0;
      } else schedule();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      root.removeEventListener('pointermove', tilt);
      root.removeEventListener('pointerleave', reset);
      canvas.removeEventListener('webglcontextlost', fallback);
      for (const obj of stack.children) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
