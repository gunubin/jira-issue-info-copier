// JiraページからIssue情報を取得
function getJiraIssueInfo() {
    let title = '';
    let issueKey = '';

    // URLからIssueキーを取得
    const url = window.location.href;
    const urlMatch = url.match(/\/browse\/([A-Z]+-\d+)/i);
    if (urlMatch && urlMatch[1]) {
        issueKey = urlMatch[1];
    }

    // Jiraのタイトルセレクタ（新旧のUIに対応）
    const titleSelectors = [
        // 新しいUI（Cloud版）
        '[data-testid="issue.views.issue-base.foundation.summary.heading"]',
        '[data-testid="issue.views.issue-base.foundation.breadcrumbs.current-issue.item"]',
        'h1[data-testid*="summary"]',
        '[data-testid="issue.common.component.permalink-button.button.copy-link-button-wrapper"]',
        
        // 旧UI / Server版
        '#summary-val',
        '#summary-heading',
        '.issue-header-content h1',
        '#issue-heading h2',
        '#key-val',
        
        // 汎用的なセレクタ
        'h1',
        '[role="heading"][aria-level="1"]',
        '.editable-field.inactive',
        '#summary'
    ];

    // タイトルを取得
    for (const selector of titleSelectors) {
        try {
            const element = document.querySelector(selector);
            if (element) {
                const text = element.textContent || element.innerText || element.getAttribute('data-test-id');
                if (text && text.trim() && !text.includes(issueKey)) {
                    title = text.trim();
                    break;
                }
            }
        } catch (e) {
            console.debug('Selector failed:', selector, e);
        }
    }

    // メタタグから取得を試みる
    if (!title) {
        const metaTitle = document.querySelector('meta[property="og:title"]');
        if (metaTitle && metaTitle.content) {
            // "[ISSUE-123] タイトル - Jira" の形式から抽出
            const content = metaTitle.content;
            const match = content.match(/\[([A-Z]+-\d+)\]\s*(.+?)(?:\s*-\s*Jira)?$/i);
            if (match) {
                if (!issueKey) issueKey = match[1];
                title = match[2].trim();
            } else {
                title = content.replace(/ - Jira.*$/i, '').trim();
            }
        }
    }

    // document.titleから取得を試みる
    if (!title) {
        const pageTitle = document.title;
        if (pageTitle) {
            // "[ISSUE-123] タイトル - Jira" の形式から抽出
            const match = pageTitle.match(/\[([A-Z]+-\d+)\]\s*(.+?)(?:\s*-\s*Jira)?$/i);
            if (match) {
                if (!issueKey) issueKey = match[1];
                title = match[2].trim();
            } else {
                // IssueキーとJiraを除外してタイトルを取得
                title = pageTitle
                    .replace(new RegExp(issueKey, 'gi'), '')
                    .replace(/ - Jira.*$/i, '')
                    .replace(/^\s*\[?\]?\s*/, '')
                    .trim();
            }
        }
    }

    return {
        issueKey: issueKey || 'ISSUEコードを取得できませんでした',
        title: title || 'タイトルを取得できませんでした',
        url: window.location.href,
        timestamp: new Date().toISOString()
    };
}

// ポップアップからのメッセージを待機
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getPageInfo') {
        const pageInfo = getJiraIssueInfo();
        sendResponse(pageInfo);
    }
    return true; // 非同期レスポンスのために必要
});

// ページ読み込み完了時に情報を準備
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        // ページが完全に読み込まれた後、少し待ってから情報を取得
        setTimeout(() => {
            getJiraIssueInfo();
        }, 500);
    });
} else {
    // すでに読み込み済みの場合
    setTimeout(() => {
        getJiraIssueInfo();
    }, 100);
}