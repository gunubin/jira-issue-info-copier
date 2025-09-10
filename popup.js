// ページ情報を取得
async function getPageInfo() {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

        if (!tab || !tab.url) {
            throw new Error('タブ情報を取得できませんでした');
        }

        // JiraページかどうかチェックAndrei Chernyshev
        const isJira = tab.url.includes('atlassian.net/browse/') || 
                       tab.url.includes('/jira/') ||
                       tab.url.includes('jira.');

        if (!isJira) {
            return {
                isJira: false,
                message: 'このページはJiraのIssueページではありません'
            };
        }

        // Content scriptから情報を取得
        const response = await chrome.tabs.sendMessage(tab.id, { action: 'getPageInfo' });

        if (response && response.issueKey) {
            return {
                isJira: true,
                issueKey: response.issueKey,
                title: response.title,
                url: tab.url
            };
        } else {
            throw new Error('Issue情報を取得できませんでした');
        }

    } catch (error) {
        console.error('Error:', error);
        return {
            isJira: false,
            message: error.message || 'エラーが発生しました'
        };
    }
}

// クリップボードにコピー
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (error) {
        console.error('Copy failed:', error);
        return false;
    }
}

// ステータスメッセージを表示
function showStatus(message, type = 'success') {
    const existingStatus = document.querySelector('.status-message');
    if (existingStatus) {
        existingStatus.remove();
    }

    const statusDiv = document.createElement('div');
    statusDiv.className = `status-message ${type}`;
    statusDiv.textContent = message;
    document.getElementById('content').appendChild(statusDiv);

    setTimeout(() => {
        statusDiv.remove();
    }, 3000);
}

// UIを更新
function updateUI(pageInfo) {
    const contentDiv = document.getElementById('content');

    if (!pageInfo.isJira) {
        contentDiv.innerHTML = `
            <div class="warning" style="padding: 16px; border-radius: 8px;">
                <div style="font-size: 14px; margin-bottom: 8px;">⚠️ 注意</div>
                <div style="font-size: 13px;">${pageInfo.message || 'このページはJiraのIssueページではありません'}</div>
            </div>
        `;
        return;
    }

    contentDiv.innerHTML = `
        <div class="info-container">
            <div class="info-item">
                <div class="info-label">Issueコード</div>
                <div class="info-value" id="issue-key">${pageInfo.issueKey}</div>
            </div>
            <div class="info-item">
                <div class="info-label">タイトル</div>
                <div class="info-value" id="issue-title">${pageInfo.title}</div>
            </div>
        </div>
        
        <div class="button-container">
            <button id="copy-key" class="secondary-button">
                <svg class="copy-icon" viewBox="0 0 24 24">
                    <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
                </svg>
                Issueコードをコピー
            </button>
            <button id="copy-title" class="secondary-button">
                <svg class="copy-icon" viewBox="0 0 24 24">
                    <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
                </svg>
                タイトルをコピー
            </button>
        </div>
        
        <div class="button-container" style="margin-top: 8px;">
            <button id="copy-both" class="primary-button">
                <svg class="copy-icon" viewBox="0 0 24 24">
                    <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
                </svg>
                両方をコピー (${pageInfo.issueKey} | ${pageInfo.title})
            </button>
        </div>
    `;

    // イベントリスナーを追加
    document.getElementById('copy-key')?.addEventListener('click', async () => {
        const success = await copyToClipboard(pageInfo.issueKey);
        showStatus(success ? 'Issueコードをコピーしました！' : 'コピーに失敗しました', success ? 'success' : 'error');
    });

    document.getElementById('copy-title')?.addEventListener('click', async () => {
        const success = await copyToClipboard(pageInfo.title);
        showStatus(success ? 'タイトルをコピーしました！' : 'コピーに失敗しました', success ? 'success' : 'error');
    });

    document.getElementById('copy-both')?.addEventListener('click', async () => {
        const text = `${pageInfo.issueKey} ${pageInfo.title}`;
        const success = await copyToClipboard(text);
        showStatus(success ? '両方をコピーしました！' : 'コピーに失敗しました', success ? 'success' : 'error');
    });
}

// 初期化
document.addEventListener('DOMContentLoaded', async () => {
    const pageInfo = await getPageInfo();
    updateUI(pageInfo);
});