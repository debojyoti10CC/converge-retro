// The print look. Three steps, run by Press.jsx on every frame:
//   1. shadow   depth of the props, seen from the lamp
//   2. plates   flat ink colour + a second image holding surface direction and part id
//   3. press    key lines are found between parts, inks are laid slightly out of register
import * as THREE from 'three'
import { rgb } from './inks'

export const LAMP = new THREE.Vector3(-0.52, 0.78, 0.95).normalize()

// shared by every material, so changing one value changes the whole wall
export const shared = {
  uLamp: { value: LAMP },
  uShadow: { value: null },
  uShadowM: { value: new THREE.Matrix4() },
  uTexel: { value: 1 / 1536 },
  uPitch: { value: 5 }, // size of a halftone dot, in pixels
  uTime: { value: 0 },
}

const common = /* glsl */ `
  uniform vec3 uLamp; uniform sampler2D uShadow; uniform float uTexel, uPitch, uTime;
  float dots(float a){
    vec2 q = mat2(.7071,-.7071,.7071,.7071) * gl_FragCoord.xy * (3.14159/uPitch);
    float d = cos(q.x)*cos(q.y)*.5+.5;
    float w = 1.6/uPitch;
    return smoothstep(d-w, d+w, a*(1.+2.*w)-w);
  }
  float shade(vec4 sc, float bias){
    vec3 c = sc.xyz/sc.w;
    if(c.x<0.||c.y<0.||c.x>1.||c.y>1.) return 0.;
    float s=0.;
    for(int i=0;i<4;i++){
      vec2 o = vec2(float(i&1), float(i>>1))-.5;
      s += step(texture(uShadow, c.xy+o*uTexel*1.4).r + bias, c.z);
    }
    return s*.25;
  }
`

const propVertex = /* glsl */ `
  in vec3 color; in float part;
  uniform mat4 uShadowM;
  out vec3 vN, vV, vC; out float vP; out vec4 vS; out vec2 vUv;
  void main(){
    vec4 w = modelMatrix*vec4(position,1.);
    vN = normalize(mat3(modelMatrix)*normal);
    vV = normalize(normalMatrix*normal);
    vC = color; vP = part; vUv = uv;
    vS = uShadowM*vec4(w.xyz+vN*.05,1.);
    gl_Position = projectionMatrix*viewMatrix*w;
  }
`

const propFragment = /* glsl */ `
  precision highp float;
  layout(location=0) out vec4 oInk; layout(location=1) out vec4 oKey;
  in vec3 vN, vV, vC; in float vP; in vec4 vS; in vec2 vUv;
  ${common}
  #ifdef PICTURE
    uniform sampler2D uMap; uniform float uCrop;
  #endif
  void main(){
    vec3 n = normalize(vN), v = normalize(vV);
    vec3 c = vC;
    #ifdef PICTURE
      if(vUv.y < 1.-uCrop) discard;
      c = texture(uMap, vUv).rgb;
    #endif
    float l = dot(n,uLamp)*.5+.5;
    float dark = smoothstep(.54,.33,l);
    #ifdef PICTURE
      dark = 0.;
    #endif
    dark = max(dark, shade(vS,.0022)*.94);
    vec3 low = c*vec3(.60,.45,.56);
    vec3 col = mix(c, low, dots(dark));
    #ifndef PICTURE
      col = mix(col, vec3(.99,.94,.82), .16*smoothstep(.88,1.,l)*(1.-dark));
    #endif
    oInk = vec4(col,1.);
    oKey = vec4(v.xy*.5+.5, vP, 1.);
  }
`

export const propMaterial = new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3,
  vertexShader: propVertex,
  fragmentShader: propFragment,
  uniforms: shared,
  side: THREE.DoubleSide,
})

export function pictureMaterial(map) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    defines: { PICTURE: 1 },
    vertexShader: propVertex,
    fragmentShader: propFragment,
    uniforms: { ...shared, uMap: { value: map }, uCrop: { value: 1 } },
    side: THREE.DoubleSide,
  })
}

// ---- poster paper behind each prop -------------------------------------------------
export const PATTERN = { plain: 0, rays: 1, sun: 2, rings: 3, check: 4, stripes: 5, disco: 6 }

export function posterMaterial({ a, b, c = b, pattern = 'plain', centre = [0, 0], amount = 12, spin = 0 }) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {
      ...shared,
      uA: { value: new THREE.Vector3(...rgb(a)) },
      uB: { value: new THREE.Vector3(...rgb(b)) },
      uC: { value: new THREE.Vector3(...rgb(c)) },
      uKind: { value: PATTERN[pattern] },
      uCentre: { value: new THREE.Vector2(...centre) },
      uAmount: { value: amount },
      uSpin: { value: spin },
      uSize: { value: new THREE.Vector2(20, 12) },
      uGo: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform mat4 uShadowM; uniform vec2 uSize;
      out vec2 vQ; out vec4 vS;
      void main(){
        vec4 w = modelMatrix*vec4(position,1.);
        vQ = position.xy*uSize; vS = uShadowM*w;
        gl_Position = projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      layout(location=0) out vec4 oInk; layout(location=1) out vec4 oKey;
      in vec2 vQ; in vec4 vS;
      ${common}
      uniform vec3 uA,uB,uC; uniform int uKind; uniform vec2 uCentre,uSize; uniform float uAmount,uSpin,uGo;
      float edge(float d){ float w=fwidth(d)*.75; return smoothstep(-w,w,d); }
      void main(){
        vec2 q = vQ-uCentre; vec3 c = uA; float r=length(q);
        if(uKind==1){
          float a = atan(q.y,q.x)+uTime*uSpin;
          float s = sin(a*uAmount); float w = fwidth(a*uAmount); w = min(w,1.);
          c = mix(uA,uB, smoothstep(-w,w,s));
          c = mix(uC,c, edge(r-1.4));
        } else if(uKind==2){
          float R = uAmount; float y = q.y/R;
          float bands = y<.1 ? edge(fract((.1-y)*6.)-mix(.0,.75,clamp((.1-y)*.95,0.,1.))) : 1.;
          c = mix(uA,uB,(1.-edge(r-R))*bands);
        } else if(uKind==3){
          float f = r/uAmount - uGo;
          float s = abs(fract(f)-.5)-.25; float w=fwidth(f);
          c = mix(uA,uB, smoothstep(-w,w,s));
        } else if(uKind==4){
          vec2 g = q/uAmount; vec2 w=fwidth(g);
          vec2 t = smoothstep(-w,w,abs(fract(g)-.5)-.25);
          c = mix(uA,uB, t.x*(1.-t.y)+t.y*(1.-t.x));
        } else if(uKind==5){
          // a band of record-sleeve stripes that bends round a corner
          vec2 k = q; float d = k.x>0. && k.y>0. ? length(k) : max(k.x,k.y);
          d /= uAmount;
          if(d>0. && d<4.){
            float i = floor(d);
            vec3 band = i<1.? uC : i<2.? uB : i<3.? vec3(.97,.71,.12) : vec3(.93,.23,.14);
            c = band;
          }
        }
        else if(uKind==6){
          // seventies wallpaper: nested rounded squares, every other one shifted
          vec2 g = q/uAmount; g.y += .5*mod(floor(g.x),2.); g = fract(g)-.5;
          vec2 k = abs(g)-vec2(.2); float d = (length(max(k,0.))+min(max(k.x,k.y),0.)-.2)*uAmount;
          c = mix(uB, uA, edge(d+.16));
          c = mix(uC, c, edge(d+.62));
          c = mix(uB, c, edge(d+1.12));
          c = mix(uA, c, edge(d+1.5));
        }
        float s = shade(vS,.0012);
        c = mix(c, c*vec3(.66,.50,.60), dots(s*.96));
        oInk = vec4(c,1.); oKey = vec4(.5,.5,0.,0.);
      }`,
  })
}

// a prop only drops its shadow on its own poster, never on the one next door
export const depthMaterial = new THREE.ShaderMaterial({
  uniforms: { uCell: { value: new THREE.Vector2(1, 1) }, uLamp: shared.uLamp },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `
    uniform vec2 uCell; uniform vec3 uLamp; varying vec3 vW;
    float home(vec2 p){
      vec2 c = clamp(floor(vec2(p.x,-p.y)/uCell + 2.), 0., 3.);
      if(c.x==3. && c.y==3.) c.y = 2.;   // the crew poster is two cells tall
      if(c.x==2. && c.y==3.) c.x = 1.;   // the flashback poster is two cells wide
      return c.x + c.y*4.;
    }
    void main(){
      if(vW.z < 8. && home(vW.xy) != home(vW.xy - uLamp.xy/uLamp.z*vW.z)) discard;
      gl_FragColor = vec4(1.);
    }`,
  side: THREE.DoubleSide,
})

// ---- the press --------------------------------------------------------------------
export const pressMaterial = new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3,
  depthTest: false,
  depthWrite: false,
  uniforms: {
    tInk: { value: null },
    tKey: { value: null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uLine: { value: 1.2 }, // key line weight in pixels
    uSlip: { value: new THREE.Vector2(0, 0) }, // how far the plates are out of register
    uInk: { value: new THREE.Vector3(...rgb('ink')) },
    uTexture: { value: 0.035 }, // paper fibre, 0 = perfectly clean
    // the television picture
    uTube: { value: 0 }, // 1 = watching it from the sofa, 0 = inside it
    uGlitch: { value: 0 }, uOn: { value: 1 }, uClock: { value: 0 },
    uEverywhere: { value: 0 }, // 1 = interference covers the whole window
    uHole: { value: new THREE.Vector4(1, 1, 0.1, 7) }, uMid: { value: new THREE.Vector2() },
    // the photograph: the set (cut out), the room behind it, light spilling from the screen, the glass
    tSet: { value: null }, tRoom: { value: null }, tGlow: { value: null }, tMask: { value: null },
    uPhoto: { value: new THREE.Vector4(1, 1, 0.5, 0.5) }, uFar: { value: 60 }, uFar2: { value: 1.45 }, uSpill: { value: new THREE.Vector3() },
    uEye: { value: new THREE.Vector3() }, uInv: { value: new THREE.Matrix4() },
  },
  vertexShader: `out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: /* glsl */ `
    precision highp float;
    out vec4 o; in vec2 vUv;
    uniform sampler2D tInk,tKey; uniform vec2 uRes,uSlip; uniform float uLine,uTexture; uniform vec3 uInk;
    float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float cloud(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float gap(vec4 a, vec4 b){
      float p = smoothstep(.02,.07,abs(a.b-b.b));
      float d = smoothstep(.42,.75,length(a.rg-b.rg)*2.);
      return max(p,d)*max(a.a,b.a);
    }
    uniform float uTube,uGlitch,uOn,uClock,uEverywhere; uniform vec4 uHole; uniform vec2 uMid; uniform vec3 uEye; uniform mat4 uInv;
    uniform sampler2D tSet,tRoom,tGlow,tMask; uniform vec4 uPhoto; uniform float uFar,uFar2; uniform vec3 uSpill;
    // where this pixel's line of sight meets the glass, and how far that is from its edge
    float glass(vec2 uv, out vec2 q){
      vec4 f = uInv*vec4(uv*2.-1.,1.,1.); vec3 d = f.xyz/f.w-uEye;
      q = uEye.xy+d.xy*((uHole.w-uEye.z)/d.z)-uMid;
      vec2 k = abs(q)-uHole.xy+uHole.z;
      return length(max(k,0.))+min(max(k.x,k.y),0.)-uHole.z;
    }
    void main(){
      vec2 px = 1./uRes, s = uSlip*px, uv = vUv, n = vec2(0.);
      vec2 seat = vec2(0.), seat2 = vec2(0.); float inside = 0., lost = 0., tick = floor(uClock*14.);
      if(uTube>0. || uEverywhere>0.){
        vec2 q; float d = uEverywhere>0. ? -1. : glass(vUv,q);
        seat = q;
        if(uTube>0.){ // the wall is further away than the set, so it moves less
          vec4 f = uInv*vec4(vUv*2.-1.,1.,1.); vec3 r = f.xyz/f.w-uEye;
          float far = uHole.w-uFar*(uFar2-1.);
          seat2 = (uEye.xy+r.xy*((far-uEye.z)/r.z)-uMid)/uFar2;
        }
        if(uEverywhere>0.) q = (vUv*2.-1.)*uHole.xy;
        n = q/uHole.xy; inside = step(d,0.);
        if(inside>0.){
          vec2 bend = n*dot(n,n)*.022*uTube; // the glass bulges
          float g = uGlitch;
          float band = floor((n.y*.5+.5)*(7.+floor(h(vec2(tick,3.))*22.)));
          float hit = step(1.-g*.55, h(vec2(band,tick)));
          float tear = hit*(h(vec2(band,tick+9.))-.5)*.34*g + sin(n.y*14.+uClock*31.)*.010*g*g;
          float roll = g>.75 ? (fract(uClock*1.7)-.5)*.5*(g-.75)*4. : 0.;
          vec2 move = bend + vec2(tear, roll);
          // turn a shift on the glass into a shift in the window
          vec2 q2; float d2 = glass(vUv+vec2(.01,0.),q2);
          float perX = uEverywhere>0. ? .5 : .01/max(1e-5,(q2.x-q.x)/uHole.x);
          float perY = perX*uHole.y/uHole.x*uRes.x/uRes.y;
          vec2 to = vUv+move*vec2(perX,perY);
          vec2 q3; float d3 = uEverywhere>0. ? -1. : glass(to,q3);
          lost = step(-.06,d3); // pushed past the edge of the tube
          uv = lost>0. ? vUv : to;
          s += vec2(5.+40.*hit,0.)*g*px;
        }
      }
      vec3 c;
      c.r = texture(tInk, uv+s).r;
      c.g = texture(tInk, uv-s*.5+vec2(-s.y,s.x)*.45).g;
      c.b = texture(tInk, uv-s*.5-vec2(-s.y,s.x)*.45).b;
      vec2 w = px*uLine;
      vec4 k0=texture(tKey,uv);
      float e = 0.;
      e = max(e, gap(texture(tKey,uv+vec2(w.x,0.)), texture(tKey,uv-vec2(w.x,0.))));
      e = max(e, gap(texture(tKey,uv+vec2(0.,w.y)), texture(tKey,uv-vec2(0.,w.y))));
      e = max(e, gap(texture(tKey,uv+w*.7), texture(tKey,uv-w*.7)));
      e = max(e, gap(texture(tKey,uv+vec2(w.x,-w.y)*.7), texture(tKey,uv-vec2(w.x,-w.y)*.7)));
      c = mix(c,uInk,e);
      if(inside>0.){
        float g = uGlitch;
        vec2 cell = floor(vUv*uRes/3.);
        float snow = h(cell+fract(uClock*vec2(7.3,3.1))*97.);
        c = mix(c, uInk*1.2, lost);
        c = mix(c, mix(uInk*1.5, vec3(.93,.9,.84), snow), smoothstep(.45,1.,g)*.9);
        float bar = exp(-pow((fract(n.y*.5-uClock*.16)-.5)*16.,2.));
        c += bar*.05*uTube;
        c *= 1.-.13*uTube*step(.5,fract(vUv.y*uRes.y/4.));                 // scan lines
        c *= 1.-.55*uTube*smoothstep(.62,1.25,length(pow(abs(n),vec2(2.4)))); // darker corners
        float sheen = smoothstep(.0,.02,n.x*.8+n.y+.98-.0)*(1.-smoothstep(.0,.02,n.x*.8+n.y-1.05));
        float streak = (1.-smoothstep(.0,.012,abs(n.x*.62+n.y*.45+.62)-.075))+(1.-smoothstep(.0,.012,abs(n.x*.62+n.y*.45+.44)-.03));
        c = mix(c, vec3(1.), streak*.045*uTube*sheen);
        // switching on: a bright line that opens into a picture
        float open = uOn*uOn*(3.-2.*uOn), y = abs(n.y);
        float lit = 1.-smoothstep(open*1.05,open*1.05+.03,y);
        c = mix(vec3(.012,.012,.018), c, lit*step(.001,uOn));
        float wire = exp(-pow((y-open)*38.,2.))*(1.-open)*step(.001,uOn)*step(abs(n.x),smoothstep(0.,.18,uOn));
        c += wire*vec3(1.,.96,.86);
        c = min(c,1.);
      }
      vec2 g = vUv*uRes;
      float fibre = cloud(g*.35)*.6+cloud(g*vec2(.05,.4))*.4;
      c *= 1.-uTexture*(fibre-.35)*1.6;
      c += (1.-c)*smoothstep(.985,1.,cloud(g*.22+7.))*.22;
      if(uTube>0.){
        // the photograph around the picture
        vec2 at = vec2(uPhoto.z+seat.x/uPhoto.x, 1.-uPhoto.w+seat.y/uPhoto.y);
        vec2 deep = vec2(uPhoto.z+seat2.x/uPhoto.x, 1.-uPhoto.w+seat2.y/uPhoto.y);
        vec4 set = texture(tSet, at);
        vec3 shot = mix(texture(tRoom, deep).rgb, set.rgb, set.a);
        float on = texture(tMask, at).r;
        shot += texture(tGlow, at).rgb*uSpill*(1.-on)*.62;
        c = 1.-(1.-shot)*(1.-c*on*1.02); // light adds to light, so reflections stay on the glass
      }
      o = vec4(c,1.);
    }`,
})
