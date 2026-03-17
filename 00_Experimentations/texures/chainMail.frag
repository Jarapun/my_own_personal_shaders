#ifdef GL_ES
precision mediump float;
#endif

uniform float u_time; 
uniform vec2 u_resolution;
uniform vec2 u_mouse;

float random2D(vec2 coord){
    return fract(sin(dot(coord.xy, vec2(12.9898, 78.233))) * 43758.5453);
}
vec3 texture(vec2 uv){
    vec3 color = vec3(0.);
    vec2 uv2 = vec2(uv * 10.) ;
    uv2 -= vec2(sin(uv2.y), cos(uv2.x));
    float random = fract(random2D(floor(uv2)));
    random *= 0.5 - length(fract(uv2));
    float r = random;
    float g = (random * random * 3.);
    float b = random * 2.;
    color = vec3(r + g + b);
    return vec3(color);
}
void main(){
    vec2 uv = (gl_FragCoord.xy / u_resolution * 2.) - 1.;
    vec3 color = vec3(0.);
    color = texture(uv);


    gl_FragColor = vec4(color, 1.);
}