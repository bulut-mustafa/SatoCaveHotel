// Intro paper-and-water shader (WebGL1). Our own take on the Casa Tori loader idea:
// ripples from drops, faint ink clouds at the edges, soft light on the water, paper grain,
// a soft cave-wall relief (hollows, a few pits) under the light, and an exit where the paper dissolves outward from the center.

export const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`

export const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uInk;   // 0..1 ink clouds fade in
uniform float uExit;  // 0..1 dissolve
uniform vec4 uDrops[8]; // x, y (device px, y down), start time, amplitude
uniform vec3 uPaper;
uniform vec3 uInkCol;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x), u.y);
}
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }

float height(vec2 px){
  float h=0.;
  for(int i=0;i<8;i++){
    vec4 d=uDrops[i];
    float age=uTime-d.z;
    if(d.w<=0.||age<0.) continue;
    float r=length(px-d.xy);
    float ring=age*250.;
    float env=exp(-abs(r-ring)*.013)*exp(-age*.85)*(1.-smoothstep(ring+30.,ring+80.,r));
    h+=sin(r*.06-age*8.5)*env*d.w;
  }
  return h;
}

float fbm3(vec2 p){ float v=0., a=.5; for(int i=0;i<3;i++){ v+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
// Soft stone relief: broad hollows plus sparse small pits.
float rock(vec2 p){
  float pit=smoothstep(.62,.92,noise(p*30.)*.55+noise(p*71.+7.)*.45);
  return fbm3(p*2.4)-pit*.1;
}

void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 uv=px/uRes.y;
  float h0=height(px);
  vec2 g=vec2(height(px+vec2(2.,0.))-h0, height(px+vec2(0.,2.))-h0)*.5;

  float t=uTime*.03;
  vec2 q=uv*1.4+g*5.;
  float clouds=fbm(q+vec2(fbm(q+t),fbm(q-t+3.1))*1.5);
  vec2 c=(px/uRes-.5)*vec2(uRes.x/uRes.y,1.);
  float edge=smoothstep(.2,.9,length(c));
  float a=smoothstep(.52,.85,clouds)*(.3+.7*edge)*.12*uInk;
  vec3 col=mix(uPaper,uInkCol,a);

  vec3 n=normalize(vec3(-g*26.,1.));
  col+=(dot(n,normalize(vec3(-.5,-.7,.6)))-.57)*.09;
  float e=1.5/uRes.y, r0=rock(uv+g*.02);
  vec2 rg=vec2(rock(uv+g*.02+vec2(e,0.))-r0, rock(uv+g*.02+vec2(0.,e))-r0)/e;
  col+=(dot(normalize(vec3(-rg*.03-g*26.,1.)),normalize(vec3(-.45,-.6,.65)))-.65)*.1; // soft stone relief
  col+=(hash(floor(px*.8))-.5)*.02;

  float alpha=1.;
  if(uExit>0.){
    float r=length(c)+fbm(uv*2.4+uTime*.12)*.45+h0*.002;
    float e=uExit*1.6-.08;
    alpha=smoothstep(e-.006,e+.01,r);
    float rim=smoothstep(e-.004,e+.006,r)*(1.-smoothstep(e+.006,e+.02,r));
    col=mix(col,uInkCol,rim*.3);
  }
  gl_FragColor=vec4(col*alpha,alpha);
}
`
