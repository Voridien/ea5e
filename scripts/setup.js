Hooks.once("init", () => {
  game.settings.register("ea5e", "customSkillsInstalled", {
    name: "EA5E Custom Skills Installed",
    scope: "world",
    config: false,
    type: Boolean,
    default: false
  });
});

Hooks.once("ready", async () => {
  if (!game.user.isGM) return;
  if (!game.modules.get("dnd5e-custom-skills")?.active) return;

  const installed = game.settings.get("ea5e", "customSkillsInstalled");
  if (installed) return;

  const response = await fetch("modules/ea5e/data/custom-skills-settings.json");
  const settings = await response.json();

  await game.settings.set("dnd5e-custom-skills", "settings", settings);
  await game.settings.set("ea5e", "customSkillsInstalled", true);

  ui.notifications.info(
    "EA5E custom abilities and skills configuration installed. Please refresh Foundry before importing EA5E actors."
  );
});