// Acabado de imagen: resplandor de las luces, contraste, viñeta y estela en los bordes al ir rápido.
import * as T from 'three';

export function crearCine(render) {
  const u = { f: { value: null }, v: { value: 0 }, p: { value: 1 } }, caja = new T.Scene(), ojo = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tam = new T.Vector2(); let lienzo;
  const m = new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 q;uniform sampler2D f;uniform float v,p;
vec3 halo(float l){vec2 e=exp2(l)*.5/vec2(textureSize(f,0));vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*e;s+=max(min(textureLod(f,q+o,l).rgb,vec3(5.))-1.,0.);}return s*.25;}
void main(){vec2 d=q-.5;float r=length(d*vec2(p,1.));vec3 c=texture2D(f,q).rgb;
float b=v*smoothstep(.28,.85,r);if(b>.001){vec3 s=c;for(int i=1;i<7;i++)s+=textureLod(f,q-d*b*.055*float(i)/6.,0.).rgb;c=s/7.;}
c+=halo(3.)*.16+halo(4.5)*.16+halo(6.)*.14;
c*=1.-smoothstep(.45,1.15,r)*.32;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c*=mix(vec3(.95,.99,1.06),vec3(1.05,1.01,.94),smoothstep(0.,.7,l));
gl_FragColor=vec4(max(c,0.),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const o = new T.Mesh(new T.PlaneGeometry(2, 2), m); o.frustumCulled = false; caja.add(o);
  return (escena, camara, prisa) => {
    render.getDrawingBufferSize(tam); if (!lienzo || lienzo.width !== tam.x || lienzo.height !== tam.y) { lienzo?.dispose(); lienzo = new T.WebGLRenderTarget(tam.x, tam.y, { type: T.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); u.f.value = lienzo.texture; }
    u.v.value = prisa; u.p.value = Math.min(1.6, camara.aspect); render.setRenderTarget(lienzo); render.render(escena, camara); render.setRenderTarget(null); render.render(caja, ojo);
  };
}
