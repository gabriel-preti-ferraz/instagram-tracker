---
description: What the symbols, badges and messages mean.
---

# Reading the results

## Symbols

| Symbol | Meaning |
| --- | --- |
| `+` (green) | The account **entered** the list since the previous load. |
| `−` (red) | The account **left** the list since the previous load. |

Inside a list, `+` entries come first, then `−`. Each group is sorted by username.

Click a user to open their Instagram profile in a new tab. In the profiles list, clicking selects the profile instead.

## Badges

Badges appear in the follower and following update lists.

| Badge | Meaning |
| --- | --- |
| **Unavailable** | The account left the list **and** Instagram says it can't be found (deactivated, deleted or banned). |
| **Reactivated** | The account entered the list and had been marked **Unavailable** by a previous load. |

{% hint style="info" %}
Instagram answers the same way for several situations, so **Unavailable** doesn't tell you the exact reason. Reactivation is only recognized for accounts the extension marked before.
{% endhint %}

Only up to **30** accounts are checked per load. If Instagram answers `429`, the checks stop, but the load still finishes and is saved.

## Messages inside the lists

| Message | Meaning |
| --- | --- |
| First load saved. Load again later to see changes. | The baseline was saved. There is nothing to compare yet. |
| No changes since the previous load. | The two loads are equal. |
| Select a profile above. | No profile selected in Third-Party Profiles. |
| Click Load to fetch this list. | The selected profile has no load for this list yet. |
| Nothing to show yet. | Default empty state. |
| An error text | The last load for this list failed. See [Troubleshooting](../guides/troubleshooting.md). |

## Profile pictures

Photos come from links that Instagram gives and that expire. When a photo can't be loaded, a gray circle appears. A new load refreshes the links.
