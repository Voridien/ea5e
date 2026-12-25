HOSTED INSTALLATION
Install through EA5E Complete Suite or paste this manifest into Foundry Setup:
https://raw.githubusercontent.com/Voridien/ea5e/aetherys-spirehold/module.json
Enable the Atlas in your world, then follow FIRST INSTALL from step 2.
The local ZIP instructions below refer to the original offline distribution.
Foundry Setup handles hosted package updates. Back up before syncing.

AETHERYS  /  SPIREHOLD ATLAS                                  v1.1.0
A private table module for Foundry Virtual Tabletop 13 and 14

UPGRADING FROM 1.0.0
Back up your world and stop Foundry. Replace the aetherys-spirehold
folder in Data/modules with the one in this ZIP. Keep the old folder
outside Data/modules. Restart, enter the world as GM and choose Sync
in the Spirehold Atlas. This adds the two reference journals to your
existing atlas. See UPDATES for details.

FIRST INSTALL
1. Back up your world. Shut down the Foundry server. Extract the ZIP
   inside the user data folder's Data/modules directory. Check the path
   Data/modules/aetherys-spirehold/module.json
   Avoid an extra nested folder. This local release has no hosted manifest.
2. Start Foundry and enter your world as GM. Open Manage Modules, enable
   Aetherys | Spirehold Atlas and save. Let the world reload.
3. Choose Import Spirehold in the GM window. One GM should import at a
   time. It also opens from Configure Settings > Aetherys | Spirehold
   Atlas > Open Spirehold. Use this importer once per world. Import All
   in a compendium is unnecessary and can leave unlinked copies.
4. Choose View map. This views the new scene locally. Activate the scene
   yourself when the group is ready. Select the Journal Notes layer and
   enable the note display toggle to keep the pins visible. Double-click
   a numbered note to open the location. Pin 03 is the Grand Market.

AT THE TABLE
Search any part of a shop name, keeper or offering. Try "potion",
"instrument", "breakfast" or "Bessa". Reopen the window after editing a
page to refresh the search. Pin navigates to a location, Guide opens
the editable city journal and GM opens its separate private encounter.
Directory lists all addresses. Signup opens One Iron Each with six pages,
including a working copy of the company register.

Journal entries and all three source packs start restricted to GMs.
Access changes one world journal's default between None and Observer.
Review every page first. User-specific overrides survive. Use Foundry's
Configure Ownership for individual recipients. Permissions apply only
to the current world. Keep GM material in the GM only folder. The
directory lists every location by name, so keep it private if revealing
the city gradually. Players may need to toggle their own note display.

PLAYER REFERENCES
Choose Languages or Armour in the atlas, or look under Aetherys • Player
references in your world journals. Choose PDF to open the original layout.
Use Access beside each handout to share it independently. This shares the
whole journal including its PDF and any pages you add.

Languages covers everyday and rare languages, Vaeric, specialist writing
and the exploration notes for Ilyrion and Axial Script. Armour contains
the EA5E playtest 0.3 rules and a linked directory of all 20 minor feats.
Try searching the atlas for "Vaeric", "Bastion" or three armour letters
in any order. HML and LMH both find Man-at-Arms. Apply feat effects on
character sheets manually.

EDITING AND EXPANSION
Make edits in your world journals. Use the Journal Notes layer
to move markers. Drag an additional world journal onto the scene to add
your own location. Custom notes stay on the map independently of the
numbered catalogue. Prices, stock, rolls and transactions are narrative
references. The module never adjusts an actor's inventory or purse.

UPDATES
Back up the world and keep a copy of the previous module. With Foundry
shut down, replace the entire aetherys-spirehold folder with the new one.
Do not merge old and new database files. Keep the same folder name.
Start the world and choose Sync. Sync reads the installed packs locally.
There is no online update check. Existing pins, user pages, journal
names and permissions remain. A locally edited page wins in full.
Compare against the matching compendium page to merge new text by hand.
Use Repair missing only if you also want deleted atlas material back.
Replacing a deleted scene restores its original layout and cannot restore
custom pins that were deleted with it.

Export downloads a JSON review copy of the main guide pages and current
numbered pin coordinates. It includes unrevealed guides. Check for your own
notes before giving it to a collaborator. It excludes GM entries, extra
pages, player references, actors, personal settings and user-created pins.
Keep a separate world backup for restores. Leave the module installed
so Foundry can load the city background, icons and original PDFs.

OPTIONAL SHORTCUT
A GM Script macro can reopen the atlas with this line.
game.modules.get("aetherys-spirehold").api.open()

IF YOU NEED HELP
Check that you are a GM, the module is enabled and the folder contains
assets, packs, scripts and styles. A missing image usually means a renamed
or double-nested module directory. Do not unlock or wipe the source packs.
If a sync stops, inspect the warning, correct the installation and rerun
Sync. Keep a copy of any console error and your Foundry build number.

The location names, map and core setting come from the Aetherys campaign.
Additional stock, NPCs and encounters are editable suggestions. No purchased
third-party adventure material or game system is required.
The two supplied handouts are included for your private campaign.
