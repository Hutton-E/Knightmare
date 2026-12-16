# Knightmare

A Five Nights at Freddy's inspired game built from scratch using TypeScript and the HTML5 Canvas API.

The game renders at a fixed 1280 x 720 resolution and scales to fit the browser
window without stretching or cropping. Black bars fill any remaining space.
The options screen provides master and per-channel sound controls, saved in the
browser. Its buttons support mouse and touch; the warning screen still requires
a keyboard to continue.

Start opens a placeholder save selection screen with three slots. Save files and
progress persistence are not implemented yet. Selecting a slot opens a level
selection placeholder with five night tabs and four columns per night.
Clicking Seamann on Night 1 opens the custom newspaper with a fade-in and slow
zoom. The slightly tilted newspaper fills the game viewport, cropping its edges
without stretching. After five seconds, "Press any button to continue" appears
as black text without a background. Press any keyboard key or click the text to open
Seamann's Coming Soon screen;
the newspaper never advances automatically. Gameplay is not
implemented yet.
Subscreens provide a Back button in the upper-left corner and support Escape.
Night 1's columns show panning location previews beneath the static effects.
Only Seamann is initially unlocked; other Night 1 locations are locked and their
camera previews remain stationary and centered. Unlocked previews begin panning
from the center. Unlocks are not yet saved.
