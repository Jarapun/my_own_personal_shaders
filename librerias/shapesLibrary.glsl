const float PI = 3.14159265359;

float edgeBlend(float dist, float size, float blur) {
    return smoothstep(size + blur, size - blur, dist);
}
float circleFill(vec2 center, vec2 uv, float radius){
  return step(radius, distance(center, uv));
}
float circleBorder(vec2 center, vec2 uv, float radius, float thickness) {
  float dist = distance(center, uv);
  return smoothstep(radius + thickness, radius, dist) - smoothstep(radius, radius - thickness, dist);
}
float ellipseFill(vec2 uv, vec2 pos, vec2 size) {
    vec2 norm = (uv - pos) / size;
    return length(norm);
}
float ellipseBorder(vec2 uv, vec2 center, vec2 radius, float thickness) {
    vec2 p = (uv - center) / radius;
    float dist = length(p);

    float w = fwidth(dist);
    float outer = smoothstep(1.0, 1.0 - w, dist);
    float inner = smoothstep(1.0 - thickness, 1.0 - thickness - w, dist);

    return clamp(inner - outer, 0.0, 1.0);
}
float rectFill(vec2 uv, vec2 center, vec2 size) {
    vec2 d = abs(uv - center) - size * 0.5;
    return step(max(d.x, d.y), 0.0);
}
float rectBorder(vec2 uv, vec2 center, vec2 size, float thickness) {
    vec2 d = abs(uv - center) - size * 0.5;
    float outer = step(max(d.x, d.y), 0.0);
    float inner = step(max(d.x + thickness, d.y + thickness), 0.0);
    return outer - inner;
}
float polygonFill(vec2 uv, vec2 center, int sides, float size) {
    vec2 p = (uv - center) / size;
    float a = atan(p.y, p.x);
    float r = length(p);
    float n = float(sides);
    float k = 3.14159265 * 2.0 / n;
    float d = cos(floor(0.5 + a / k) * k - a) * r;
    return step(d, 1.0);
}
float polygonBorder(vec2 uv, vec2 center, float radius, int sides, float thickness) {
    vec2 p = uv - center;
    float a = atan(p.y, p.x);
    float n = float(sides);
    float k = 3.14159265 * 2.0 / n;

    float d = cos(floor(0.5 + a / k) * k - a) * length(p);
    float edge = abs(d - radius);

    return smoothstep(thickness * 0.5, 0.0, edge);
}
float line(vec2 uv, vec2 a, vec2 b) {
    vec2 pa = uv - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h);
}
float arc(vec2 uv, vec2 a, vec2 b, float angle) {
    vec2 center = (a + b) * 0.5;
    float radius = distance(a, b) * 0.5;

    vec2 p = uv - center;
    float dist = length(p);
    float ang = atan(p.y, p.x);
    float halfAngle = angle * 0.5;

    float inRadius = step(dist, radius);
    float inAngle = step(-halfAngle, ang) * step(ang, halfAngle);

    return inRadius * inAngle;
}
#pragma glslify: export(arc);
#pragma glslify: export(line);
#pragma glslify: export(rectFill);
#pragma glslify: export(rectBorder);
#pragma glslify: export(ellipseFill);
#pragma glslify: export(ellipseBorder);
#pragma glslify: export(circleFill);
#pragma glslify: export(circleBorder);
#pragma glslify: export(polygonFill);
#pragma glslify: export(polygonBorder);
#pragma glslify: export(edgeBlend);
