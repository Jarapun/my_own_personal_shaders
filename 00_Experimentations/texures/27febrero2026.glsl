#ifdef GL_ES
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_time;

#define PI 3.1415926535

float rampa(float x) {
	return fract(x);
}
vec3 palette(float t){
    vec3 a = vec3(0.502, 0.6588, 0.3882);
    vec3 b = vec3(0.9725, 0.7725, 0.7725);
    vec3 c = vec3(0.5255, 0.5255, 0.5255);
    vec3 d = vec3(0., 1., 0.5);

    return a + b * cos(6.28318*(c*t+d));
}
float plot(vec2 st, float pct){
  return  smoothstep( pct*0.02, pct, st.y) -
          smoothstep( pct, pct/0.2, st.y);
}

void main() {
	vec2 uv = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y;
    vec2 uv2 = uv ;
    
    uv2 = vec2(plot(vec2(0.5), fract(length(uv) - .5) + u_time ) + u_time);
    uv2 += fract(uv * 10.);
    vec3 line = vec3(plot(vec2(0.5) / uv2 , fract(length(uv ) + u_time)));
    line *= vec3(fract(uv.x / uv.y * 10. + u_time));
    vec3 color = palette(uv2.y + u_time);
    line *= color;
	gl_FragColor = vec4(line, 1.0);
}
