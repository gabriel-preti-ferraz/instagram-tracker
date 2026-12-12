---
description: What is saved, where, and how to inspect or erase it.
---

# Data and storage

Everything is saved in `chrome.storage.local`, in your own browser. The "open modal" flag uses `chrome.storage.session`.

## Keys

`{me}` is your numeric user id and `{id}` is the id of a tracked profile.

| Key | Content |
| --- | --- |
| `list:{me}:not-following-back` | Last result: `{ users, loadedAt }`. |
| `list:{me}:my-followers` | Last result: `{ users, emptyText, loadedAt }`. |
| `snapshot:{me}:followers` | Your followers at the last load, by id: `{ id: { username, avatar } }`. |
| `unavailable:{me}:followers` | Ids marked as unavailable. |
| `profiles:{me}` | Tracked profiles: `[{ id, username, avatar }]`. |
| `snapshot:{me}:profile:{id}` | Baselines of the profile: `{ followers, following }`. |
| `result:{me}:{id}` | Last results of the profile: `{ followers, following }`. |
| `unavailable:{me}:profile:{id}:{followers\|following}` | Ids marked as unavailable. |
| `openModal_{tabId}` (session) | Temporary flag used to open the modal. |

Keys include your id, so lists from different logged accounts are never mixed.

## What is stored

Usernames, numeric ids, links to profile pictures and dates of the loads. No passwords, cookies or messages are saved.

## Inspect

1. Open `chrome://extensions`.
2. Click **service worker** on the extension to open its DevTools.
3. In the **Console**, run:

```javascript
chrome.storage.local.get(null, console.log)
```

## Erase

* Remove one profile with its **✕** button: this deletes its snapshots, results and badges.
* To clear everything, run `chrome.storage.local.clear()` in the same console.
* Uninstalling the extension removes all of it.
