# EA5E • Complete Suite

A Foundry v14 installer for dnd5e. There is no runtime code.

## Install

Paste [this manifest](https://raw.githubusercontent.com/Voridien/ea5e/ea5e-suite/module.json) into Setup → Add-on Modules → Install Module. Accept the missing dependencies. Core also requires 5e Custom Abilities & Skills.

Leave **EA5E • Complete Suite disabled** inside each world. Enabling it asks Foundry to activate all dependencies. Enable your preferred components separately. For session one leave Spellcraft off. Core requires Rune Manager and Custom Skills. Equipment requires Core.

## Individual manifests

If Setup skips a dependency, use its link here. Each package retains its own updater.
- [magus-rune-manager](https://raw.githubusercontent.com/Voridien/ea5e-magus-rune-manager/main/module.json)
- [ea5e](https://raw.githubusercontent.com/Voridien/ea5e/main/module.json)
- [ea5e-equipment](https://raw.githubusercontent.com/Voridien/ea5e-equipment/main/module.json)
- [ea5e-combat](https://raw.githubusercontent.com/Voridien/ea5e-combat/main/module.json)
- [ea5e-skyreach](https://raw.githubusercontent.com/Voridien/ea5e-skyreach/main/module.json)
- [ea5e-spellcraft](https://raw.githubusercontent.com/Voridien/ea5e-spellcraft/main/module.json)
- [Aetherys | Spirehold Atlas](https://raw.githubusercontent.com/Voridien/ea5e/aetherys-spirehold/module.json)
- [5e Custom Abilities & Skills](https://foundryvtt.com/packages/dnd5e-custom-skills)

## Spirehold Atlas

Enable the Atlas separately. One GM should back up the world and use Import Spirehold or Sync in the Atlas settings. Avoid Import All. The source includes GM spoilers. Journal permissions apply inside Foundry only. All package files are public.

## Test new dependency discovery

Use an isolated Foundry data directory without Spellcraft. Install [five-module starter](https://raw.githubusercontent.com/Voridien/ea5e/suite-test-five/module.json) first, then check the installed Suite is 0.1.1 and points to the regular Suite manifest. Update the Suite to 0.2.2 from Setup. Check whether Foundry offers Spellcraft and the Atlas and whether it stays disabled in your world. A fresh install alone does not prove the updater handles new packages.

## Maintenance

To add a module, add its ID, type and public manifest under relationships.requires and increment the Suite version. Routine component updates use their own manifests.
