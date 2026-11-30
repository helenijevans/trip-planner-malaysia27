# Edit the trip

Open `index-source.html` in this folder to edit the overview. Future edits should be applied here first, then rebuilt into the protected `index.html` with `node build-index.mjs` from the project folder. Enter the overview password when prompted.

The overview's people filter uses `data-people` on travel cards and itinerary stages. Use lowercase names separated by spaces, such as `data-people="helen jane"`. Itinerary stages without `data-people` remain visible for everyone until participants are assigned.

`index-gate.html` is the visible lock-screen template. It contains the banner and password form; the itinerary itself is encrypted into `index.html` by the builder. Keep both files in `private/` and never publish them.

Open `trip-source.html` in this folder and change the HTML, CSS, or JavaScript directly. This is the working source for the Borneo–Brunei trip page. Future edits made by Codex should be applied here first, then rebuilt into `borneo.html` with the command below.

The file is readable and is ignored by Git so it does not appear in a Git-based publication of this project.

After saving, open a terminal in the project folder and run:

```sh
node build-trip.mjs
```

Enter the trip password when prompted. The script verifies the password against the current encrypted trip page, then updates `borneo.html` with your edits. It keeps the same salt so remembered access still works.

For manual deployment, upload `index.html`, `media/southeast-asia-countries.svg`, `borneo.html`, `family-planner.html`, and `todo.html`. Do not upload any files from `private/`; a manual folder upload does not respect `.gitignore`.


## Family & Friends Planner

The private family planner source is `family-source.html` in this folder. Edit it directly, then run `node build-family.mjs` from the project folder. Enter the shared family password when prompted; the script verifies it before rebuilding `family-planner.html`. Upload `family-planner.html` for sharing, and never upload `private/family-source.html`.


`password-notes.txt` contains the local page passwords and is gitignored. Keep it on this device; do not publish or commit it.

## Private To-Do List

Edit `todo-source.html` for the personal checklist, then run `node build-todo.mjs` from the project folder. Enter its separate password when prompted. The builder creates or updates the encrypted `todo.html` page. Checklist ticks use the same browser storage keys as the former overview checklist, so saved ticks carry over on the same browser and site origin. Upload `todo.html` alongside the other published pages; never upload `todo-source.html` or `todo-gate.html`.

The Borneo task groups in `todo.html` are generated from `trip-source.html` when `build-todo.mjs` runs. After changing Borneo checklist items, rebuild both `borneo.html` and `todo.html`. Their ticks share the `borneo2027` browser storage key.
