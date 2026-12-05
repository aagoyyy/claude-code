# Asset sources (free and safe for YouTube)

Note the license of every asset as you download it, then write it into the credits file. Do not use images with a personal or photographer copyright watermark.

## Archival photos
- Library of Congress (best; many items are "no known restrictions"): `python3 scripts/locsearch.py "paris 1920" "hotel crillon"` gives the pk, title, date and full image URL.
  - Download the largest file.
  - The item page is `loc.gov/item/<id>`; put it in the credits.
  - Collections that are almost always safe: Bain, Harris & Ewing, National Photo Company, Detroit Publishing.
- Wikimedia Commons: `python3 scripts/commons_cat.py cat "Victor Lustig"` / `sub <category>`.
  - The API host (commons.wikimedia.org) is usually reachable.
  - **upload.wikimedia.org often answers 429 to cloud servers, even with a polite user agent.** Do not loop retries for long: try 2–3 times with a pause, then switch sources.
- US National Archives, and pre-1930 US government works (FBI/BOI posters, mugshots): public domain.

## Moving footage
- Internet Archive / Prelinger Archives: silent films from before 1929 are public domain in the US (1928 entered the PD on 1 Jan 2024). Use the images only; drop the audio track.
- Already proven: *La Tour* (René Clair, 1928), the Eiffel Tower in close-up; *Seeing Paris* (Burton Holmes, ±1920), Paris streets, cafés, traffic; *Ménilmontant* (1926).
- Cut clips with `scripts/clipcut.sh` (12 fps, 640x460) and enter the frame counts in `CLIPN`.
- YouTube is usually blocked from cloud servers. Do not rely on it.

## Music (public domain recordings)
- United States Marine Band (a US government work): ragtime and marches, e.g. "Sun Flower Slow Drag" and "Parade of the Wooden Soldiers". Find them on archive.org.
- LoC National Jukebox recordings before 1925 via archive.org (for example "Crazy Bone Rag", 1914).
- Erik Satie, played by Rafi Simcha (Wikimedia Commons, **CC BY 3.0, credit required**): Gnossienne 1 & 3 and Gymnopédie 1. These are ideal beds for tension, calm and sad scenes.
  - If upload.wikimedia.org is blocked, look for the same recordings on archive.org.

## SFX (CC0)
- OpenGameArt.org can be reached from cloud servers. `bash scripts/oga_fetch.sh` downloads everything, then `python3 scripts/build_sfx.py dl/oga sfx` assembles the named files that `audio.py` expects.
- Packs used, all CC0:
  - Kenney: "50 RPG sound effects" (page flips, book thumps, coins, latch, door) and "Interface Sounds".
  - artisticdude: "RPG Sound Pack" (coins) and "Swishes Sound Pack".
  - Cassie-OrbitGames: "Typewriter sounds".
  - Luckius: "Various paper sound effects" (ripping, crumpling, paper).
  - OwlishMedia: "202 More Sound Effects" (Stationery, Money, Camera, Key_Lock_Door).
  - rubberduck: "100 CC0 SFX" and "#2" (bells, air whoosh, loop_machine as a projector).
  - bart: "Ticking clock". themightyglider: "Camera" (shutter).
  - StarNinjas: "Crowd shouting/speaking ambience" (lowpassed into a murmur).
  - IgnasD: "High traffic road sounds" (modern; lowpassed, low level).
- Check the license on each OGA page: the `license-name'>CC0` element.
- Avoid archive.org "sound effects" items labelled PD that are really commercial libraries (Sound Ideas, Universal, Valentino, BBC).
- Claude cannot listen to audio. Use `scripts/aud_an.py "<glob>"` to read duration, envelope and spectral centroid:
  - a short, low transient → thump or stamp;
  - a long broadband sound → tear or crumple;
  - a ~0.1 s low swish → whip.
  - Ask the user to listen and confirm the key moments.
- Sounds still missing from CC0 (ship horn, braam or stinger) fall back to the synth in `audio.py`.

## Voice-over
- ElevenLabs, the user's account. Free tier: 10,000 characters per month. A 9-minute script is about 8,400 characters, so check the quota before generating.
- The Indonesian voice proven earlier is **Fikri – Warm & Steady Storyteller** (`uzkxbhFCx9Ni2LANf1zB`), suited to documentary or historical narration. Backup: Deden Cahya (`3rL9ZxRgBgIkh4tcbrEH`).
  - Fikri is a professional voice clone, which ElevenLabs has not fully optimised for v3. Test one chapter first.
- edge-tts is usually not reachable from cloud servers.
