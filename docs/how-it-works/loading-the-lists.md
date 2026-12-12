---
description: Why Instagram lists come incomplete, and how the extension gets close to complete.
---

# Loading the lists

## The problem

Instagram doesn't return a list at once. It returns **pages**, and the order of the list can **change between two requests**. When that happens, one person may appear twice and another may not appear at all.

A real example: 25 + 15 items came back, 2 of them repeated, so only 38 distinct people for a profile with 40 followers.

Some accounts also count in the profile total but never appear in the list (for example, deactivated ones). Those can't be recovered.

## Pagination

Each request returns a page and a `next_max_id`, a bookmark for the next page. The extension keeps asking until there is no bookmark.

| List | Parameters |
| --- | --- |
| Following | `count=200`, `order=date_followed_latest` |
| Followers | `count=50`, `search_surface=follow_list_page` |

`count` is a request, not a guarantee. For followers, Instagram currently returns about 25 per page.

Between pages the extension waits **0.8 to 1.5 seconds**.

## Overlapping pages

Instead of using `next_max_id` as is, the extension goes **back** on every page, so consecutive pages overlap:

```text
Page size 200, step 100:

Request 1: positions   0–199
Request 2: positions 100–299
Request 3: positions 200–399
```

Someone who moves across a page boundary between two requests still has a second chance to appear.

## Passes

One full walk through the list is a **pass**. The extension repeats it, up to **3 passes**, and merges everyone into one set by id, so nobody is counted twice.

It also **estimates how many people were skipped**: with overlap, a known number of repeats is expected. Extra repeats mean the list moved, and the extra count is the estimate.

When it stops:

| Rule | Detail |
| --- | --- |
| Nothing new | From pass 2 on, a pass that adds nobody ends the loading. |
| Low estimate | If the estimate of skipped people is below 1, it stops (only when there is a previous load to compare with). |
| Maximum | 3 passes. |

On a **first load**, and in **Not following you back**, which has no previous load, at least two passes are made.

## Checking who disappeared

After loading, people who were in the previous list and are missing now are **searched by name**:

```text
GET /api/v1/friendships/{id}/{followers|following}/?query={username}
```

If the user shows up in the response, they were only skipped and are added back. Up to **30** people are checked per load.

## Incomplete list protection

After adding back skipped people, the new list is compared in size with the previous one. If it has **less than 90%** of the previous total **and** more than **10** people are missing, the load is refused:

```text
Incomplete followers list (600 of 700). Nothing was saved.
```

Nothing is saved, so the previous result stays intact, and you can try again later.

## What this doesn't guarantee

* Someone who never appears in any pass can still be missing.
* A person first seen in a later load can appear as `+` even if they followed before.
* More passes help less and cost more requests, and they raise the chance of being rate limited.
