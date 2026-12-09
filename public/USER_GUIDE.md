# KayBiTapps User Guide for International Students

Welcome to **KayBiTapps**, a multiplatform learning companion for **63 KayBiT build-along software engineering tutorials**. This guide explains how to browse projects, switch between **29 internationalization languages** while keeping terminal commands intact, listen to tutorials using **native Text-to-Speech (TTS)** with background audio support, and run each project safely on your own computer.

---

## 1. Quick Start Overview

1. **Choose your language** from the language selector bar at the top of the workspace (or inside this User Guide modal).
2. **Search or pick a project** from the 63-project index in the left sidebar (or tap **Browse Projects** on mobile).
3. **Follow the 4-step Learning Path** for your chosen project:
   - *Set the goal* — review the core project capabilities.
   - *Explore the starter* — inspect the linked `README.md`, `USER_GUIDE.md`, `server.ts`, or `index.html`.
   - *Build one slice* — implement and verify one small feature at a time.
   - *Run and check* — launch locally and run verification checks.
4. **Copy commands verbatim** using the **Copy** button on any code block, and paste them into PowerShell or your terminal.

---

## 2. Supported Internationalization Languages (29 + English)

KayBiTapps translates tutorial prose, headings, learning steps, study tips, and this User Guide into **29 internationalization languages**:

- **European & Americas**: French, German, Italian, Spanish, Portuguese, Turkish, Russian
- **African Languages**: Swahili, Twi (Akan), Hausa, Yoruba, Igbo
- **East & Southeast Asian**: Chinese, Japanese, Korean, Vietnamese, Indonesian, Tagalog, Thai, Javanese
- **South Asian**: Hindi, Marathi, Punjabi, Bengali, Tamil, Telugu, Urdu
- **Middle Eastern & RTL**: Arabic, Urdu, Farsi / Persian

### Right-to-Left (RTL) Reading Support

When you select **Arabic**, **Urdu**, or **Farsi / Persian**, KayBiTapps automatically switches prose alignment and reading flow to **right-to-left (`dir="rtl"`)**. At the same time, all terminal commands, file paths, and code snippets remain strictly **left-to-right (`dir="ltr"`)** so commands always copy and read accurately.

### Why Code Blocks Are Never Translated

Programming keywords, package scripts, and directory paths must match your local project files exactly. KayBiTapps isolates every code block and inline identifier before translation. For example, commands such as the following remain 100% unchanged regardless of your chosen language:

```powershell
Set-Location ".\KayBiT_AInotes-main"
npm install
npm run dev
```

And verification scripts stay identical across all languages:

```powershell
npm run lint
npm run typecheck
npm run build
```

---

## 3. Native Text-to-Speech (TTS) & Background Audio Tutor

KayBiTapps uses your browser or device's built-in `window.speechSynthesis` engine so you can listen to any tutorial or this User Guide without installing external audio plugins.

### Automatic System Voice Matching

When you choose a language, KayBiTapps scans all voices installed on your operating system (Windows, macOS, Linux, Android, or iOS) and selects the closest matching BCP-47 voice tag.

- **Exact match** (for example `fr-FR`, `ja-JP`, `ar-SA`, `hi-IN`): Uses the native OS voice for that region.
- **Language-family match** (for example `es-MX` when `es-ES` is requested): Uses the closest available dialect.
- **Regional fallback**: For languages where an operating system does not ship a built-in voice pack (such as Twi, Hausa, Yoruba, Igbo, or Javanese on some devices), KayBiTapps automatically pairs the closest regional voice and displays the matched voice name so you always know which voice is active.

### Playback Controls

- **Listen / Speak**: Starts reading the tutorial title, summary, learning steps, and tips aloud while skipping raw shell syntax.
- **Pause / Resume**: Pauses speech at the current sentence and resumes smoothly, even on mobile browsers where native pause requires sentence-level checkpointing.
- **Stop**: Immediately stops audio playback and releases the media session.
- **Speed (`0.8x` – `1.4x`)**: Adjust speaking speed to match your listening comfort while studying.

### Background Audio Permissions & Mobile WebViews

To keep audio playing when you switch tabs, minimize your browser, or lock your phone screen:

1. Tap **Enable Background Audio** (or start playback directly—audio permissions unlock on your first tap).
2. KayBiTapps registers a **Media Session (`navigator.mediaSession`)** so Play, Pause, and Stop controls appear on your lock screen and OS media tray.
3. A lightweight silent Web Audio keep-alive channel maintains audio focus across modern browsers, iOS `WKWebView`, and Android `WebView`.

If embedding KayBiTapps inside a native mobile shell, ensure these platform settings are enabled:

```xml
<!-- Android WebView / Capacitor permissions -->
<uses-permission android:name="android.permission.WAKE_LOCK" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
```

```xml
<!-- iOS Info.plist background audio mode -->
<key>UIBackgroundModes</key>
<array>
  <string>audio</string>
</array>
```

---

## 4. Running KayBiT Projects Locally

Keep the downloaded `KayBiTapps.html` (or your workspace folder) beside the 63 project directories. Each project has its own `package.json`, `README.md`, and documentation links.

### Step 1: Open PowerShell or Terminal

Navigate to the folder containing all KayBiT project directories, then enter the project you want to build:

```powershell
Set-Location ".\KayBiT_Code-main"
npm install
npm run dev
```

### Step 2: Verify Your Changes

Before moving to the next feature slice, run the verification scripts supported by that project's `package.json`:

```powershell
npm run lint
npm run build
```

If a command is not listed in `package.json`, open the project's linked `README.md` or `INSTALLATION.md` for language-specific instructions (such as Python, Rust, or Go steps).

---

## 5. Exporting & Offline Study

- **Export Translated HTML**: Click **Export HTML** in the toolbar to download a self-contained HTML copy of the currently translated tutorials with all code blocks preserved.
- **Print / Save as PDF**: Use your browser's print shortcut (`Ctrl+P` on Windows/Linux or `Cmd+P` on macOS) for a clean print-formatted study packet.
- **Local Caching**: Translated tutorials and User Guide editions are cached locally in your browser so switching back to a previously loaded language is instantaneous.

---

## 6. Security & Academic Integrity Best Practices

- **Never commit API keys or secrets**: Store private credentials in `.env` files on your server, never inside client-side browser code.
- **Authorized Lab Environments Only**: For cybersecurity, packet-sniffer, proxy, and ethical-hacking projects (such as `KayBiT_Pentester-main`, `KayBiT_Sniffer-main`, `KayBiT_CEHexam-main`, and `KayBiT-SOC-Defense-Ethical-Hacking-main`), always test strictly inside local lab environments or systems you own with explicit written authorization.

---

## 7. Troubleshooting

- **No voice heard or wrong accent**: Open your device's **Accessibility / Speech** settings and download the text-to-speech language pack for your chosen language, then reload KayBiTapps.
- **Playback pauses on mobile lock screen**: Tap **Enable Background Audio** before locking your screen, and disable aggressive battery optimization for your browser or WebView app.
- **Translation takes a few seconds**: The first time you open a language, all 63 project summaries or the User Guide are translated securely while protecting every code block. Subsequent visits load from cache immediately.
