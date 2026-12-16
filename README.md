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
Seamann's office screen; the newspaper never advances automatically.
The office uses the temporary `stand_in.webp` backdrop, preloaded before the
game starts and enlarged by 10% beyond the viewport-filling scale without
stretching. The view starts centered and smoothly pans left or right with the
mouse, clamped to the image edges so no empty space is exposed. The Back button
stays fixed on screen; Back or Escape returns to level selection.
The camera pull-up bar is fixed at the bottom of the office. Entering it while
moving the pointer downward (including diagonally) plays the camera frames in
numeric filename order once at 60 fps, then shows a black camera placeholder.
The bar stays visible on that screen; leave it and enter downward again to lower
the camera, playing the animation in reverse. Both toggles play `blip3.wav` through
the SFX channel. Upward or horizontal entry and a stationary pointer do not
trigger it, and gestures during an animation are ignored. Office panning pauses
until the camera is fully lowered. Back and Escape still return to level
selection; camera feeds are not implemented yet.
Gameplay mechanics are not implemented yet.
Subscreens provide a Back button in the upper-left corner and support Escape.
Night 1's columns show panning location previews beneath the static effects.
Only Seamann is initially unlocked; other Night 1 locations are locked and their
camera previews remain stationary and centered. Unlocked previews begin panning
from the center. Unlocks are not yet saved.
