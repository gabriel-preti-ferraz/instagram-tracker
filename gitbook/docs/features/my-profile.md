---
description: Who doesn't follow you back, and how your followers change over time.
---

# My Profile

The first tab works on the account you are logged in with. It has two lists, each one with its own **Load** button and last-load date.

## Not following you back

Accounts you follow that don't follow you back.

How it is built:

1. Loads **everyone you follow** and **all your followers**.
2. Keeps the accounts that are in the first list and not in the second. These are the suspects.
3. Checks up to **30** suspects by searching each name in your followers list. Anyone found there was only skipped by Instagram and is removed from the result.
4. Shows what is left, in the order Instagram returned your following list (most recently followed first).

{% hint style="info" %}
Only the first 30 suspects are double-checked. If there are more, the rest are shown without that confirmation, so confirm a name on Instagram before acting on it.
{% endhint %}

## Follower updates

How your followers changed since the previous load.

* **First load:** saves a starting point and shows "First load saved. Load again later to see changes."
* **Next loads:** compares with the previous load.
  * `+` someone started following you.
  * `−` someone stopped following you.
* People who disappeared from the new list are searched by name first, so someone Instagram merely skipped is not shown as a `−`.
* For each `−`, the extension also checks whether the account is [unavailable](reading-the-results.md#badges).

If the new list has far fewer people than the previous one, the load is **refused** and nothing is saved. See [Loading the lists](../how-it-works/loading-the-lists.md#incomplete-list-protection).
