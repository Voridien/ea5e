# EA5E 0.4.1 • test build

Install via Foundry Setup using [module.json](https://raw.githubusercontent.com/Voridien/ea5e/main/module.json). Back up your world before updating.

With EA5E Equipment enabled, Equipment & AC routes to the new manager. Disable Equipment to restore the old calculation. Keep your existing Rune Manager.

Open the d20 in token controls or run game.ea5e.open() in a script macro. All eight compendium macros now call this API. For existing world copies, a GM can use Homebrew Menu → Update hotbar macros and review the list before applying. Only scripts matching the original name and text qualify, ignoring surrounding whitespace and line endings. Modified or renamed macros stay on their old code. The updater preserves macro IDs. Restore the world backup if rolling back after converting world macros. If publishing from Git include packs/macros/000050.log along with the other pack files. It contains the updated macro records.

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
