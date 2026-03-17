const float PI = 3.14159265359;

// Manipulación del dominio (UV)
vec2 centeredUV(vec2 fragCoord, vec2 resolution) {
    return (fragCoord - 0.5 * resolution) / resolution.y;
}
vec2 uvNDC(vec2 fragCoord, vec2 resolution) {
    return fragCoord / resolution;
}
vec2 repeatedUV(vec2 uv, vec2 tiling) {
    return fract(uv * tiling);
}
vec2 mirrorUV(vec2 uv, vec2 frequency) {
    return abs(fract(uv * frequency) * 2.0 - 1.0);
}
vec2 rotateUV(vec2 uv, vec2 pivot, float angle) {
    uv -= pivot;
    float s = sin(angle);
    float c = cos(angle);
    uv = mat2(c, -s, s, c) * uv;
    uv += pivot;
    return uv;
}
vec2 scaleUV(vec2 uv, vec2 pivot, vec2 scale) {
    return (uv - pivot) * scale + pivot;
}
vec2 polarUV(vec2 uv, vec2 center) {
    vec2 p = uv - center;
    float r = length(p);
    float a = atan(p.y, p.x) / (2.0 * PI);
    return vec2(r, fract(a));
}
vec2 timeScrollUV(vec2 uv, float time, vec2 speed) {
    return uv + time * speed;
}

#pragma glslify: export(centeredUV);
#pragma glslify: export(uvNDC);
#pragma glslify: export(repeatedUV);
#pragma glslify: export(mirrorUV);
#pragma glslify: export(rotateUV);
#pragma glslify: export(scaleUV);
#pragma glslify: export(polarUV);
#pragma glslify: export(timeScrollUV);
