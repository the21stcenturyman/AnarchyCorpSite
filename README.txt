ANARCHY CORP SITE — HOW THIS IS ORGANIZED
==========================================

Good news: you will almost never need to open the "code" folders.
Everything you'd want to change day-to-day lives in one folder:

    content/

That's it. Open the file for whatever you want to change, edit it,
save it, upload it. Nothing else needs to be touched.


WHERE TO GO FOR WHAT
---------------------
Want to...                              Edit this file...
----------------------------------      ------------------------------
Add/remove/rename an ART image          content/media-art.js
Add/remove/rename a PHOTO               content/media-photos.js
Add/remove/rename an ANIMATED GIF       content/media-gifs.js
Add/remove/rename a VIDEO               content/media-video.js
Add/remove/rename a SONG (music)        content/media-songs.js
Add/remove/rename a misc STUFF file     content/media-stuff.js
Add/remove a BLINKIE (Recycle Bin)      content/media-blinkies.js
Add/remove a STAMP (Recycle Bin)        content/media-stamps.js
Change a NOTE in the Notes app          content/notes.js
Change the about.exe questions/logs     content/about-content.js
Change a social/contact LINK            content/links.js
Change site branding images             content/links.js

Every one of those files has its own instructions written at the top
in plain English — open the file and read the comment block before
the actual list.


HOW A MEDIA FILE LOOKS (example from media-gifs.js)
----------------------------------------------------
    window.AC_MEDIA_GIFS = [
      { url: "https://example.com/Fly.gif", name: "Fly.gif" },
      { url: "https://example.com/Test.gif", name: "Test.gif" }
    ];

To ADD something: copy one whole line (the part starting with `{` and
ending with `},`), paste it on its own new line, then change the
"url" (where the file actually lives on the web) and "name" (what
shows on the site).

To REMOVE something: delete its whole line.

To RENAME something: only change the text inside the "name" quotes.

That's the entire pattern — every content file works the same way.


WHAT NOT TO TOUCH (unless you're comfortable with code)
---------------------------------------------------------
css/       — the Windows-98 look. Split into numbered files
             (01, 02, 03...) that load in that exact order. Don't
             reorder them or the colors/theme will come out wrong.
js/        — the code that makes windows open, the media player
             work, etc. Split one file per app so a given feature is
             easy to find, but you shouldn't need to edit these to
             add content.
desktop.html, index.html, about.html
           — the three pages of the site. Only edit these if you want
             to add a brand-new app icon/window, change page titles,
             or similar structural changes.


A NOTE ON SPEED / SLOW NETWORKS
---------------------------------
- Images and the file browser's thumbnails only load as you scroll to
  them (this was already true in the previous version and is kept).
- The entry/"POWER ON" screen now quietly loads the desktop page in
  the background while you look at it, so clicking POWER ON feels
  instant even on a slow connection.
- The site tells the browser to open a connection to the media server
  early (before it's actually needed), which shaves time off the very
  first image/song load.
- The Media Player now shows "LOADING" then, if a track is taking a
  while, "STILL LOADING… (slow connection)" instead of looking frozen
  or broken.
- .htaccess (if your host supports it) now asks browsers to cache
  images/audio/css/js for a while, so repeat visits are much faster.

None of this changes how the site looks. The Windows 98 theme is
exactly the same as before.


HOSTING NOTE (carried over from the previous build)
------------------------------------------------------
The music/media player uses plain HTML5 <audio> — no Flash or special
plugins needed. For reliable playback and seeking, whatever host
serves your MP3/image/video files should send:
    Content-Type: audio/mpeg   (for mp3 files)
    Accept-Ranges: bytes
The included .htaccess sets the right content types if your host runs
Apache. If a media host doesn't support HTTPS, blocks cross-origin
requests, or sends the wrong content type, the browser can refuse to
play that file — that's a hosting condition, not something this code
can work around.
