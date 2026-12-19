// FSRS-4.5 (기본 가중치) — 카드마다 기억 안정도(S, 일)와 난이도(D, 1~10)를 추적해
// 기억률이 92%로 떨어지는 시점에 다음 복습을 잡는다. (망각곡선 단계를 다 오른 카드에만 쓰임)
window.FSRS = (() => {
  const w = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
  const DECAY = -0.5, FACTOR = 19 / 81, RETENTION = 0.92;
  const clampD = d => Math.min(10, Math.max(1, d));

  // grade: 1 틀림, 2 어렵게 맞춤, 3 맞춤, 4 쉽게 맞춤
  const initS = g => w[g - 1];
  const initD = g => clampD(w[4] - (g - 3) * w[5]);
  const R = (t, s) => Math.pow(1 + FACTOR * t / s, DECAY);
  const nextD = (d, g) => clampD(w[7] * initD(4) + (1 - w[7]) * (d - w[6] * (g - 3)));
  const succS = (d, s, r, g) =>
    s * (1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) * (Math.exp(w[10] * (1 - r)) - 1) * (g === 2 ? w[15] : 1) * (g === 4 ? w[16] : 1));
  const failS = (d, s, r) =>
    Math.min(s, w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp(w[14] * (1 - r)));
  const interval = s => Math.min(365, Math.max(1, Math.round(s / FACTOR * (Math.pow(RETENTION, 1 / DECAY) - 1))));

  return { initS, initD, R, nextD, succS, failS, interval, RETENTION };
})();
