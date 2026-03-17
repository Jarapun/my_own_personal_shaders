#ifdef GL_ES
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;
vec3 texture(vec2 uv){
    vec3 color = vec3(0);
    vec2 texture = uv;
    texture = vec2(sin(uv.x - uv.y),cos( uv.x + uv.y)) * 20.;
    color = vec3(sin(texture.x * texture.y)) + vec3(cos(texture.x * texture.y));
    return vec3(color);
}
void main(){
 vec2 uv = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y;

    vec3 texture = texture(uv);

 gl_FragColor = vec4(texture, 1.);
}