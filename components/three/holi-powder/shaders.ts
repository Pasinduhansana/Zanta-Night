/**
 * GPU-driven powder simulation. All motion is evaluated analytically from a
 * single timeline uniform — no per-frame CPU particle updates, no state churn.
 */

export const vertexShader = /* glsl */ `
  attribute vec3 aOrigin;
  attribute vec3 aVelocity;
  attribute vec3 aColor;
  attribute vec4 aSeed;
  attribute float aSize;
  attribute float aAlpha;
  attribute float aDelay;
  attribute float aLife;

  uniform float uTime;
  uniform float uGravity;
  uniform float uDrag;
  uniform float uTurbulence;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vAge;
  varying vec4 vSeed;
  varying float vDepth;

  void main() {
    float age = uTime - aDelay;
    float t = max(age, 0.0);

    // velocity with exponential air drag (v0 * (1 - e^-kt) / k)
    float k = max(uDrag, 0.001);
    float damp = (1.0 - exp(-k * t)) / k;
    vec3 pos = aOrigin + aVelocity * damp;

    // gentle settling — powder is light, gravity is weak against drag
    pos.y -= 0.5 * uGravity * t * t;

    // layered swirl: each particle follows its own turbulence field
    float swirl = uTurbulence * (0.3 + 0.7 * min(t, 1.6));
    pos.x += sin(aSeed.x * 17.0 + t * 1.9 + aSeed.z * 6.2831) * swirl;
    pos.y += cos(aSeed.y * 13.0 + t * 1.4 + aSeed.w * 6.2831) * swirl * 0.8;
    pos.z += sin(aSeed.z * 11.0 + t * 2.3 + aSeed.x * 4.0) * swirl * 0.6;

    // dispersion: clouds bloom outward as they age
    float grow = 1.0 + 0.85 * t + 0.22 * t * t * (0.5 + aSeed.w);

    // billboard quad, rotated per particle, sized in view space
    float angle = aSeed.x * 6.2831 + t * (aSeed.z - 0.5) * 1.1;
    float c = cos(angle);
    float s = sin(angle);
    vec2 quad = vec2(position.x * c - position.y * s, position.x * s + position.y * c);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    mv.xy += quad * aSize * grow;
    gl_Position = projectionMatrix * mv;

    vUv = uv;
    vColor = aColor;
    vSeed = aSeed;
    vAge = age;
    vDepth = -mv.z;

    float fadeIn = smoothstep(0.0, 0.14, age);
    float fadeOut = 1.0 - smoothstep(aLife * 0.32, aLife, age);
    vAlpha = aAlpha * fadeIn * fadeOut * uOpacity;

    if (age < 0.0 || age > aLife) {
      vAlpha = 0.0;
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    }
  }
`;

export const fragmentShader = /* glsl */ `
  uniform sampler2D uPowder;
  uniform sampler2D uGrain;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vAge;
  varying vec4 vSeed;
  varying float vDepth;

  void main() {
    if (vAlpha <= 0.002) discard;

    float puff = texture2D(uPowder, vUv).a;
    float grain = texture2D(
      uGrain,
      vUv * 2.6 + vSeed.xy * 3.0 + vec2(vAge * 0.12, -vAge * 0.09)
    ).r;

    float alpha = puff * mix(0.72, 1.0, grain) * vAlpha;
    if (alpha < 0.006) discard;

    // volumetric puff shading — lit core, soft scattered rim
    vec2 d = vUv * 2.0 - 1.0;
    float dist = length(d);
    vec3 normal = normalize(vec3(d, 0.75));
    vec3 lightDir = normalize(vec3(-0.45, 0.65, 0.6));
    float lambert = 0.55 + 0.45 * clamp(dot(normal, lightDir), 0.0, 1.0);
    float core = pow(clamp(1.0 - dist, 0.0, 1.0), 2.4);
    float scatter = pow(clamp(dist, 0.0, 1.0), 1.6) * (0.35 + 0.25 * vSeed.y);

    vec3 color = vColor * lambert + core * 0.16 + vColor * scatter * 0.18;

    // near puffs stay crisp and bright; distant grains fade into the stage
    float depthFade = smoothstep(7.0, 15.0, vDepth);
    float nearBoost = 1.0 - smoothstep(6.0, 12.0, vDepth);
    color *= 1.0 + nearBoost * 0.16;
    color = mix(color, vec3(0.035, 0.03, 0.04), depthFade * 0.45);
    alpha *= 1.0 - depthFade * 0.38;

    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;
