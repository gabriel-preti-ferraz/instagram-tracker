---
description: The parts of the extension and how they talk to each other.
---

# Architecture

## Files

| File | Role |
| --- | --- |
| `manifest.json` | Extension configuration (Manifest V3). |
| `service-worker.js` | Opens the Instagram tab when the icon is clicked. |
| `index.js` | Content script: talks to Instagram, compares lists and saves data. |
| `modal.js` | Content script: builds the modal and handles clicks. |
| `modal.html` | Modal markup. |
| `modal.css` | Modal styles. |

`index.js` knows how to **get and save data**. `modal.js` knows how to **show it**. They only talk through the `api` object. See [the contract](../reference/api-contract.md).

## Opening the modal

```text
1. User clicks the icon
2. service-worker.js opens https://www.instagram.com/ in a new tab
   and saves "openModal_<tabId> = true" in chrome.storage.session
3. The page loads and index.js sends { type: "READY_CONTENT" }
4. The service worker answers { openModal: true } and deletes the flag
5. index.js calls openModal(api), defined in modal.js
```

The flag lives in `chrome.storage.session` because Chrome can stop the service worker at any time, and memory would be lost. It is also removed when the tab closes.

## Loading data

```text
Load button → api.loadList / api.loadProfile → fetch Instagram lists
           → compare with the saved snapshot → save → modal shows the result
```

Requests are made from the content script, so they run on the Instagram page with your session cookies. That is why no `host_permissions` entry is needed.

## The modal

* It is inserted in a **Shadow DOM**, so Instagram's CSS can't change it and its CSS can't leak out.
* `modal.js` fetches `modal.html` and `modal.css` from the extension and injects them. That is why both are listed in `web_accessible_resources`.
* While typing in the username field, key events are stopped so Instagram's keyboard shortcuts don't capture them.
* The modal is closed with the **✕** button.

## Manifest

| Key | Why |
| --- | --- |
| `"action": {}` | A toolbar icon without a popup. With no `default_popup`, clicking it fires `chrome.action.onClicked`. |
| `"permissions": ["storage"]` | `chrome.storage.local` for the data and `chrome.storage.session` for the open flag. |
| `content_scripts` | Injects `index.js` and `modal.js` on `https://www.instagram.com/*`. |
| `web_accessible_resources` | Lets the page load `modal.html` and `modal.css`. |
| `background.service_worker` | Runs `service-worker.js`. |
| `icons` | Extension icons (16, 32, 48 and 128 px). |

{% hint style="warning" %}
Don't add `default_popup` to `action`: the popup would replace the click event and the service worker would never run.
{% endhint %}
