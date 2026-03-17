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
vec3 glossyShapes(vec2 uv, float time, vec3 baseColor) {
    vec3 color = vec3(0.0);
    vec2 uv0 = uv;

    for (float i = 0.0; i < 4.0; i++) {
        uv = fract(uv * 2.0) - 0.5;

        float d = length(uv) * exp(-length(uv0));
        d = sin(d * 8.0 + time * 0.2) / 8.0;
        d = abs(d);
        d = 0.01 / d;

        color += baseColor * d;
    }

    return color;
}

void main() {
	vec2 uv = (gl_FragCoord.xy * 2. - u_resolution) / u_resolution.y;
    float t = u_time;
    vec3 colorInput = palette(length(uv) - t * 0.5);

    vec3 texture = glossyShapes(uv, 1.0, colorInput);

	gl_FragColor = vec4(texture, 1.0);
}
