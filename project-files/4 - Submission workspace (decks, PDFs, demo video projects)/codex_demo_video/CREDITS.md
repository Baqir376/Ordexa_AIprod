# Credits for codex_demo_video.mp4

- **Music:** "Future Business" by Marco Margna, licensed CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/).
  Source: https://www.jamendo.com/track/1128518 (found via Openverse). Used unchanged except for volume ducking under the voice
  and a fade at the end.
- **Urdu voice note (voice scene):** a real Urdu speaker from the UrduSpeech dataset (ASLP-lab, Hugging Face
  `ASLP-lab/UrduSpeech`, CC BY 4.0), clip CS_SPEAKER_002_COMEDYSHOW_0046 ("کچھ دوائیں ہیں یا fitness ہے کیا ہے؟").
  It was played through Ordexa's real WhatsApp flow on the demo business; the transcript, the "question, not an order"
  result and the bot's reply shown on screen are what Ordexa actually produced.
- **Narration:** generated locally with Chatterbox TTS by Resemble AI (open source, MIT licence,
  https://github.com/resemble-ai/chatterbox), one fixed voice reference and one set of settings for every line. Takes chosen
  by transcribing each back with Whisper and by speaker similarity and pitch match to the reference.
- **Sound effects:** Pixabay Content License (bundled with the HyperFrames media skill).
- **Fonts:** Geist and Geist Mono (Vercel, SIL OFL), Noto Nastaliq Urdu (Google, SIL OFL), Montserrat (SIL OFL).
- **Made with:** HyperFrames (HTML + GSAP rendered to video).
- **Product footage:** screenshots and data from the Ordexa app's demo business (real bills W-000001 and W-000002, real
  catalogue of 852 medicines, the handwritten-list photo from the sample inputs).
- **Numbers:** 17.6% → 70.6% whole orders and 35.8% → 80.6% items read right are from Ordexa's voice benchmark:
  34 spoken medicine orders mixed with real recorded street noise (Microsoft MS-SNSD: traffic, bus, babble, cafe),
  `backend/evals/voice/README.md`.

Suggested credit line for the video description:
> Music: "Future Business" by Marco Margna (CC BY 3.0). Urdu voice clip: UrduSpeech dataset (CC BY 4.0).
> Narration: Chatterbox TTS (Resemble AI, open source).
