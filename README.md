# CONVERGE 2026, the retro poster wall

    npm install
    npm run dev      # open the address it prints
    npm run build    # finished site lands in dist/

## Where things are

- `src/content.js`      every word, date, link, phone number and name
- `src/plan.js`         the wall: which poster sits where, and how the camera flies
- `src/layout.js`       phones: reads how tall each text panel is, so lettering, drawings and text never overlap
- `src/world/inks.js`   the ten ink colours
- `src/world/print.js`  the print look (halftone, outlines, paper)
- `src/world/props/`    the drawings: opening television, machines, carnival, crew, photos, phone
- `src/ui/`             text, the Register ticket, the mini map, and `LiveMap.jsx` (the Google map on the paper map; the building is `mapId` in `content.js`)
- `public/`             crew portraits, last year's photos, logos, and the opening monitor (`tv/`, rendered in Blender)

Crew portraits, photos, logos and event details come from IEEE-CS-IEM/CONVERGE-2k26 (MIT).
Lettering is based on Chango, text is set in Caprasimo and Jost (all SIL Open Font License).
