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
#pragma glslify: export(glossyShapes);
