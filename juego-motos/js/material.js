// Retoques de sombreador compartidos: manchas del tiempo en las paredes y viento en la vegetación.
import { ruido } from './texturas.js';

export const reloj = { value: 0 };

// Chorretones y desconchones según la posición en el mundo, para que ninguna pared sea igual a otra.
export function mural(m) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uN = { value: ruido };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwM=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wM;uniform sampler2D uN;').replace('#include <map_fragment>', `#include <map_fragment>
float hz=wM.x*.71+wM.z*.7;vec3 m1=texture2D(uN,vec2(hz*.05,wM.y*.05+wM.x*.013)).rgb,m2=texture2D(uN,vec2(hz*.42,wM.y*.035)).rgb;
float ch=smoothstep(.5,.78,m2.g)*smoothstep(.38,.62,m1.r);diffuseColor.rgb*=mix(vec3(1.),vec3(.8,.77,.7),ch*.2);diffuseColor.rgb*=1.1+m1.g*.16;
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.9,.84,.74),smoothstep(.6,.7,m1.b*.4+m1.r*.6)*.2);diffuseColor.rgb*=.9+.2*texture2D(uN,vec2(hz*1.9,wM.y*1.9)).b;`);
  };
  return m;
}
export const VIENTO = `float ra=instanceMatrix[3].x*.35+instanceMatrix[3].z*.27;transformed.xz+=vec2(sin(uT*1.7+ra+position.y*1.3),cos(uT*1.3+ra*1.4+position.x))*.022*max(position.y,0.)*uV;`;
