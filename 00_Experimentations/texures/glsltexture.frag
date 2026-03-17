#ifdef GL_ES
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;

float circle(in vec2 _st, in float _radius){
    vec2 l = _st-vec2(0.5);
    return 1.-smoothstep(_radius-(_radius*0.01),
                         _radius+(_radius*0.01),
                         dot(l,l)*4.0);
}
vec3 text1(vec2 uv){
    vec3 color = vec3(0.);
    color = vec3(circle(fract(uv * u_time),fract(uv.x * uv.y * u_time)));
    return color;
}
void main() {
	vec2 uv = gl_FragCoord.xy/u_resolution;
	vec3 color = text1(uv);
	gl_FragColor = vec4(color,1.0);
}