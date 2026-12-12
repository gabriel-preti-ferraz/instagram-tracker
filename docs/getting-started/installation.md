---
description: Load the extension in Chrome in developer mode.
---

# Installation

## Requirements

* Google Chrome, or another Chromium-based browser.
* An Instagram account, logged in on that browser.

## Install

1. Clone the repository:

   ```bash
   git clone https://github.com/gabriel-preti-ferraz/instagram-tracker
   ```
2. Open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the project folder.
5. Pin the extension to the toolbar, so the icon is easy to click.

## Expected files

The folder you select must contain:

```text
manifest.json
service-worker.js
index.js
modal.js
modal.html
modal.css
assets/icons/16.png, 32.png, 48.png, 128.png
```

{% hint style="info" %}
The icons are listed in `manifest.json`. If any of those files is missing, Chrome refuses to load the extension.
{% endhint %}

## Updating after a code change

1. In `chrome://extensions`, click the **reload** icon on the extension.
2. **Refresh the Instagram tab.** Content scripts are only injected when a page loads, so an open tab keeps running the old code.
