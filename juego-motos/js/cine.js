// Acabado de imagen: sombra de rincones, resplandor de las luces, contraste, viñeta y estela en los bordes al ir rápido.
import * as T from 'three';

export function crearCine(render) {
  const u = { f: { value: null }, v: { value: 0 }, p: { value: 1 }, o: { value: null }, t: { value: 0 } }, caja = new T.Scene(), ojo = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tam = new T.Vector2(); let lienzo, rincon;
  // Rincones: mira a media resolución cuánto cielo tapa lo que hay alrededor de cada punto.
  const w = { z: { value: null }, inv: { value: new T.Matrix4() }, esc: { value: 1 } }, mr = new T.ShaderMaterial({ uniforms: w, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 q;uniform sampler2D z;uniform mat4 inv;uniform float esc;
vec3 P(vec2 u){vec4 p=inv*vec4(vec3(u,textureLod(z,u,0.).r)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=P(q);if(p.z<-140.){gl_FragColor=vec4(1.);return;}vec2 e=1./vec2(textureSize(z,0));
vec3 a=P(q+vec2(e.x,0.))-p,b=p-P(q-vec2(e.x,0.)),c=P(q+vec2(0.,e.y))-p,d=p-P(q-vec2(0.,e.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,R=1.1,s=0.,rs=min(esc*R/-p.z,.22);
for(int i=0;i<12;i++){float t=(float(i)+.5)/12.,f=g+float(i)*2.4;vec3 v=P(q+vec2(cos(f)*e.x/e.y,sin(f))*rs*t)-p;float l=dot(v,v);s+=max(0.,dot(v,n)/sqrt(l+.004)-.42)*smoothstep(R*R*1.6,0.,l);}
gl_FragColor=vec4(vec3(mix(clamp(1.-s*.22,0.,1.),1.,smoothstep(-70.,-140.,p.z))),1.);}` });
  const m = new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 q;uniform sampler2D f,o;uniform float v,p,t;
vec3 halo(float l){vec2 e=exp2(l)*.5/vec2(textureSize(f,0));vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*e;s+=max(min(textureLod(f,q+o,l).rgb,vec3(5.))-1.,0.);}return s*.25;}
void main(){vec2 d=q-.5;float r=length(d*vec2(p,1.));vec3 c=texture2D(f,q).rgb;
float b=v*smoothstep(.28,.85,r);if(b>.001){vec3 s=c;for(int i=1;i<7;i++)s+=textureLod(f,q-d*b*.055*float(i)/6.,0.).rgb;c=s/7.;}
vec2 eo=1./vec2(textureSize(o,0));float oc=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)oc+=texture2D(o,q+(vec2(i,j)-1.5)*eo).r;oc*=.0625;c*=mix(vec3(1.),mix(vec3(.06,.065,.08),vec3(1.),oc),.85);
c+=halo(3.)*.16+halo(4.5)*.16+halo(6.)*.14;
c*=1.-smoothstep(.45,1.15,r)*.32;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c*=mix(vec3(.95,.99,1.06),vec3(1.05,1.01,.94),smoothstep(0.,.7,l));
gl_FragColor=vec4(max(c,0.),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;
}` });
  const o = new T.Mesh(new T.PlaneGeometry(2, 2), m); o.frustumCulled = false; caja.add(o);
  return (escena, camara, prisa) => {
    render.getDrawingBufferSize(tam); if (!lienzo || lienzo.width !== tam.x || lienzo.height !== tam.y) { lienzo?.dispose(); rincon?.dispose(); rincon = new T.WebGLRenderTarget(tam.x >> 1, tam.y >> 1, { depthBuffer: false }); u.o.value = rincon.texture; lienzo = new T.WebGLRenderTarget(tam.x, tam.y, { type: T.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, depthTexture: new T.DepthTexture(tam.x, tam.y, T.UnsignedIntType) }); w.z.value = lienzo.depthTexture; u.f.value = lienzo.texture; }
    u.v.value = prisa; u.p.value = Math.min(1.6, camara.aspect); render.setRenderTarget(lienzo); render.render(escena, camara); w.inv.value.copy(camara.projectionMatrixInverse); w.esc.value = camara.projectionMatrix.elements[5] * 0.5; u.t.value = (u.t.value + 7.13) % 97; o.material = mr; render.setRenderTarget(rincon); render.render(caja, ojo); o.material = m; render.setRenderTarget(null); render.render(caja, ojo);
  };
}
