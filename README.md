# EA5E 0.5.0 • test build

Install via Foundry Setup using [module.json](https://raw.githubusercontent.com/Voridien/ea5e/martial-techniques-test/module.json). Back up your world before updating.

With EA5E Equipment enabled, Equipment & AC routes to the new manager. Disable Equipment to restore the old calculation. Keep your existing Rune Manager.

Open the d20 in token controls or run game.ea5e.open() in a script macro. All eight compendium macros now call this API. For existing world copies, a GM can use Homebrew Menu → Update hotbar macros and review the list before applying. Only scripts matching the original name and text qualify, ignoring surrounding whitespace and line endings. Modified or renamed macros stay on their old code. The updater preserves macro IDs. Restore the world backup if rolling back after converting world macros. If publishing from Git include packs/macros/000050.log along with the other pack files. It contains the updated macro records.

## Martial Techniques

This test branch uses the same ea5e ID as stable. Install one copy. Close Foundry and back up Data/modules/ea5e outside the modules directory. Extract the ZIP into Data/modules, restart and refresh. The test manifest tracks martial-techniques-test. Return to stable by restoring the backup or installing the main package. Before publishing a stable release, restore main in both manifest URLs.

1. Select a character and open **Homebrew Menu → Martial Techniques** or use `game.ea5e.open("martial")`. No Tidy dependency. After enabling a Style, reopen the character sheet to see the optional Martial tab on compatible Tidy layouts. The panel and sheet share Homebrew Tools appearance settings.
2. Choose two distinct maneuvers. Starting at level 1 gives zero SP. For an existing character you can enter previously earned SP at initial setup, up to level minus one and at most five. Any class can opt in. An active Signature Spell blocks Style use. Disable it through Rune Manager first. Selecting a spell later suspends these controls without deleting your pair or altering Magus AP.
3. At level up review the pair and select one benefit per unlocked rank. Review locks the choices until the next level. Switching order preserves SP. Replacing either maneuver resets SP and clears improvements. Apex is a DM agreement recorded as text. Names and flavour are optional. The actual names always appear in chat.
4. Use either maneuver alone or choose an arrow button for both in that order. Each button spends one token immediately. Pair effects only when the triggers make sense. The manager does not take an extra action, roll the weapon attack or spend Battle Master dice. Resolve action costs, including converted bonus actions, on the tracker. An attack chat shortcut opens the manager for supported native attack cards. It uses current targets and equipment, so check them before spending.
5. A pair shares one damage die. Other rolls such as Precision Attack use their own die. The SP1 bonus applies to the first applicable die in the chosen order. Each save gets its own button for each selected target. Without targets, select one before using a save button. The target owner or GM rolls. Spirit replaces Wisdom for configured PCs. Check disadvantage in the native roll dialog. Apply damage once using the weapon’s damage type and any appropriate degradation or critical modifiers.
6. Select a mastery alongside the Style to buy both together. Momentum waives the enhancement cost only in this combined use. The standalone Free button posts the ordinary effect. Enhance spends one token. The weapon must be equipped. Auto checks native mastery and falls back to standard weapon names or base item IDs. Configure lets you override a missing or incorrect mapping. Confirm eligibility for unarmed mastery yourself. Choose the attack modifier for Graze and Topple if the weapon default differs. Enhanced Topple raises DC by PB, so do not subtract PB again.
7. Tokens refill on the actor’s Short or Long Rest. Undo spend reverses the last paid token cost only. Corrections and manual recovery are under Resource corrections. Reliability reroll and Momentum temporary HP are offered on the latest eligible paid card until the next spend, configuration change, correction or rest. Temporary HP never stacks. Only one owner should operate the actor at a time.
8. Positioning, areas, duration, extra attacks, advantage on weapon attacks, secondary saves for added creatures, half damage, conditions and Apex effects are table-managed. This intentionally leaves attack timing and GM rulings flexible. The standalone die button costs nothing.

### Quick check

On a fresh level 1 Fighter with Strength 18 and PB 2, equip a longsword and choose Trip Attack and Menacing Attack. Expect 3 tokens, d6, DC 14. Select a target and use the pair. Check one damage die, two separate saves and 2 tokens left. Undo, then try the pair with Enhanced Sap. Expect 1 token left and disadvantage on the next two attacks before your next turn. Take a Short Rest. Expect 3 tokens. At level 4 with the same pair choose free enhancement under Momentum and repeat for a combined cost of 1.

## Player tools

* Skill Roll filters by skill or ability. Arrow keys move through results while searching. Enter rolls. A list modifier uses the first listed ability and normal proficiency. The right panel reflects the actual selected abilities, proficiency and situational bonus. Multiple checked abilities display the extra DC. As in the previous macro, the roll uses raw ability modifiers, skill proficiency and the entered bonus. Enter other situational or feature bonuses manually.
* Recalculate AC previews before saving. Rework mode counts each eligible skill once at full proficiency or higher and requires at least one positive ability modifier. Tolerance is excluded per the table. Monk uses Spirit plus half Harmony, rounded down. The alternate option restores the old minimum score of 10, Tolerance and full Harmony. Both modes use the highest worn armour and one shield, and exclude class defence with worn armour. Monk also requires no shield. Base is 8 without armour. Check custom gear and class exceptions manually. Applying syncs base Spirit/Harmony and their save proficiencies to Wisdom/Charisma when available. Clear AC sets flat AC to 8 and removes the old AC flags. Both preserve other AC bonus fields.
* Initiative defaults to player characters and friendly tokens, neutral tokens, then enemies, within fast and slow phases. Dexterity score sorts each phase. GM side overrides apply to that resolution. Check speed each round, previous choices are retained. Resolve after players have chosen. No automatic round advancement or action enforcement.
* The existing Rune Manager handles Magus Glyphs. Journal and third-party windows keep their own styles. EA5E skinning is limited to its own panels and chat cards.

Fresh installs correct Endurance and Revelry to Constitution and the Spiritual Attunement spelling. Previously installed world settings are preserved. The EA5E roller uses the corrected mappings independently. Review third-party skill settings manually for old worlds. If another custom configuration conflicts during first setup, installation pauses without replacing it.

## Verification

Run node --test tests/ea.test.mjs in this unpacked build with Node 24 before opening the packs in Foundry. LevelDB can compact its logs on opening, so the archive checksum test is for the shipped files only.

Target live checks on Foundry 14.363 / dnd5e 5.3.3 and 14.371 / 6.1.2. Automated tests simulate documents and UI hooks. They do not launch Foundry or validate the live database or layout.

1. Verify the six packs load and the eight macro entries open their corresponding tools. Confirm a player with an assigned character and no selected token can open Skill Roll.
2. Try Nature with Spirit and Intelligence, advantage, and a negative bonus. Check the DC note and Dice So Nice. Repeat on Tidy and standard sheets.
3. Compare AC preview with a shield equipped and removed. Confirm Clear AC affects only the selected actor and does not remove spell bonuses.
4. Use a hidden enemy, a neutral, and two PCs with adjacent Dexterity scores. Check fast/slow order, permissions and public chat.
5. Check the journal, Raise the Stakes, rune bindings, and a Plutonium-imported character with the campaign module list enabled.
