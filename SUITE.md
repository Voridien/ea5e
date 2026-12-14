# EA5E suite • test release

Back up your test world, the three module folders and any edited compendiums. Stop Foundry. Move the old folders outside Data/modules, then extract all three folders directly into Data/modules. Keep 5e Custom Abilities & Skills enabled. Restart and refresh each client. Existing hotbar commands, item flags and rune bindings remain in place. The manifests still reference the original upstream repositories. Avoid automatic updates until these changes are published.

## Appearance

Open Appearance from Homebrew Menu, Equipment or Rune Manager. Select a scope, choose a palette and adjust colours with the browser colour picker. Browse uses Foundry file permissions. Background images can be covered, contained or tiled. Lower panel opacity to see more background. Save commits the preview. Closing discards it. Inherit default clears the selected override immediately. The precedence is character, personal module, personal suite, GM world default, built-in colours. Character appearance and doll art are shared actor properties. A JSON export contains settings and image paths only. Import it and Save to apply.

Use Artwork in Equipment to use a character portrait or different image. Adjust position, opacity and zoom with the dialog moved beside the equipment panel. A transparent portrait works best. This does not modify token or character sheet images.

## Called shots

Target exactly one token before opening a standard D&D 5e attack dialog. Standard Attack is the default. Choose a location before rolling. The module adds a penalty term to the attack and displays the on-failed-save note on its chat card. The local comparison is an EA5E readout using the target's current AC when chat renders. If another tool displays ordinary AC or automates damage, the GM should check the EA5E result separately. It does not rewrite the target actor, automate saves or force other modules to use local AC.

In Configure Settings → EA5E Equipment, the GM can disable inline integration or reveal local AC to players. If a roll skips the prompt or uses a replacement dialog, the manual Called shot button remains available. Check the roll formula before using the manual tool so the penalty is applied once. Rolls covering multiple targets or a batch of attacks should use the manual workflow.

## Smoke tests

Verify with a test world on 14.363 / 5.3.3 and 14.371 / 6.1.2. Try an ordinary attack, then a called shot with advantage and an existing situational bonus. Confirm a single penalty and compare the chat display as GM and player. Check a spell attack, a saving-throw-only spell, cancellation, a hidden roll, and a target switch. Check the palette on all three panels and after a reload. These are live checks to perform. Included automated tests use mocks, not a running Foundry installation.
