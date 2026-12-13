GOAL:    A judge watching once remembers: "Shops order on WhatsApp in Urdu, by voice, by photo, and Ordexa turns
         every one into a bill a person approves." They want to see it running.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps, ~178 s (2:58).
TIME:    178 s x 30 = 5340 frames. Music: "Future Business" (Marco Margna, CC-BY 3.0), 161.5 BPM (0.3715 s/beat).
         Music clock = film clock. Sections: intro 0-12.5, build 12.5-23.25, DROP1 23.25, break 48-81,
         DROP2 81.25, break 105.5-140, DROP3 140.05, outro 163.5-176, tail to 178.
NARRATION: Chatterbox TTS (open source, MIT), built-in voice, takes chosen by Whisper round-trip score.
         Voice is the clock inside each section; the three drops are the clock between them.

LOOK:    Medium = "paper desk + highlighter + real product glass".
         paper  #F5F1E8 with 2.5% grain (SVG turbulence, static), the Ordexa logo's own cream.
         ink    #1C1F26 (logo charcoal): every word that must be read.
         flood fields (brand + subject, never gradients): WhatsApp green #25D366, marigold #FFB800,
                Ordexa indigo #5B5BF6 (the app's own primary), coral #FF4D3A (only for "wrong").
         highlighter = marigold at 55% under a word: this is how Ordexa "reads". One focus per frame.
         Display: Geist 800, 7-9% frame height, tracking -0.045em. Body Geist 500 34-44 px.
         Urdu: Noto Nastaliq Urdu, right-to-left, never mirrored.
         Wordmark: Montserrat 500, letter-spacing 0.24em (the logo's own).
         Product: real screenshots (1440x900 app) and components rebuilt at 1.6-2x with the app's real labels.
         Shadow: 0 40px 80px rgba(28,31,38,.20) + 0 8px 18px rgba(28,31,38,.10). Radius 28 px cards, 36 px bubbles.
         Vignette 0. Grain 2.5% on paper scenes only.
OBJECTS: WhatsApp bubble (green #DCF8C6 outgoing / white incoming, tail, time 9:44 pm, double ticks);
         voice-note bubble (play button, 34 bars waveform, 0:06); handwritten list photo (real);
         the Ordexa mark (O ring + blade + X) drawn as live SVG; the Approve & bill button (indigo, real label);
         a bill (W-000001, Shifa Pharmacy, 3 real lines, Rs 9,900.00); a big cursor (6% of frame).
MOTION:  enter expo.out 0.7 s; camera power2.inOut 0.9 s; exits power3.in 0.35 s (half the entrance);
         springs back.out(1.6) on pills/chips position+scale only; words stagger 0.07 s; letters 0.03 s.
         Motion blur on (render-time). Titles land and hold dead still.
SHOTS:
  0-7.4   HOOK. Real voice note plays (its own audio) inside a giant bubble on green; "This is an order."
          Flood to marigold: the real handwritten list drops in, "So is this." Flood to indigo:
          Roman Urdu bubble types itself, "And this... is an order too."
  7.4-23.25 PAIN. Bubbles multiply into a wall (12 shops); camera pulls back; a billing field types by hand;
          "Augmentin / Augmentin BD" slot-rolls; coral WRONG stamp lands on the last beat before the drop.
  23.25-33 REVEAL on DROP1: the blade slices the wall diagonally, halves fall, the O ring draws, X lands,
          ORDEXA tracks in. "So we built Ordexa." Then paper home stage + three input chips.
  33-48   TEXT. Shifa's real message at 2x; marigold highlighter sweeps "10 dabbe / 5 patte / 3 botal";
          each phrase flies into a real order line (Augmentin 625mg Tablets 10 box ...). Counter "852 medicines".
  48-60   ASK. Bot bubble with the real question (RISEK SACHET 20MG / Risek 20mg Capsules); shop replies "1";
          line resolves with a check.
  60-81.25 VOICE. Dark-green field. Waveform of the real note (noisy, jagged coral) plays its real audio,
          then cleans to smooth mint; Urdu heard text writes right-to-left; chips match to products.
  81.25-90 NUMBER on DROP2: 17.6% -> 70.6% whole orders correct, real street recordings.
  90-105.5 PHOTO. Real list; scan bar; five lines highlighted; morph into the real order screen.
  105.5-124 ERP. Flight across the real app screens: New bill (offline), Products & stock, Customers, Reports.
          "Prices and stock come from the ERP. Never from the AI."
  124-140.05 APPROVE. "The AI proposes. A person approves." Cursor travels to Approve & bill; click ON 140.05.
  140.05-163.5 PAYOFF on DROP3: zoom through the button: bill assembles (W-000001 Rs 9,900.00), stock ticks,
          ledger line, PDF bubble lands in WhatsApp with blue ticks. Then recap: text + voice + photo -> bill.
  163.5-178 END. Mark built from the blade; ORDEXA wordmark; line "WhatsApp orders, turned into bills."
          languages row; holds 3 s; music tail.
BANNED:  dark navy void with floating cards; glow, bloom, particles, lens flares; purple/blue mesh gradients;
         glass cards; cream+serif+mono-label look; three cards in a row; KPI grids; titles that drift after landing;
         every element fading+sliding up; corner labels/HUD; logo docked in a corner; product UI tilted in 3D;
         invented numbers or screens (every number above is from the app's database or our benchmark).
QA:      frames 0.2, 3.5, 5.5, 15, 23.4, 26, 40, 52, 66, 84, 95, 112, 136, 140.2, 146, 155, 170, 177.
