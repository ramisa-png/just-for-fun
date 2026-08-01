# 📱 iPhone 17 Pro Max — 3D Prank Website (Premium Edition)

A fun, fully front-end prank website that simulates gifting someone an
"iPhone 17 Pro Max" — complete with a 3D rotating phone (Three.js), a
Face ID unlock animation, a working fake Home Screen with 10 apps, and a
gold "Hi Gorib" message hidden on the back of the phone.

## ✨ Features
- Animated gradient background + floating particles
- Glassmorphism popup with a 3D YES button and an NO button that escapes the cursor
- Real-time rotatable 3D iPhone (Three.js) — titanium body, triple camera, Dynamic Island
- Face ID unlock animation + Dynamic Island reaction
- Flip-to-reveal gold glowing "Hi Gorib" message on the back
- Realistic Home Screen with 10 apps (status bar, dock, live clock)
- Each app opens a confirmation popup → loading bar → a unique funny message
- Confetti celebration effects
- Soft contact shadow + faint reflection under the 3D phone
- Mobile responsive, safe-area aware (notch-friendly)

## 📁 Project Structure
```
iPhone17-3D-Prank/
├── index.html      → all markup / screens
├── style.css        → all styling / animations
├── script.js        → all logic (3D scene, unlock flow, apps, confetti)
└── assets/
    ├── icons/        → (optional) custom app icon images
    ├── wallpaper/     → (optional) custom home screen wallpaper
    ├── sounds/        → (optional) click / notification sounds
    └── images/        → (optional) any other images/textures
```
> Note: the current build uses emoji + CSS/SVG for all icons and Three.js
> primitives for the 3D phone, so the `assets/` folders aren't required for
> it to run — they're just there if you want to swap in real images later.

## ▶️ Running Locally
Just open `index.html` in any modern browser. An internet connection is
required once, since Three.js and OrbitControls load from a CDN
(`cdn.jsdelivr.net`).

## 🚀 Publishing on GitHub Pages
1. Push this whole folder to a GitHub repository.
2. Go to the repo's **Settings → Pages**.
3. Under "Build and deployment", set **Source: Deploy from a branch**,
   choose your branch (e.g. `main`) and folder `/ (root)`.
4. Save — GitHub will give you a live URL in a minute or two
   (e.g. `https://yourusername.github.io/iPhone17-3D-Prank/`).

No build step, no dependencies to install — it's a static site.

## ⚠️ Note
This is a lighthearted prank site for fun between friends. Nothing here
collects data or performs any real device action.
