// Aleatoriedad y ruido
float rand(vec2 n, float seed) {
    return fract(sin(dot(n, vec2(12.9898 + seed, 78.233 + seed))) * (43758.5453 + seed));
}
float noise1D(float value) {
    return cos(value + cos(value * .5) * 100.) * 0.5 + 0.5;
}
float random2D(vec2 coord, float frequency, float seed) {
    coord *= frequency;
    return fract(sin(dot(coord, vec2(12.9898 + seed, 78.233 + seed))) * (43758.5453 + seed));
}
float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f*f*(3.0 - 2.0*f);

    float a = rand(i, 0.0);
    float b = rand(i + vec2(1.0, 0.0), 0.0);
    float c = rand(i + vec2(0.0, 1.0), 0.0);
    float d = rand(i + vec2(1.0, 1.0), 0.0);

    float u = mix(a, b, f.x);
    float v = mix(c, d, f.x);
    return mix(u, v, f.y);
}
float fractalBrownianMot(vec2 p) {
    float total = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    for (int i = 0; i < 5; i++) {
        total += noise(p * frequency) * amplitude;
        frequency *= 2.0;
        amplitude *= 0.5;
    }
    return total;
}
float valueNoise(vec2 uv) {
    vec2 gv = floor(uv);
    return rand(gv, 0.0);
}
float hash(vec2 p) {
    vec3 p3  = fract(vec3(p.xyx) * .1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

#pragma glslify: export(hash);
#pragma glslify: export(valueNoise);
#pragma glslify: export(rand);
#pragma glslify: export(fractalBrownianMot);
#pragma glslify: export(noise1D);
#pragma glslify: export(random2D);
#pragma glslify: export(noise);
