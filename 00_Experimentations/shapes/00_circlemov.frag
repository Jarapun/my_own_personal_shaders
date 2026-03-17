#ifdef GL_ES
precision mediump float;
#endif
uniform vec2 u_resolution;
uniform float u_time;

const float PI = 3.14159265359;

float circleshape(vec2 position, float radius){
    return step(radius, length(position));
}
float polygonshape(vec2 position, float radius, float sides){
    position = position;
    float angle = atan(position.x, position.y);
    float slice = PI * 2.0 / sides;
    return step(radius, cos(floor(0.5 + angle / slice) * slice - angle) * length(position));
}
mat2 scale(vec2 scale){
    return mat2(scale.x, 0.0, 0.0, scale.y);
}
vec3 texture(vec2 uv){
    vec2 uv2 = vec2(sin((uv.x * uv.x) * 100.), cos((uv.y * uv.y )* 100.));
    vec3 texture = vec3(0.);
    texture += vec3((uv2.y - uv2.x), (uv2.y - uv2.x), (uv2.y - uv2.x));
    return vec3(texture);
}
void main(){
    vec2 uv = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y;
    vec3 texture = texture(uv);
    vec2 position1 = uv;
    vec2 position2 = uv;
    vec3 color = vec3(0.0);
    vec3 shapes = vec3(0.0);
   float circle = circleshape(position1, .3 + abs(sin(u_time))*.5);
    vec2 translate = vec2(sin(u_time), cos(u_time));

    position2 += translate;
    position2 *= scale(translate);
    vec3 polygon = vec3(polygonshape(position2, 1.0, abs(sin(u_time * PI)) * 10.));
    shapes = vec3(circle + polygon);
    color += vec3(abs(translate - position1 * position2) , 1.) ;;
    color += shapes;
    color += abs(texture);
    gl_FragColor = vec4(color, 1.);

}
