chrome.runtime.sendMessage({ type: "READY_CONTENT" }).then((response) => {
    if (response?.openModal) openModal()
})