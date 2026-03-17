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
float sdOctahedron(vec3 p, float s ){
    p = abs(p);
    return(p.x + p.y + p.z -s) * 0.57735027;
}
float smin(float a, float b, float k){
    float h = max(k - abs(a-b), 0.)/k;
    return min(a, b) - h*h*h*k*(1./6.);
}
float map(vec3 p){
    p.z += u_time * .4;
    
    p.xy = fract(p.xy) - .5;
    p.z = mod(p.z, .25) - .125;

    float box = sdOctahedron(p, .15);
    return box;
}
mat2 rot2D(float angle){
    float s = sin(angle);
    float c = cos(angle);
    return mat2(c, -s, s, c);
}
vec3 rot3D(vec3 p, vec3 axis, float angle ){
    return mix(dot(axis, p) * axis, p, cos(angle)) + cross(axis, p) * sin(angle);
    }

vec3 palette(float t){
    vec3 a = vec3(0.5, 0.5, 0.5);
    vec3 b = vec3(0.5, 0.5, 0.5);
    vec3 c = vec3(1., 1., 1.);
    vec3 d = vec3(0.25, 0.45, 0.55);

    return a + b* cos(6.28318*(c*t+d));

}
void main() {

	vec2 uv = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y;
    vec2 m = (u_mouse.xy * 2. - u_resolution.xy) / u_resolution.y; 

    vec3 ro = vec3(0., 0., -3.); //ray origin
    vec3 rd = normalize(vec3(uv * 1.5, 1.)); //ray direction
    vec3 col = vec3(0.);

    float t = 0.;


    for(int i = 0; i < 100; i+= 1){
        vec3 p = ro + rd * t;

        p.xy *= rot2D(t* .2 * m.x);
        p.xy +=sin(t * uv.xy * (m.x + 1.)) * 0.35;

        float d = map(p);
        t += d;

        //col = vec3(i) / 80.;

        if(d < .001 ) break;
        if(t > 100.) break;
        col = palette(t*.025 + float(i) * .005);
    }

    
	gl_FragColor = vec4(col, 1.0);
}
