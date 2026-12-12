---
description: Common problems and error messages.
---

# Troubleshooting

## The modal doesn't open

* Click the icon again: the modal only opens in the new tab created by the click.
* After changing code, reload the extension in `chrome://extensions` **and** refresh Instagram.
* Check that `manifest.json` has no `default_popup` and that `index.js` loads before `modal.js` is needed (the order in `content_scripts` is `index.js`, `modal.js`).
* Open the tab's DevTools (F12) and look for errors in the **Console**.

## Error messages

| Message | What it means and what to do |
| --- | --- |
| `Log in to Instagram.` | The `ds_user_id` cookie wasn't found. Log in and try again. |
| `Instagram returned 429 on …` | Too many requests. Stop and wait before loading again. |
| `Instagram returned 401/403 on …` | Session expired or Instagram asked for verification. Open Instagram and check. |
| `Instagram returned a page instead of data on …` | The route changed, or Instagram answered with a login or challenge page. |
| `Unexpected response in followers/following` | The response format changed. Look at the response in the **Network** tab. |
| `This profile is too large (limit: 5000).` | The list exceeds `MAX_LIST_SIZE`. |
| `Incomplete followers list (x of y). Nothing was saved.` | Instagram returned far fewer people than last time. Try again later. |
| `Instagram returned an empty list. The profile may be private.` | The list came empty. Private profiles that you don't follow are not supported. |
| `Could not find this profile. Check the username.` | The username wasn't found by search or in the page. |
| `Profile already added.` | That username is already in the list. |
| `Invalid username.` | Usernames have up to 30 letters, numbers, `.` or `_`. |
| `Profile not found.` | The profile was removed while you were loading. |

## Results look wrong

* **`+` or `−` that you don't expect:** Instagram sometimes skips people. Load again later and check the profile before concluding anything. See [Loading the lists](../how-it-works/loading-the-lists.md).
* **Total a bit smaller than the profile number:** deactivated or hidden accounts count in the total but aren't in the list.
* **No badges:** open the Console and look for `Account check failed`. It shows the status and response of the check.
* **Gray profile pictures:** the photo links expired. Load again.

## Debug logs

Each pass prints a line to the page's Console:

```text
followers, pass 2: 697 users (+3, 0 lost)
```

Compare the number with the profile's total. Use `chrome.storage.local.get(null, console.log)` in the service worker console to inspect [saved data](../how-it-works/data-and-storage.md#inspect).
