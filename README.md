# Gully Dash

A colorful, child-friendly endless-runner prototype set in an Indian neighborhood. It uses plain HTML, CSS, JavaScript, and Canvas; no build step or package install is required.

## Run locally

Serve this folder over HTTP, then open the address in a browser:

```sh
python3 -m http.server 8000
```

Visit `http://localhost:8000`. A secure browser context is required for password hashing.

## Play

- Press **Play now**, then **Cue the chase** to watch the jailhouse escape intro.
- Use **← / →** or swipe horizontally to change lanes, **↑ / Space** or swipe up to jump, and **↓** or swipe down to slide.
- Collect coins and boosters, then spend coins on wardrobe items and original characters.
- Create a profile to save progress on the current device. Sign-up/sign-in uses a salted PBKDF2 password hash; this prototype has no server or cross-device account sync.

## Prototype integrations

Payment checkout, rewarded ads, and banner ads are clearly marked demo placeholders. No external ads are loaded and no real payments are processed. Connect a production ad or checkout provider only after adding appropriate parental consent, privacy, and child-safety protections.
