# Electronic Mail - Flat ZIP Prototype

This version uses a mostly flat folder structure to make the main files easy to find and edit.

## Files
- `index.html` - Welcome / visitor name entry
- `menu.html` - Main mailbox menu and clickable decorative items
- `preface.html` - Introductory note
- `collection.html` - Local progress collection
- `mail.html` - Comic/message reader
- `style.css` - All visual styling
- `script.js` - Small interactions and local progress
- `images/`, `music/`, `sounds/` - Put your media files in these folders

## Try it
Open `index.html` in a browser. For best results, upload the folder to a GitHub repository and enable GitHub Pages.

## Important limitations
- This is a front-end prototype. Visitor name and opened-message progress are stored in the current browser using `localStorage`.
- It does not yet record visitors centrally or share progress across devices. Firebase or another backend can be connected later.
- The comic area is a placeholder. The three-page Previous/Next controls currently demonstrate navigation state; add your comic images/GIFs when ready.
- Music and sound folders are empty placeholders. No autoplay audio is included.
- The menu layout is a starting point, not the final art direction.
