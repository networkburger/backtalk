# Backtalk

A ten-pad soundboard that runs entirely in the browser. No build step, accounts, analytics or runtime network dependencies.

## Play and record

Tap a pad to play. It plays when you lift your finger. Tap again to restart the sound, or tap other pads to layer sounds. **Stop all** silences the board.

Press and hold a pad to open its editor, where you can rename it or choose **Record again** and allow microphone access. The waveform area shows the recording as it builds up. Choose **Stop recording** to finish, or **Cancel** to keep the previous sound. Recording stops automatically after 30 seconds. Drag the two handles to select a region, then preview it, edit the name and save. Only the selected audio is kept. Discarding a take leaves the saved sound unchanged.

Hold a pad to rename or trim its sound. In Settings (the gear), export a backup before replacing favourites. Import asks for confirmation and replaces the entire board.

## Run locally

From this directory, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://localhost:8000/). Microphone access and offline installation require HTTPS or localhost. Opening the HTML file directly won't work.

## Deploy to GitHub Pages

1. Put the site files in the root of a GitHub repository. Include the hidden `.nojekyll` file. Keep personal backups out of the repository.
2. In **Settings → Pages**, choose **Deploy from a branch**, the branch containing these files and **/ (root)**. Save.
3. Open the published HTTPS address. The relative URLs support a project path such as `/backtalk/`.
4. For later releases, update the cache version in [sw.js](sw.js) and the Settings version in [index.html](index.html) together. Close all open copies and reopen online to activate the update.

## Install and back up

On iPhone or iPad, open the site in Safari and choose **Share → Add to Home Screen**. On Android, use **Install app** or **Add to Home screen** in Chrome. Launch from the home screen while online and check for **Ready to play offline** in Settings. Grant microphone access on the first recording.

Recordings and names live in IndexedDB on this device. Browser profiles and home-screen installations can have separate storage. Make recordings in the installed app or use **Settings → Export** and **Import** to move them. Clearing site data, uninstalling or storage pressure can remove local recordings. Backups contain the actual audio in an unencrypted JSON file. Keep them private.

The starter sounds are generated in [sounds.js](sounds.js). The local DM Sans font is distributed under the [SIL Open Font License](FONT-LICENSE.txt).

## Checks

Run `node --test tests/*.mjs` with Node 22.12+ for audio and backup checks. On a device, try rapid taps, simultaneous pads, recording, cancelling a replacement, both trim handles, backup restoration and an offline relaunch.
