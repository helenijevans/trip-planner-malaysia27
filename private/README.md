# Edit the trip

Open `trip-source.html` in this folder and change the HTML, CSS, or JavaScript directly. This is the working source for the trip page. Future edits made by Codex should be applied here first, then rebuilt into `index.html` with the command below.

The file is readable and is ignored by Git so it does not appear in a Git-based publication of this project.

After saving, open a terminal in the project folder and run:

```sh
node build-trip.mjs
```

Enter the trip password when prompted. The script verifies the password against the current encrypted page, then updates `index.html` with your edits. It keeps the same salt so remembered access still works.

Keep `trip-source.html` private. If you deploy by uploading a folder manually, upload `index.html` only; a manual folder upload does not respect `.gitignore`.
