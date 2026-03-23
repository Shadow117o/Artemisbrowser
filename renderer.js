 const { ipcRenderer } = require('electron');


let activeTabId = null;

let bookmarks = []; 

const tabData = {};


document.getElementById('min-btn').onclick = () => ipcRenderer.send('window-minimize');

document.getElementById('max-btn').onclick = () => ipcRenderer.send('window-maximize');


function addNewTab() {

    const id = 'tab-' + Date.now();

    tabData[id] = { isNew: true };

    const tabsList = document.getElementById('tabs-list');

    const container = document.createElement('div');

    container.className = 'tab-item-container';

    container.id = 'container-' + id;

    container.draggable = true;


    container.innerHTML = `

        <button class="tab-button" onclick="switchTab('${id}')">Neuer Tab</button>

        <button class="close-tab-btn" onclick="closeTab('${id}', event)">✕</button>

    `;


    container.addEventListener('dragstart', (e) => {

        e.dataTransfer.setData('text/plain', container.id);

        container.classList.add('dragging');

    });

    container.addEventListener('dragend', () => container.classList.remove('dragging'));

    tabsList.appendChild(container);


    const wrapper = document.getElementById('webview-wrapper');

    const wv = document.createElement('webview');

    wv.id = 'view-' + id;

    wv.src = 'about:blank';

    wv.setAttribute('autosize', 'on');

    wrapper.appendChild(wv);


    wv.addEventListener('page-title-updated', (e) => {

        if(!tabData[id].isNew) container.querySelector('.tab-button').innerText = e.title;

    });


    wv.addEventListener('did-navigate', (e) => {

        if (activeTabId === id) {

            document.getElementById('url-input').value = e.url;

            updateBookmarksUI();

        }

    });


    switchTab(id);

}


function switchTab(id) {

    activeTabId = id;

    document.querySelectorAll('.tab-item-container').forEach(c => c.classList.remove('active'));

    document.querySelectorAll('webview').forEach(v => v.classList.remove('active'));

    

    document.getElementById('container-' + id)?.classList.add('active');

    const view = document.getElementById('view-' + id);

    const overlay = document.getElementById('new-tab-overlay');

    const urlInput = document.getElementById('url-input');


    if (tabData[id].isNew) {

        overlay.classList.add('active');

        view.classList.remove('active');

        urlInput.value = "";

    } else {

        overlay.classList.remove('active');

        view.classList.add('active');

        urlInput.value = view.getURL();

    }

    updateBookmarksUI();

}


function navigateTo(query) {

    if (!query) return;

    let url = query;

    if (!query.includes('.') || query.includes(' ')) {

        url = 'https://duckduckgo.com/?q=' + encodeURIComponent(query);

    } else if (!query.startsWith('http')) {

        url = 'https://' + query;

    }

    const view = document.getElementById('view-' + activeTabId);

    tabData[activeTabId].isNew = false;

    view.src = url;

    switchTab(activeTabId);

}


function handleTopUrl(e) { if (e.key === 'Enter') navigateTo(e.target.value); }

function handleSearch(e) { if (e.key === 'Enter') navigateTo(e.target.value); }


function closeTab(id, event) {

    event.stopPropagation();

    if (document.querySelectorAll('.tab-item-container').length <= 1) return;

    document.getElementById('container-' + id).remove();

    document.getElementById('view-' + id).remove();

    delete tabData[id];

    if (activeTabId === id) {

        const lastTab = document.querySelector('.tab-item-container');

        switchTab(lastTab.id.replace('container-', ''));

    }

}




function toggleBookmark() {

    const view = document.getElementById('view-' + activeTabId);

    if (!view || tabData[activeTabId].isNew) return;

    const url = view.getURL();

    const title = view.getTitle() || url;

    const index = bookmarks.findIndex(b => b.url === url);

    

    if (index > -1) {

        bookmarks.splice(index, 1);

    } else {

        bookmarks.push({ title, url });

    }

    updateBookmarksUI();

}


function updateBookmarksUI() {

    const list = document.getElementById('bookmarks-list');

    const favBtn = document.getElementById('fav-btn');

    const currentView = document.getElementById('view-' + activeTabId);

    if (!currentView || !favBtn) return;


    const currentUrl = currentView.getURL();

    const isFav = bookmarks.some(b => b.url === currentUrl);

    favBtn.classList.toggle('is-fav', isFav);


    list.innerHTML = '';

    bookmarks.forEach(bm => {

        const item = document.createElement('div');

        item.className = 'bookmark-item';

        item.innerText = bm.title;

        item.onclick = () => navigateTo(bm.url);

        list.appendChild(item);

    });

}


function toggleFavList() {

    const list = document.getElementById('bookmarks-list');

    const header = document.querySelector('.collapsible');

    list.classList.toggle('expanded');

    header.classList.toggle('collapsed');

}




document.getElementById('tabs-list').addEventListener('dragover', (e) => {

    e.preventDefault();

    const draggingElement = document.querySelector('.dragging');

    const tabsList = document.getElementById('tabs-list');

    const afterElement = getDragAfterElement(tabsList, e.clientY);

    if (afterElement == null) {

        tabsList.appendChild(draggingElement);

    } else {

        tabsList.insertBefore(draggingElement, afterElement);

    }

});


function getDragAfterElement(container, y) {

    const draggableElements = [...container.querySelectorAll('.tab-item-container:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {

        const box = child.getBoundingClientRect();

        const offset = y - box.top - box.height / 2;

        if (offset < 0 && offset > closest.offset) {

            return { offset: offset, element: child };

        } else {

            return closest;

        }

    }, { offset: Number.NEGATIVE_INFINITY }).element;

}


addNewTab(); 