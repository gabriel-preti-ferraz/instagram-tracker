---
description: The Instagram web routes the extension calls.
---

# Instagram routes

{% hint style="warning" %}
These are **internal routes** of Instagram's website. They are not documented or supported and can change or stop working at any time.
{% endhint %}

All requests use `credentials: "include"` (your session cookies) and the header `X-IG-App-ID`.

| Route | Used for |
| --- | --- |
| `GET /api/v1/friendships/{id}/followers/?count=50&search_surface=follow_list_page&max_id=…` | Pages of followers. |
| `GET /api/v1/friendships/{id}/following/?count=200&order=date_followed_latest&max_id=…` | Pages of following. |
| `GET /api/v1/friendships/{id}/{followers\|following}/?query={username}` | Checks whether one account is in a list, and finds a profile among the accounts you follow. |
| `GET /api/v1/users/{id}/info/` | Checks whether an account is unavailable (`404` with `status: "fail"`). |
| `GET /{username}/` | Fallback to find a profile's id in the page HTML. |

## How your own id is found

From the `ds_user_id` cookie, read in the page. If it is missing, the extension shows **Log in to Instagram.**

## How responses are handled

* A non-`2xx` response stops the load with `Instagram returned {status} on {route}`.
* A `2xx` response that isn't JSON stops with `Instagram returned a page instead of data on {route}`.
* A JSON without a `users` array stops with `Unexpected response in {type}`.

A load that fails never saves partial data.
