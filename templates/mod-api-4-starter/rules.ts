alamr.onStart(() => {
  alamr.tune("gravity", 7.5);
  const arch = alamr.spawn.group({ transform: { position: [0, 0, -4] } });
  alamr.spawn.torus({
    parent: arch,
    size: [2.2, 0.18],
    material: { color: [1, 0.35, 0], emissive: [0.8, 0.25, 0], roughness: 0.25, metalness: 0.7 },
    transform: { position: [0, 2.4, 0] },
  });
  alamr.light({ kind: "point", color: [1, 0.45, 0.1], intensity: 3.5, position: [0, 2.8, -3.5], distance: 18 });
  alamr.particles({ position: [0, 2.4, -4], count: 24, color: [1, 0.5, 0.1], speed: 1.8, spread: 1.5, size: 0.12, lifetime: 1.8 });
  alamr.zone({ position: [0, 1.5, -4], size: [4, 3, 2], trigger: true });
  alamr.ui.counter({ id: "gates", label: "Gates", value: 0 });
});

alamr.onGameEvent((ev) => {
  if (ev.name === "gateCleared") {
    alamr.score.add(1);
    alamr.ui.counter({ id: "gates", label: "Gates", value: alamr.score.get() });
    alamr.action("boostSpeed", { multiplier: 1.15 });
    alamr.audio.tone({ wave: "triangle", freq: 720, gain: 0.1, duration: 0.14 });
  }
});
