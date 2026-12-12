---
description: Constants and thresholds you can tune.
---

# Configuration

| Name | File | Value | Meaning |
| --- | --- | --- | --- |
| `IG_APP_ID` | `index.js` | `"936619743392459"` | App id header sent to Instagram's web routes. |
| `pause()` | `index.js` | 800 to 1500 ms | Random wait between requests. |
| `MAX_PASSES` | `index.js` | `3` | Maximum passes over a list. |
| `MAX_CHECKS` | `index.js` | `30` | Maximum accounts checked by name or by availability per load. |
| `MAX_LIST_SIZE` | `index.js` | `5000` | Largest list accepted for third-party profiles. |
| Page size | `index.js` | `200` following, `50` followers | The `count` parameter. |
| Incomplete limit | `index.js` | under `90%` and more than `10` missing | When a load is refused. |
| Overlap step | `index.js` | `max(ceil(span / 2), span − 100)` | How far each page advances. |

{% hint style="warning" %}
Lowering `pause()`, or raising `MAX_PASSES`, `MAX_CHECKS` or the size limit, makes loads faster or more complete but increases the chance of being rate limited (`429`) or restricted by Instagram.
{% endhint %}

## Messages

`FIRST_LOAD` and `NO_CHANGES` in `index.js` are the texts shown when there is nothing to compare or nothing changed.
