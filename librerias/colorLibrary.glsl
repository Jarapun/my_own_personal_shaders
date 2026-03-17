vec3 palette(float rC, float gC, float bC, float t, vec3 a, vec3 b, vec3 c){
    vec3 d = vec3(rC, gC, bC);
    return a + b * cos(6.28318*(c*t + d));
}
vec3 gradient(vec3 colorA, vec3 colorB, float t) {
    return mix(colorA, colorB, clamp(t, 0.0, 1.0));
}
vec3 gradientRadial(vec2 uv, vec3 colorCenter, vec3 colorEdge) {
    float dist = length(uv - 0.5);
    return mix(colorCenter, colorEdge, clamp(dist * 2.0, 0.0, 1.0));
}
vec3 brightnessToColor(float brightness, vec3 darkColor, vec3 midColor, vec3 brightColor) {
    brightness = clamp(brightness, 0.0, 1.0);
    if (brightness < 0.33)
        return mix(darkColor, midColor, brightness / 0.33);
    else if (brightness < 0.66)
        return mix(midColor, brightColor, (brightness - 0.33) / 0.33);
    else
        return mix(brightColor, vec3(1.0), (brightness - 0.66) / 0.34);
}
vec3 strobes(float time, float seed){
    float r = fract(sin(time + seed) * 43758.5453);
    return mix(vec3(0.0), vec3(1.0), step(r, 0.2));
}

#pragma glslify: export(strobes);
#pragma glslify: export(brightnessToColor);
#pragma glslify: export(palette);
#pragma glslify: export(gradient);
#pragma glslify: export(gradientRadial);
