#ifdef GL_ES
precision mediump float;
#endif

uniform float u_time;
uniform vec2 u_resolution;

void main(){
 vec2 coord = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y;
 vec3 color = vec3(- coord.x * coord.y, coord.y, coord.x / coord.y) ;
 float size = coord.y * 500. * coord.x  + 500.;
 float alpha = cos(floor(u_time + coord.y * size));

gl_FragColor = vec4(color, alpha);
}