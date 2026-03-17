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
    vec3 a = vec3(0.051, 0.6667, 0.6549);
    vec3 b = vec3(0.7765, 0.1686, 0.1686);
    vec3 c = vec3(0.1176, 0.1176, 0.3569);
    vec3 d = vec3(0.5529, 0.7137, 0.1137);

    return a + b * cos(6.28318*(c*t+d));
}
vec3 texture(vec2 uv){
    vec2 uv2 = vec2(sin((uv.x * uv.x) * 100.), cos((uv.y * uv.y )* 100.));
    vec3 texture = vec3(0.);
    texture += vec3((uv2.y - uv2.x), (uv2.y - uv2.x), (uv2.y - uv2.x));
    return vec3(texture);
}
void main() {
	vec2 uv = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y;
    vec3 text = texture(uv);
	gl_FragColor = vec4(text, 1.0);
}
