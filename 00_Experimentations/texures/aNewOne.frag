#ifdef GL_ES
precision mediump float;
#endif

uniform float u_time;
uniform vec2 u_resolution;

void main(){
    vec2 coord = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y - 1.;

    vec3 color = vec3(0) ;
    color = vec3(step(fract(coord.x * 10.), 0.85) * step(fract(coord.y * 10.), 0.85));
    color += vec3(step(sin(coord.x * 20.) * cos(coord.y * 200. + u_time), .0));
    color += vec3(sin(coord.y - 0.5 *  10. + u_time) - 0.5);
    color += vec3(sin(fract(coord.y * 5.) * 5.));
gl_FragColor = vec4(color, 1.);
}