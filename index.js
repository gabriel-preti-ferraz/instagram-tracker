const IG_APP_ID = "936619743392459"

const pause = () => new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 700))

function getLoggedUserId() {
    const match = document.cookie.match(/(?:^|;\s*)ds_user_id=(\d+)/)
    if (!match) throw new Error("Log in to Instagram.")
    return match[1]
}

async function getJson(url) {
    const response = await fetch(url, { headers: { "X-IG-App-ID": IG_APP_ID }, credentials: "include" })
    const route = url.split("?")[0]
    if (!response.ok) throw new Error(`Instagram returned ${response.status} on ${route}`)

    try {
        return await response.json()
    } catch {
        throw new Error(`Instagram returned a page instead of data on ${route}`)
    }
}

const MAX_PASSES = 3
const MAX_CHECKS = 30

async function fetchPass(userId, type, limit, users) {
    const seen = new Set()
    const before = users.size
    let repeated = 0
    let expectedRepeated = 0
    let offset = 0
    let maxId

    do {
        const params = new URLSearchParams({ count: type === "following" ? "200" : "50" })

        if (type === "followers") {
            params.set("search_surface", "follow_list_page")
        } else {
            params.set("order", "date_followed_latest")
        }

        if (maxId) params.set("max_id", maxId)

        const data = await getJson(`/api/v1/friendships/${userId}/${type}/?${params}`)
        if (!Array.isArray(data.users)) throw new Error(`Unexpected response in ${type}`)

        for (const user of data.users) {
            const id = String(user.pk)
            if (seen.has(id)) repeated++
            seen.add(id)
            users.set(id, { username: user.username, avatar: user.profile_pic_url })
        }

        if (users.size > limit) throw new Error(`This profile is too large (limit: ${limit}).`)

        const next = data.next_max_id
        if (/^\d+$/.test(next)) {
            const span = Number(next) - offset
            const step = Math.max(Math.ceil(span / 2), span - 100)
            expectedRepeated += span - step
            offset += step
            maxId = String(offset)
        } else {
            maxId = next
        }

        if (maxId) await pause()
    } while (maxId)

    return { added: users.size - before, lost: Math.max(0, repeated - expectedRepeated) }
}

async function fetchAllUsers(userId, type, limit = Infinity, isFirstLoad = true) {
    const users = new Map()
    let estimate

    for (let pass = 1; pass <= MAX_PASSES; pass++) {
        if (pass > 1) await pause()

        const { added, lost } = await fetchPass(userId, type, limit, users)
        estimate = pass === 1 ? lost : (estimate * lost) / Math.max(users.size, 1)
        console.log(`${type}, pass ${pass}: ${users.size} users (+${added}, ${lost} lost)`)

        if (pass > 1 && added === 0) break
        if (!isFirstLoad && estimate < 1) break
    }

    return users
}

async function findStillThere(userId, type, suspects) {
    const found = new Map()

    for (const [id, user] of suspects.slice(0, MAX_CHECKS)) {
        await pause()
        const params = new URLSearchParams({ query: user.username })
        const data = await getJson(`/api/v1/friendships/${userId}/${type}/?${params}`)
        if (data.users?.some((u) => String(u.pk) === id)) found.set(id, user)
    }

    return found
}

async function completeList(userId, type, current, previous = {}) {
    const missing = Object.entries(previous).filter(([id]) => !(id in current))
    for (const [id, user] of await findStillThere(userId, type, missing)) current[id] = user

    const before = Object.keys(previous).length
    const now = Object.keys(current).length
    if (now < before * 0.9 && before - now > 10) {
        throw new Error(`Incomplete ${type} list (${now} of ${before}). Nothing was saved.`)
    }
}

async function getNotFollowingBack() {
    const userId = getLoggedUserId()
    const following = await fetchAllUsers(userId, "following")
    await pause()
    const followers = await fetchAllUsers(userId, "followers")

    const suspects = [...following].filter(([id]) => !followers.has(id))
    const found = await findStillThere(userId, "followers", suspects)

    return suspects
        .filter(([id]) => !found.has(id))
        .map(([, user]) => user)
        .sort((a, b) => new Date(b.followedAt) - new Date(a.followedAt))
}

const MAX_LIST_SIZE = 5000

function compareUsers(previous, current) {
    const diff = (from, other, change) =>
        Object.entries(from)
            .filter(([id]) => !(id in other))
            .map(([id, user]) => ({ id, ...user, change }))
            .sort((a, b) => a.username.localeCompare(b.username))

    return [...diff(current, previous, "+"), ...diff(previous, current, "-")]
}

const FIRST_LOAD = "First load saved. Load again later to see changes."
const NO_CHANGES = "No changes since the previous load."

async function checkUnavailable(id) {
    const response = await fetch(`/api/v1/users/${id}/info/`, {
        headers: { "X-IG-App-ID": IG_APP_ID },
        credentials: "include",
    })
    const data = await response.json().catch(() => null)

    if (response.ok && data?.user) return false
    if (response.status === 404 && data?.status === "fail") return true

    console.log(`Account check failed for ${id}: ${response.status}`, data)
    if (response.status === 429) throw new Error("rate limited")
    return null
}

async function addStatus(users, storageKey) {
    const unavailable = new Set(await readStorage(storageKey))
    let checks = 0
    let stopped = false

    for (const user of users) {
        if (user.change === "+") {
            if (unavailable.delete(user.id)) user.status = "reactivated"
            continue
        }
        if (stopped || checks >= MAX_CHECKS) continue

        checks++
        await pause()
        try {
            if (await checkUnavailable(user.id)) {
                user.status = "unavailable"
                unavailable.add(user.id)
            }
        } catch (err) {
            console.error(err)
            stopped = true
        }
    }

    await chrome.storage.local.set({ [storageKey]: [...unavailable] })
}

async function loadFollowerUpdates(key) {
    const userId = getLoggedUserId()
    const snapshotKey = `snapshot:${userId}:followers`

    const previous = (await chrome.storage.local.get(snapshotKey))[snapshotKey]
    const current = Object.fromEntries(await fetchAllUsers(userId, "followers", Infinity, !previous))
    await completeList(userId, "followers", current, previous)

    const result = {
        users: previous ? compareUsers(previous, current) : [],
        emptyText: previous ? NO_CHANGES : FIRST_LOAD,
        loadedAt: Date.now(),
    }
    await addStatus(result.users, `unavailable:${userId}:followers`)
    await chrome.storage.local.set({ [snapshotKey]: current, [key]: result })
    return result
}

// ---------- Third-Party Profiles ----------

const profilesKey = () => `profiles:${getLoggedUserId()}`
const snapshotKeyFor = (id) => `snapshot:${getLoggedUserId()}:profile:${id}`
const resultKeyFor = (id) => `result:${getLoggedUserId()}:${id}`
const unavailableKeyFor = (id, type) => `unavailable:${getLoggedUserId()}:profile:${id}:${type}`

async function readStorage(key) {
    return (await chrome.storage.local.get(key))[key]
}

const readProfiles = async () => (await readStorage(profilesKey())) ?? []

function normalizeUsername(input) {
    const username = input
        .trim()
        .toLowerCase()
        .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, "")
        .replace(/^@/, "")
        .split(/[/?#]/)[0]

    if (!/^[a-z0-9._]{1,30}$/.test(username)) throw new Error("Invalid username.")
    return username
}

async function findInFollowing(username) {
    const params = new URLSearchParams({ query: username })
    const data = await getJson(`/api/v1/friendships/${getLoggedUserId()}/following/?${params}`)
    const user = data.users?.find((u) => u.username === username)
    if (!user) return

    return { id: String(user.pk), username, avatar: user.profile_pic_url }
}

async function findInProfilePage(username) {
    const response = await fetch(`/${username}/`, { credentials: "include" })
    if (!response.ok) return

    const html = await response.text()
    const id = html.match(/"profile_id":"(\d+)"|profilePage_(\d+)/)
    if (!id) return

    const page = new DOMParser().parseFromString(html, "text/html")
    const avatar = page.querySelector('meta[property="og:image"]')?.content
    return { id: id[1] ?? id[2], username, avatar }
}

async function findProfile(username) {
    const profile = (await findInFollowing(username)) ?? (await findInProfilePage(username))
    if (!profile) throw new Error("Could not find this profile. Check the username.")

    await pause()
    return profile
}

async function loadThirdParty(username, type) {
    const info = (await readProfiles()).find((p) => p.username === username)
    if (!info) throw new Error("Profile not found.")

    await findInFollowing(username)
    await pause()

    const previous = (await readStorage(snapshotKeyFor(info.id)))?.[type]
    const current = Object.fromEntries(await fetchAllUsers(info.id, type, MAX_LIST_SIZE, !previous))
    if (Object.keys(current).length === 0) {
        throw new Error("Instagram returned an empty list. The profile may be private.")
    }

    await completeList(info.id, type, current, previous)

    const result = {
        users: previous ? compareUsers(previous, current) : [],
        emptyText: previous ? NO_CHANGES : FIRST_LOAD,
        loadedAt: Date.now(),
    }

    await addStatus(result.users, unavailableKeyFor(info.id, type))

    if (!(await readProfiles()).some((p) => p.id === info.id)) return result

    const snapshot = await readStorage(snapshotKeyFor(info.id))
    const results = await readStorage(resultKeyFor(info.id))
    await chrome.storage.local.set({
        [snapshotKeyFor(info.id)]: { ...snapshot, [type]: current },
        [resultKeyFor(info.id)]: { ...results, [type]: result },
    })
    return result
}

const listKey = (id) => `list:${getLoggedUserId()}:${id}`

const api = {
    async getList(id) {
        try {
            const key = listKey(id)
            const data = await chrome.storage.local.get(key)
            return data[key]
        } catch (err) {
            console.error(err)
        }
    },

    async loadList(id) {
        try {
            const key = listKey(id)

            if (id === "my-followers") return await loadFollowerUpdates(key)

            const result = { users: await getNotFollowingBack(), loadedAt: Date.now() }
            await chrome.storage.local.set({ [key]: result })
            return result
        } catch (err) {
            alert(err.message)
            throw err
        }
    },

    async getProfiles() {
        try {
            return await readProfiles()
        } catch (err) {
            console.error(err)
            return []
        }
    },

    async addProfile(input) {
        const username = normalizeUsername(input)
        if ((await readProfiles()).some((p) => p.username === username)) {
            throw new Error("Profile already added.")
        }

        const info = await findProfile(username)
        await chrome.storage.local.set({ [profilesKey()]: [...(await readProfiles()), info] })
        return info.username
    },

    async removeProfile(username) {
        const profiles = await readProfiles()
        const profile = profiles.find((p) => p.username === username)
        if (!profile) return

        await chrome.storage.local.set({ [profilesKey()]: profiles.filter((p) => p !== profile) })
        await chrome.storage.local.remove([
            snapshotKeyFor(profile.id),
            resultKeyFor(profile.id),
            unavailableKeyFor(profile.id, "followers"),
            unavailableKeyFor(profile.id, "following"),
        ])
    },

    loadProfile: loadThirdParty,

    async getProfile(username) {
        const profile = (await readProfiles()).find((p) => p.username === username)
        return profile && readStorage(resultKeyFor(profile.id))
    },
}

chrome.runtime.sendMessage({ type: "READY_CONTENT" }).then((response) => {
    if (response?.openModal) openModal(api)
})