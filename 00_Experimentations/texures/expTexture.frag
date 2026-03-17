#ifdef GL_ES
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;
vec3 texture(vec2 uv, float x){
    vec3 color = vec3(0.);
    color += sin(uv.x * cos(u_time/x) * x) * cos(uv.y * cos(u_time/x) * x);
    color += sin(uv.y * sin(u_time/x) * x) * cos(uv.x * sin(u_time/x) * x);
    color *= abs(tan(u_time/10.));
    return vec3(color);
}
void main(){
    vec2 uv = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y;
    vec3 text = texture(uv, 100.);

 gl_FragColor = vec4(text, 1.);
}