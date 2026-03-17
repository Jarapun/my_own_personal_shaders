/* Main function, uniforms & utils */
#ifdef GL_ES
    precision mediump float;
#endif

uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_time;

#define PI_TWO			1.570796326794897
#define PI				3.141592653589793
#define TWO_PI			6.283185307179586


void main() {
    vec2 coord = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y;
    float color = 0.;
    float r;
    float g;
    float b;
        r = cos(coord.y + tan(u_time + coord.y * 10. * sin(coord.x * 10. + u_time)));
       
        g = sin(coord.y + tan(u_time + coord.y * 10. * cos(coord.x * 10. + u_time )));
    
        //b = sin((coord.x * coord.y) + cos(u_time + coord.y * 10. + cos(coord.x * 50. + u_time ))) *0.05;

    gl_FragColor = vec4(r, g, r, 1.0);
}