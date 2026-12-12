---
description: A Chrome extension that tracks who follows and unfollows Instagram accounts.
---

# Instagram Tracker

Instagram Tracker is a Chrome extension that shows **who doesn't follow you back** and **who started or stopped following an account** between two loads.

<figure><img src=".gitbook/assets/my-profile.png" alt="The My Profile section" width="420"><figcaption><p>The My Profile section (example data).</p></figcaption></figure>

## What you can do

* See the accounts you follow that don't follow you back.
* Compare your followers between two loads: `+` for a new follower, `−` for someone who left.
* Track **public** third-party profiles, with separate follower and following updates.
* Spot accounts that left the list because they became unavailable, and the ones that came back.

## How it works in one minute

```text
Click the icon  →  a new Instagram tab opens with the modal
Click Load      →  the extension reads the list using your own logged-in session
Load again      →  it compares with the previous load and shows + and −
```

Everything is saved in your browser. Nothing is sent to any server other than Instagram.

{% hint style="warning" %}
The extension uses Instagram's **internal, undocumented** web routes. They can change without notice, and automated access may go against Instagram's terms. Read [Limitations and privacy](project/limitations-and-privacy.md) before using it.
{% endhint %}

## Where to go next

* New here? Start with [Installation](getting-started/installation.md) and [First steps](getting-started/first-steps.md).
* Curious about the details? See [Loading the lists](how-it-works/loading-the-lists.md).
* Something not working? Open [Troubleshooting](guides/troubleshooting.md).
