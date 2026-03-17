const float PI = 3.14159265359;

// Funciones de movimiento en ondas
float senoidal(float x) { return (1. + sin(x * PI)) / 2.; }
float rampa(float x) { return fract(x); }
float dentada(float x) { return 1. - fract(x); }
float cuadrada(float x) { return step(0.5, fract(x)); }
float triangular(float x) {
    x = abs(x);
    return abs((x - 2. * floor(x/2.)) - 1.);
}

#pragma glslify: export(senoidal);
#pragma glslify: export(rampa);
#pragma glslify: export(dentada);
#pragma glslify: export(cuadrada);
#pragma glslify: export(triangular);
