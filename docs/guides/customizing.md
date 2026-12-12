---
description: Change colors, font and behavior.
---

# Customizing

## Colors and sizes

All colors, fonts and shadows are CSS variables in the `:host` block of `modal.css`:

```css
:host {
    --bg: hsl(0 0% 95%);
    --text: hsl(0 0% 5%);
    --positive: hsl(140 70% 30%);   /* the + sign and Reactivated badge */
    --negative: hsl(0 70% 45%);     /* the − sign and Unavailable badge */
}
```

The modal width is set on `.modal` (`width: min(600px, 90vw)`) and each list scrolls after `13rem` (`.list { max-height }`).

{% hint style="info" %}
Use `:host`, not `:root`. The CSS lives inside a Shadow DOM, where `:root` matches nothing.
{% endhint %}

## Font

The modal tries to load `Inter.ttf` from the extension and falls back to the system font if it can't. To use Inter:

1. Put `Inter.ttf` in the project folder.
2. Add it to `web_accessible_resources` in `manifest.json`:

```json
"resources": ["modal.html", "modal.css", "Inter.ttf"]
```

## Behavior

Most behavior is tuned in [Configuration](../reference/configuration.md).

## Adding another list to My Profile

1. In `modal.html`, copy a `block` and change its `data-date`, `data-load` and `<ul id>` to the same new id.
2. In `modal.js`, add the id to the array in `setupLists`.
3. In `index.js`, handle the id in `api.loadList` and return a [result](../reference/api-contract.md#results).
