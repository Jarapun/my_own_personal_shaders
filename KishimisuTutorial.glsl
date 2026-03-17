#ifdef GL_ES
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_time;

#define PI 3.1415926535

vec3 palette(float t){
    vec3 a = vec3(0.5, 0.5, 0.5);
    vec3 b = vec3(0.5, 0.5, 0.5);
    vec3 c = vec3(1., 1., 1.);
    vec3 d = vec3(0.263, 0.416, 0.557);

    return a + b * cos(6.28318*(c*t+d));
}

void main() {
	vec2 uv = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y;
    vec2 uv0 = uv;

    vec3 finalColor = vec3(0.);

    for(float i = 0.; i < 4. ; i++){
        uv = fract(uv * 2.) - 0.5;

        float d = length(uv) * exp(-length(uv0));

        vec3 col = palette(length(uv0) + i * .4 - u_time * .5);

        d = sin(d*8. + u_time * 0.2)/8.;
        d =abs(d);
        d= 0.01/d;

        finalColor += col * d;

    }


	gl_FragColor = vec4(finalColor, 1.0);
}
