#ifdef GL_ES
precision mediump float;
#endif

// ─── UNIFORMS ────────────────────────────────────────────────────────────────
uniform vec2      u_resolution;
uniform vec2      u_mouse;
uniform float     u_time;
uniform float     u_audio;
uniform float     u_audioBass;
uniform float     u_audioHigh;
uniform sampler2D u_spectrum;

// ─── CONSTANTES ──────────────────────────────────────────────────────────────
#define PI  3.14159265358979
#define TAU 6.28318530717958

// ─── COORDENADAS ─────────────────────────────────────────────────────────────

vec2 getUV() {
  return gl_FragCoord.xy / u_resolution;
}

vec2 getCenteredUV() {
  return (gl_FragCoord.xy * 2.0 - u_resolution) / u_resolution.y;
}

vec2 getPolarUV() {
  vec2 centered = (gl_FragCoord.xy * 2.0 - u_resolution) / u_resolution.y;
  float angle   = atan(centered.y, centered.x) / TAU + 0.5;
  float radius  = length(centered);
  return vec2(angle, radius);
}

// ─── ESPECTRO ────────────────────────────────────────────────────────────────

float getSpectrum(float band) {
  return texture2D(u_spectrum, vec2(band, 0.5)).r;
}

float getSpectrumBand(int band) {
  float t = (float(band) + 0.5) / 32.0;
  return texture2D(u_spectrum, vec2(t, 0.5)).r;
}

// ─── MATEMÁTICAS ─────────────────────────────────────────────────────────────

float safeDivide(float a, float b) {
  return a / max(abs(b), 0.0001);
}

vec2 safeDivide(vec2 a, vec2 b) {
  return a / max(abs(b), vec2(0.0001));
}

float remap(float value, float inMin, float inMax, float outMin, float outMax) {
  return outMin + (value - inMin) * (outMax - outMin) / (inMax - inMin);
}

// ─── PALETTE ─────────────────────────────────────────────────────────────────

vec3 palette(float t) {
  vec3 a = vec3(1.0, .50, .50);
  vec3 b = vec3(1.0, 1.0, 1.0);
  vec3 c = vec3(1.0, .50, 1.0);
  vec3 d = vec3(0.00, 0.10, 0.20);
  return a + b * cos(TAU * (c * t + d));
}

// ─── FUNCIONES DEL SHADER ────────────────────────────────────────────────────

vec3 waveColor(vec2 coord) {
  vec3 color = vec3(0.0);
  color += sin(coord.x * cos(u_time / 60.0) * 60.0) * cos(coord.y * cos(u_time / 10.0) * 60.0);
  color += sin(coord.y * sin(u_time / 60.0) * 60.0) * cos(coord.x * sin(u_time / 10.0) * 60.0);
  color *= sin(u_time / 10.0);
  return color;
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
void main() {
  vec2 st  = getUV();
  vec2 uv  = getCenteredUV();
  vec2 pol = getPolarUV();
    
  vec3 color = waveColor(uv);
    vec3 paleta = palette(color.y);

  gl_FragColor = vec4(color * paleta, 1.0);
}