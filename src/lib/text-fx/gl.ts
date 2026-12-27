// One WebGL context for the whole page. Every effect draws through it and copies the result
// into its own small canvas, so a page can hold as many effects as it likes.

const VERT = `#version 300 es
in vec2 a; uniform vec2 uRes; uniform vec4 uBox; uniform vec4 uXf; uniform vec2 uAt; uniform vec2 uPad;
out vec2 vL;
void main(){
  vL=(a-.5)*(uBox.zw+uPad*2.);
  vec2 q=vL*uXf.xy; float c=cos(uXf.z), s=sin(uXf.z);
  vec2 p=uAt+vec2(q.x*c-q.y*s,q.x*s+q.y*c);
  gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);
}`;

const BUBBLE = `#version 300 es
precision highp float;
in vec2 vL; out vec4 o;
uniform sampler2D uF, uArt; uniform vec4 uBox; uniform vec4 uArtBox;
uniform vec4 uD[20]; uniform int uN;
uniform float uM, uK, uR, uAA, uShadow, uAlpha, uSize;
uniform vec4 uDent; uniform vec3 uCol, uBounce, uLine; uniform vec2 uTilt; uniform float uHasArt, uFlat;

float smax(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return max(a,b)+h*h*k*.25; }
// cubic filtering in four taps, so slopes stay smooth when the field is enlarged
vec2 cubic(vec2 uv){
  vec2 n=vec2(textureSize(uF,0)), p=uv*n-.5, i=floor(p), f=p-i, q=1.-f;
  vec2 a=q*q*q/6., d=f*f*f/6., b=2./3.-f*f*(1.-f*.5), c=1.-a-b-d, s=a+b, t=c+d;
  vec2 u=(i-.5+b/s)/n, v=(i+1.5+d/t)/n;
  return (texture(uF,u).xy*s.x+texture(uF,vec2(v.x,u.y)).xy*t.x)*s.y
        +(texture(uF,vec2(u.x,v.y)).xy*s.x+texture(uF,v).xy*t.x)*t.y;
}
vec2 F(vec2 p){
  vec2 g=vec2(-1e3,0.);
  if(uM>0.){
    vec2 uv=p/uBox.zw+.5, c=clamp(uv,.004,.996);
    g=uShadow>0.?texture(uF,c).xy:cubic(c); float e=length((uv-c)*uBox.zw);
    g.x-=e;
    // the height meets the outline at zero; the two limits blend so no seam catches the light
    float m=e>0.?0.:max(g.y,0.), l=max(g.x,0.)*uR*2.2;
    float lo=min(m,l), r=lo/max(max(m,l),1e-6); r*=r;
    g.y=sqrt(lo/sqrt(sqrt(1.+r*r)));
  }
  if(uM<1.){
    float d=-1e3,h=0.;
    for(int i=0;i<uN;i++){
      vec3 D=uD[i].xyz; if(D.z<=0.) continue;
      if(uShadow>0.) D.z-=uSize*.09*(1.-smoothstep(0.,uSize*.08,D.z)); // a speck casts no shadow yet
      float l=length(p-D.xy);
      d=smax(d,D.z-l,uK);
      h=smax(h,l<D.z?sqrt(D.z*D.z-l*l):0.,uK*.6);
    }
    h=min(h,sqrt(max(d,0.)*uR*2.2));
    g=mix(vec2(d,h),g,uM);
  }
  if(uDent.w!=0.){
    vec2 q=(p-uDent.xy)/uDent.z; float n=uDent.w*exp(-dot(q,q));
    if(uFlat>0.) g.x+=n*uSize*.011; else g.y*=1.-n; // flat letters fatten, blown up ones swell (w is negative)
  }
  return g;
}
float box(vec2 p,vec2 c,vec2 b,float f){ vec2 q=abs(p-c)-b; return 1.-smoothstep(-f,f,max(q.x,q.y)); }

// Flat bubble lettering: one colour, an outline, and one stroke of light at the top left.
vec4 flat2d(vec2 p){
  float d=F(p).x, line=uSize*.03;
  float a=smoothstep(-uAA,uAA,d+line)*uAlpha; if(a<=0.) return vec4(0.);
  float e=uSize*.02;
  vec2 g=vec2(F(p+vec2(e,0.)).x-F(p-vec2(e,0.)).x,F(p+vec2(0.,e)).x-F(p-vec2(0.,e)).x)/(2.*e);
  float side=dot(g/max(length(g),1e-3),vec2(.62,.785));
  vec2 uv=p/uBox.zw+.5;
  float w=uSize*.0135*smoothstep(.62,.86,side)*smoothstep(.46,.36,max(uv.x*.9,uv.y));
  float shine=smoothstep(uAA,-uAA,abs(d-uSize*.056)-w)*step(uSize*.004,w);
  vec3 c=mix(mix(uLine,uCol,smoothstep(-uAA,uAA,d)),vec3(1.),shine);
  return vec4(c*a,a);
}

void main(){
  if(uFlat>0.){ o=flat2d(vL); if(o.a<=0.) discard; return; }
  if(uShadow>0.){
    float s=0.; vec2 p=vL;
    for(int i=0;i<7;i++){ float t=float(i)*.8976; vec2 q=i==0?vec2(0.):vec2(cos(t),sin(t))*uSize*.055;
      s+=smoothstep(-uSize*.09,uSize*.075,F(p+q).x); }
    s*=uShadow/7.*uAlpha; if(s<.003) discard;
    o=vec4(uBounce*uBounce*.35*s,s); return;
  }
  vec2 p=vL; p-=uTilt*F(p).y*.2;
  vec2 f=F(p);
  float a=smoothstep(-uAA,uAA,f.x)*uAlpha; if(a<=0.) discard;
  float e=max(uAA*1.6,uSize*.0035);
  vec2 g=vec2(F(p+vec2(e,0.)).y-F(p-vec2(e,0.)).y,F(p+vec2(0.,e)).y-F(p-vec2(0.,e)).y)/(2.*e);
  vec3 N=normalize(vec3(-g*.92,1.));
  vec3 L=normalize(vec3(-.42+uTilt.x*.5,-.62+uTilt.y*.5,.68));
  vec3 base=uCol; if(uHasArt>.5) base=texture(uArt,(p-uArtBox.xy)/uArtBox.zw).rgb;
  vec3 lin=pow(base,vec3(2.2));
  float dif=clamp(dot(N,L)*.72+.34,0.,1.);
  vec3 c=mix(pow(base,vec3(3.2))*.30+lin*.13,lin*1.02+.015,smoothstep(.10,.98,dif));
  float rim=pow(1.-N.z,2.6);
  c+=pow(uBounce,vec3(2.2))*rim*smoothstep(-.1,.9,N.y)*.55+lin*rim*.18;
  vec3 R=reflect(vec3(0.,0.,-1.),N); vec2 rr=R.xy-uTilt*.25;
  c+=box(rr,vec2(-.50,-.66),vec2(.17,.14),.055)*step(0.,R.z+.35)*.80;
  c+=box(rr,vec2(.80,-.12),vec2(.030,.32),.045)*smoothstep(0.,.3,R.z)*.22;
  c+=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),26.)*.16;
  o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))*a,a);
}`;

const INK = `#version 300 es
precision highp float;
in vec2 vL; out vec4 o;
uniform sampler2D uF; uniform vec4 uBox;
uniform float uFront, uDry, uR, uAA, uSize, uAlpha, uSeed;
uniform vec3 uCol, uWet; uniform vec4 uDrop;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return noise(p)*.55+noise(p*2.1+7.)*.3+noise(p*4.3+13.)*.15; }

void main(){
  vec2 uv=vL/uBox.zw+.5, c=clamp(uv,.004,.996);
  vec2 f=texture(uF,c).xy; f.x-=length((uv-c)*uBox.zw);
  vec2 q=vL/uSize+uSeed;
  float grain=fbm(q*15.), fine=fbm(q*46.);
  // how long this spot has been wet, in em of travel
  float w=(uFront-f.y)/uSize+(grain-.5)*.16;
  float arrive=smoothstep(0.,.10,w);
  // the ink runs down the middle of a stroke first, then spreads to its edges
  float d=f.x-(1.-smoothstep(0.,.34,w))*uR*.82;
  float wet=1.-smoothstep(.10,1.15,w);
  if(uDry>0.) wet*=1.-uDry;
  float drop=0.;
  if(uDrop.w>0.){ vec2 k=(vL-uDrop.xy)/uDrop.z; drop=uDrop.w*exp(-dot(k,k)); wet=max(wet,drop); }
  // paper pulls wet ink past the outline along its fibres
  d+=wet*uSize*(.030*(fine-.42)+.016*(grain-.35)+drop*.020);
  float soft=uAA+wet*uSize*.010;
  float a=smoothstep(-soft,soft,d)*arrive;
  if(a<=.002) discard;
  float pool=mix(1.,.62+.5*grain,wet*.8);                      // uneven while it soaks
  float ring=wet*(1.-smoothstep(0.,uSize*.022,abs(d-uSize*.010)));  // pigment gathers at the edge
  vec3 col=mix(uCol,uWet,wet*.75*(1.-ring));
  float lead=smoothstep(.0,.05,w)*(1.-smoothstep(.05,.22,w));    // the shine on the leading edge
  col+=lead*.16*step(uDry,.5);
  a*=clamp(pool+ring*.4,0.,1.)*uAlpha;
  o=vec4(col*a,a);
}`;

export interface Field {
  tex: WebGLTexture;
  w: number;
  h: number;
}
export interface Placed {
  field: Field;
  x: number;
  y: number;
  sx?: number;
  sy?: number;
  rot?: number;
  pad?: number;
}
type U = Record<
  string,
  number | number[] | Float32Array | WebGLTexture | null | undefined
>;

function start() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const make = (frag: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, frag],
    ] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "a");
    gl.linkProgram(p);
    const uniforms = new Map<
      string,
      WebGLActiveInfo & { at: WebGLUniformLocation }
    >();
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const info = gl.getActiveUniform(p, i)!;
      const at = gl.getUniformLocation(p, info.name)!;
      uniforms.set(info.name.replace("[0]", ""), {
        name: info.name,
        size: info.size,
        type: info.type,
        at,
      });
    }
    return { p, uniforms };
  };
  const programs = { bubble: make(BUBBLE), ink: make(INK) };

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const texture = (fill: () => void) => {
    const t = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    fill();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const blank = texture(() =>
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array(4),
    ),
  );

  let res: [number, number] = [1, 1];

  return {
    canvas,
    lost: () => gl.isContextLost(),
    field: (
      W: number,
      H: number,
      w: number,
      h: number,
      data: Float32Array,
    ): Field => ({
      w,
      h,
      tex: texture(() =>
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RG16F,
          W,
          H,
          0,
          gl.RG,
          gl.FLOAT,
          data,
        ),
      ),
    }),
    art: (c: HTMLCanvasElement) =>
      texture(() =>
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c),
      ),
    free: (t: WebGLTexture) => gl.deleteTexture(t),

    /** Draws into a 2d canvas. `w` and `h` are css px; the canvas holds device px. */
    paint(
      to: CanvasRenderingContext2D,
      w: number,
      h: number,
      scene: () => void,
    ) {
      const W = to.canvas.width;
      const H = to.canvas.height;
      if (canvas.width < W) canvas.width = W;
      if (canvas.height < H) canvas.height = H;
      gl.viewport(0, 0, W, H);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      res = [w, h];
      scene();
      to.clearRect(0, 0, W, H);
      to.drawImage(canvas, 0, canvas.height - H, W, H, 0, 0, W, H);
    },

    draw(kind: keyof typeof programs, at: Placed, u: U) {
      const { p, uniforms } = programs[kind];
      gl.useProgram(p);
      const all: U = {
        ...u,
        uRes: res,
        uBox: [0, 0, at.field.w, at.field.h],
        uPad: [at.pad ?? 0, at.pad ?? 0],
        uXf: [at.sx ?? 1, at.sy ?? 1, at.rot ?? 0, 0],
        uAt: [at.x, at.y],
        uF: at.field.tex,
      };
      let unit = 0;
      for (const [name, { type, at: loc }] of uniforms) {
        const v = all[name];
        if (type === gl.SAMPLER_2D) {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, (v as WebGLTexture) ?? blank);
          gl.uniform1i(loc, unit++);
        } else if (type === gl.INT) gl.uniform1i(loc, (v as number) ?? 0);
        else if (type === gl.FLOAT) gl.uniform1f(loc, (v as number) ?? 0);
        else if (type === gl.FLOAT_VEC2)
          gl.uniform2fv(loc, (v as number[]) ?? [0, 0]);
        else if (type === gl.FLOAT_VEC3)
          gl.uniform3fv(loc, (v as number[]) ?? [0, 0, 0]);
        else if (type === gl.FLOAT_VEC4)
          gl.uniform4fv(loc, (v as number[]) ?? [0, 0, 1, 0]);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

export type Renderer = NonNullable<ReturnType<typeof start>>;
let shared: Renderer | null | undefined;

/** The shared renderer, or null where WebGL 2 is missing and the real text should simply show. */
export function renderer(): Renderer | null {
  if (shared === undefined) {
    try {
      shared = start();
    } catch (e) {
      console.warn("text-fx: showing plain text.", e);
      shared = null;
    }
  }
  return shared && !shared.lost() ? shared : null;
}
