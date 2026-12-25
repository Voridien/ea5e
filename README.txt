HOSTED INSTALLATION
Install through EA5E Complete Suite or paste this manifest into Foundry Setup:
https://raw.githubusercontent.com/Voridien/ea5e/aetherys-spirehold/module.json
Enable the Atlas in your world, then follow FIRST INSTALL from step 2.
The local ZIP instructions below refer to the original offline distribution.
Foundry Setup handles hosted package updates. Back up before syncing.

AETHERYS  /  SPIREHOLD ATLAS                                  v1.2.0
A private table module for Foundry Virtual Tabletop 13 and 14

UPGRADING FROM 1.0.0 OR 1.1.0
Back up your world and stop Foundry. Replace the aetherys-spirehold
folder in Data/modules with the one in this ZIP. Keep the old folder
outside Data/modules. Restart, enter the world as GM and choose Sync
in the Spirehold Atlas. Sync adds the new stock and descriptions on
separate pages even when you have changed a shop's original page.
The new pages follow the guide's existing access. Review any guides
you already share and use the journal sidebar if an edited page still
has its old layout. See UPDATES for details.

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

Journal entries and all four source packs start restricted to GMs.
Access changes one world journal's default between None and Observer.
Review every page first. User-specific overrides survive. Use Foundry's
Configure Ownership for individual recipients. Permissions apply only
to the current world. Keep GM material in the GM only folder. The
directory lists every location by name, so keep it private if revealing
the city gradually. Players may need to toggle their own note display.

GAZETTEER
Desk opens the campaign notes and two indexes. Highward and Deepward
each have 26 notes, covering their printed sections 1 to 26. Use Book PDF
for the complete 72-page illustrated book. The physical PDF page number
is given on each note. Search for Tallowstep, borrowed step or Sorel.
Each note separates the source summary from a suggestion for play.
The gazetteer journals and encounters are intended for the GM.

GUIDES AT THE TABLE
Each numbered guide has three pages. The first gives hours, a local
contact and their usual offerings. The second has the extended counter.
The third gives you a description to read aloud, local history and an
activity or piece of practical advice. Use the links or page sidebar.
The GM button opens a separate two-page encounter with choices, possible
outcomes and a link to the relevant setting note.
The directory's second page prices six example trips. These are snapshots
of the initial prices. Use the Market to total your current world prices.

SPIREHOLD MARKET
1. The GM can use Market in the atlas to browse the entire city.
2. Choose Access for a guide you want to reveal. Review it first. For
   example, 03 stocks travel gear, 13 arms and heavy armour, 14 field
   tools, 21 survey supplies and 22 remedies. Each guide shares its own
   stock. Keep private details in the separate GM encounter.
3. Players open Configure Settings > Aetherys | Spirehold Atlas >
   Spirehold Market > Browse the market. Refresh after a price or access
   change. Everyone sees just the world guides and pages they can read.
4. Choose a location or maximum price, or search by name or use. Click
   the location above an item to open its journal. Use + and − to set
   quantities. My list shows the selected goods across all locations.
   Coin to bring includes refundable deposits. Unpriced deals are flagged
   for confirmation. The list clears when the window closes. Pay, apply
   effects and transfer equipment at the table.

Edit the world journal's first or second page to change shop stock.
Add table rows beneath Offering, Price, Details. Keep these three column
names and use whole amounts such as 5 cinnabar, 2 slates, 1 half-seal,
2 seals 5 slates, 1 iron, 3 slates deposit, Free or Included. Other
wording is treated as a quote. Reopen or refresh the market after edits.
A changed or hidden line drops out of the basket on refresh. Special
orders and availability limits are agreed with the GM.
The price scale follows the existing city stalls. The coin conversion
follows the gazetteer. New prices, games, services and NPC scenes are
editable campaign additions. Use your own weapon and armour statistics.

PLAYER REFERENCES
Choose Home & coin for the hometown handouts and common tender.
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

A Script macro for opening the market uses this line.
game.modules.get("aetherys-spirehold").api.openMarket()

IF YOU NEED HELP
Check that you are a GM, the module is enabled and the folder contains
assets, packs, scripts and styles. A missing image usually means a renamed
or double-nested module directory. Do not unlock or wipe the source packs.
If a sync stops, inspect the warning, correct the installation and rerun
Sync. Keep a copy of any console error and your Foundry build number.

The location names, map and core setting come from the Aetherys campaign.
Additional stock, NPCs and encounters are editable suggestions. No purchased
third-party adventure material or game system is required.
This private campaign edition includes the three supplied PDFs, the
gazetteer's illustrations and new artwork of Denna at her counter.
The module uses local assets. There is no external art or API to fetch.
