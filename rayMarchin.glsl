#ifdef GL_ES
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_time;

#define PI 3.1415926535

float sdSphere(vec3 p, float s){
    return length(p) - s;
}
float sdBox(vec3 p, vec3 b){
    vec3 q = abs(p) - b;
    return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.);
}
float smin(float a, float b, float k){
    float h = max(k - abs(a-b), 0.)/k;
    return min(a, b) - h*h*h*k*(1./6.);
}
float map(vec3 p){
    vec3 spherePos = vec3(sin(u_time)* 3., 0., 0.);
    float sphere = sdSphere(p - spherePos, 1.);
    
    vec3 q = p;

    q = fract(p) - .5;
    float box = sdBox(p, vec3(.75));

    float ground = p.y + .75;
    return smin(ground, smin(sphere, box, 2.), 1.);

}
mat2 rot2D(float angle){
    float s = sin(angle);
    float c = cos(angle);
    return mat2(c, -s, s, c);
}
vec3 rot3D(vec3 p, vec3 axis, float angle ){
    return mix(dot(axis, p) * axis, p, cos(angle)) + cross(axis, p) * sin(angle);
    }
void main() {

	vec2 uv = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y;
    vec2 m = (u_mouse.xy * 2. - u_resolution.xy) / u_resolution.y; 

    vec3 ro = vec3(0., 0., -3.); //ray origin
    vec3 rd = normalize(vec3(uv * 1.5, 1.)); //ray direction
    vec3 col = vec3(0.);

    float t = 0.;

    ro.xz *= rot2D(-m.x);
    rd.xz *= rot2D(-m.x);
    for(int i = 0; i < 80; i++){
        vec3 p = ro + rd * t;

        float d = map(p);

        t += d;

        //col = vec3(i) / 80.;

        if(d < .001 ) break;
        if(t > 100.) break;
    }

    col = vec3(t * .2);
	gl_FragColor = vec4(col, 1.0);
}
