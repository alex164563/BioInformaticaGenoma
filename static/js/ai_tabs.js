// AI Tab Switching Function
function switchAITab(event, tabId) {
    const aiTabs = event.target.closest('.ai-section');
    const tabBtns = aiTabs.querySelectorAll('.ai-tab-btn');
    const tabContents = aiTabs.querySelectorAll('.ai-tab-content');

    tabBtns.forEach(btn => btn.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));

    event.target.classList.add('active');
    document.getElementById(tabId).classList.add('active');
}

// Make function globally accessible
window.switchAITab = switchAITab;
