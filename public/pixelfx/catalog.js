export const catalog = Object.freeze({
  reward: [
    "ui/confetti", "ui/level-up", "ui/coin-collect", "pickups/chest-open",
    "pickups/power-star", "pickups/xp-orb", "pickups/heart-pickup", "holy/sunburst",
    "holy/blessing", "spawn/coin-drop",
  ],
  discovery: [
    "pickups/coin-spin", "pickups/gem-spin", "pickups/crystal-shard", "pickups/key-glint",
    "pickups/potion", "pickups/loot-beam", "arcane/rune-circle", "arcane/arcane-orb",
    "ice/ice-crystal", "spawn/egg-hatch",
  ],
  focus: [
    "ui/countdown", "holy/halo", "holy/divine-shield", "holy/heal",
    "holy/heal-aoe", "arcane/spell-charge", "arcane/magic-circle-cast", "scifi/energy-core",
    "scifi/scanner", "scifi/hologram",
  ],
  calm: [
    "water/bubbles", "water/drip", "water/fountain", "water/rain-splash",
    "water/splash", "water/water-orb", "weather/cherry-blossoms", "weather/falling-leaves",
    "weather/fireflies", "weather/shooting-stars",
  ],
  travel: [
    "arcane/blink-in", "arcane/blink-out", "arcane/portal", "spawn/poof",
    "spawn/respawn-beam", "spawn/spawn-portal", "spawn/summon-rise", "scifi/teleporter-pad",
    "scifi/warp-in", "scifi/warp-out",
  ],
});

export const effectIds = Object.freeze(Object.values(catalog).flat());
export function loadEffect(id) {
  if (!effectIds.includes(id)) throw new RangeError("Unknown PixelFX effect");
  return import(`./src/fx/${id}.js`);
}
