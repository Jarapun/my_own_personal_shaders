#ifdef GL_ES
precision mediump float;
#endif

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;



void main() {
    vec2 uv = (gl_FragCoord.xy - u_resolution * 0.5) / min(u_resolution.y, u_resolution.x);
    vec2 scale = uv * 20.0;

    float len;

    vec2 coord = uv * scale;
    int iterations = int(5.0 + floor(10.0));  // dinámico: mínimo 5, hasta 15
    const int AMOUNT = 8;
    for (int i = 0; i < AMOUNT; i++) {
        if (i >= iterations) break;

        len = length(coord);

        coord.x = coord.x - cos(coord.y + sin(len)) + cos(9.0 * 3.0);
        coord.y = coord.y + sin(coord.x + cos(len)) + sin(12.0 * 3.0);
    }

    vec3 color = vec3(abs((sin(len) * .3) + (cos(len) * 1.0)));

    // Beat trigger: invertir color si hay beat

    gl_FragColor = vec4(color, 1.0);
}
