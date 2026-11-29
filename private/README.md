# Edit the trip

Open `index-source.html` in this folder to edit the overview. Future edits should be applied here first, then rebuilt into the protected `index.html` with `node build-index.mjs` from the project folder. Enter the overview password when prompted.

`index-gate.html` is the visible lock-screen template. It contains the banner and password form; the itinerary itself is encrypted into `index.html` by the builder. Keep both files in `private/` and never publish them.

Open `trip-source.html` in this folder and change the HTML, CSS, or JavaScript directly. This is the working source for the Borneo–Brunei trip page. Future edits made by Codex should be applied here first, then rebuilt into `borneo.html` with the command below.

The file is readable and is ignored by Git so it does not appear in a Git-based publication of this project.

After saving, open a terminal in the project folder and run:

```sh
node build-trip.mjs
```

Enter the trip password when prompted. The script verifies the password against the current encrypted trip page, then updates `borneo.html` with your edits. It keeps the same salt so remembered access still works.

For manual deployment, upload `index.html`, `media/southeast-asia-countries.svg`, `borneo.html`, and `family-planner.html`. Do not upload any files from `private/`; a manual folder upload does not respect `.gitignore`.


## Family & Friends Planner

The private family planner source is `family-source.html` in this folder. Edit it directly, then run `node build-family.mjs` from the project folder. Enter the shared family password when prompted; the script verifies it before rebuilding `family-planner.html`. Upload `family-planner.html` for sharing, and never upload `private/family-source.html`.


`password-notes.txt` contains the local page passwords and is gitignored. Keep it on this device; do not publish or commit it.
