const float PI = 3.14159265359;

// Transformaciones 2D básicas
mat2 scale(vec2 scale) { return mat2(scale.x, 0.0, 0.0, scale.y); }
mat2 rotate(float angle) { return mat2(cos(angle), -sin(angle), sin(angle), cos(angle)); }

vec2 translate(vec2 uv, vec2 offset) { return uv + offset; }
vec2 scaleAround(vec2 uv, vec2 center, vec2 s) { return (uv - center) * s + center; }
vec2 rotateAround(vec2 uv, vec2 center, float angle) {
    uv -= center;
    uv = rotate(angle) * uv;
    uv += center;
    return uv;
}

vec2 mirror(vec2 uv) { return abs(fract(uv * 0.5) * 2.0 - 1.0); }
vec2 tile(vec2 uv, float zoom) { return fract(uv * zoom); }

#pragma glslify: export(scale);
#pragma glslify: export(rotate);
#pragma glslify: export(translate);
#pragma glslify: export(scaleAround);
#pragma glslify: export(rotateAround);
#pragma glslify: export(mirror);
#pragma glslify: export(tile);
