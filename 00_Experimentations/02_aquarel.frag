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

float safeTan(float x) {
  return sin(x) / max(abs(cos(x)), 0.0001);
}

// Pseudoaleatorio 2D — devuelve [0, 1]
float random(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// Pseudoaleatorio 1D — devuelve [0, 1]
float random(float x) {
  return fract(sin(x * 127.1) * 43758.5453);
}
// ─── PALETTE ─────────────────────────────────────────────────────────────────

vec3 palette(float t) {
  vec3 a = vec3(1., 1., 1.);
  vec3 b = vec3(1., 1., 1.);
  vec3 c = vec3(0.75, 0.75, 0.75);
  vec3 d = vec3(0.20, 1.0, 0.5);
  return a + b * cos(TAU * (c * t + d));
}

// ─── FUNCIONES DEL SHADER ────────────────────────────────────────────────────

vec3 waveDistort(vec2 coord) {
        float r = random(coord + (u_time * 0.25));

  vec3 color = vec3(0.0);

  for(int n = 0; n < 4; n++) {
    float i = float(n);

    coord += vec2(
      cos(coord.x  + u_time * 0.25) * cos(coord.y  + u_time * 0.25),
      safeTan(coord.x) * sin(i)
    );

    for(int m = 0; m < 2; m += 2) {
      float j = float(m);
      coord += vec2(
        sin(coord.x) * cos(coord.y) * r,
        safeTan(coord.y) * sin(j) 
      );
      float val = sin(coord.x + coord.y) - 0.5;
      color += vec3(val);
    }

    float val2 = sin(coord.x + coord.y) - 0.5;
    color += vec3(val2);
  }

  return color / 18.0 * 10.0;
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
void main() {
  vec2 st  = getUV();
  vec2 uv  = getCenteredUV();
  vec2 pol = getPolarUV();

  vec3 bw    = waveDistort(uv);
  vec3 color = palette(bw.r);
  color     *= bw;

  gl_FragColor = vec4(color, 1.0);
}