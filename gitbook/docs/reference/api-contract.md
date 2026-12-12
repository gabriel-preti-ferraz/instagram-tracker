---
description: What index.js gives to modal.js.
---

# index.js and modal.js contract

`index.js` builds an `api` object and passes it to `openModal(api)`. `modal.js` uses nothing else to get or save data, so either file can change as long as the contract holds.

## User objects

Lists are arrays of:

```javascript
{
    id: "123",                 // present in update lists
    username: "alice.example",
    avatar: "https://…",       // optional
    change: "+",               // optional: "+" or "-"
    status: "unavailable"      // optional: "unavailable" or "reactivated"
}
```

## Results

```javascript
{
    users: [/* user objects */],
    emptyText: "…",            // optional text shown when users is empty
    loadedAt: 1796911200000    // timestamp in milliseconds
}
```

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `getList(id)` | a result or `undefined` | Last saved result. `id`: `"not-following-back"` or `"my-followers"`. |
| `loadList(id)` | a result | Loads from Instagram and saves. On error it shows an `alert` and rethrows. |
| `getProfiles()` | `[{ id, username, avatar }]` | Tracked profiles. |
| `addProfile(input)` | the username | Validates, finds and saves a profile. Throws a readable error. |
| `removeProfile(username)` | nothing | Deletes the profile and its data. |
| `loadProfile(username, type)` | a result | `type`: `"followers"` or `"following"`. Loads and saves one list. |
| `getProfile(username)` | `{ followers?, following? }` or `undefined` | Last saved results of the profile. |

Errors thrown by `loadProfile` and `addProfile` are shown inside the modal using `err.message`, so write them for the user.
