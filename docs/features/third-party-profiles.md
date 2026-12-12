---
description: Track the followers and following of public profiles, as well as the private profiles you follow.
---

# Third-Party Profiles

The second tab tracks other accounts. Each profile has two lists that you load **separately**: **Follower updates** and **Following updates**. Each list has its own baseline and last-load date.

<figure><img src="../.gitbook/assets/third-party-empty.png" alt="Third-Party Profiles before selecting a profile" width="420"><figcaption><p>Before selecting a profile, the Load buttons are disabled.</p></figcaption></figure>

## Add a profile

Type a `username`, `@username` or a profile link, then click **Add** (or press Enter).

The extension finds the profile's numeric id in two steps:

1. Searches the name among the accounts **you follow**.
2. If it isn't there, reads the id from the profile page. This fallback is more fragile and can fail.

Then the profile is saved and selected. **Nothing is loaded yet.**

You will see an error if the username is invalid, already added or not found.

## Load a list

1. Click a profile to select it. The two **Load** buttons become active.
2. Click **Load** on the list you want.
3. Results appear in that list, with `+` and `−`.

Each list works like [Follower updates in My Profile](my-profile.md#follower-updates): the first load saves a baseline, the next ones show the differences.

If you select another profile while a load is running, the load finishes in the background and its result is saved to the right profile.

## Remove a profile

Click the **✕** next to it. The profile and everything saved about it are deleted. There is no confirmation.

## Limits

* Only **public** profiles and the **private** profiles that the **logged-in account follows** are accepted. A private profile that you don't follow will generally returns an empty list, and the load fails with a message.
* Lists with more than **5,000** accounts are refused.
* Big profiles are slow: every load makes many requests with pauses.
