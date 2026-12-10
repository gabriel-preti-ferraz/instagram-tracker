const INSTAGRAM_URL = "https://www.instagram.com/"
const key = (tabId) => `openModal_${tabId}`

chrome.action.onClicked.addListener(async () => {
    try {
        const tab = await chrome.tabs.create({ url: INSTAGRAM_URL })

        await chrome.storage.session.set({ [key(tab.id)]: true })
    } catch (err) {
        console.error(err)
    }
})

chrome.runtime.onMessage.addListener((message, sender, answer) => {
    if (message.type !== "READY_CONTENT" || !sender.tab) return

    const storageKey = key(sender.tab.id)
    chrome.storage.session.get(storageKey).then(async (data) => {
        await chrome.storage.session.remove(storageKey)
        answer({ openModal: Boolean(data[storageKey])})
    })

    return true
})

chrome.tabs.onRemoved.addListener((tabId) => {
    chrome.storage.session.remove(key(tabId))
})