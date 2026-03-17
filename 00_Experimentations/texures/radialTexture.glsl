#ifdef GL_ES
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_time;

#define PI 3.1415926535

vec3 texture(vec2 uv){
    vec2 uv2 = vec2(sin((uv.x * uv.x) * 100.), cos((uv.y * uv.y )* 100.));
    vec3 texture = vec3(0.);
    texture += vec3((uv2.y - uv2.x), (uv2.y - uv2.x), (uv2.y - uv2.x));
    return vec3(texture);
}
void main() {
	vec2 uv = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y;
    //float rampColor = ;
    vec3 text = texture(uv * 1.);
    
	gl_FragColor = vec4(text, 1.0);
}
