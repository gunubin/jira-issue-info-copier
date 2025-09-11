// JiraページからIssue情報を取得
function getJiraIssueInfo() {
    let title = '';
    let issueKey = '';

    // URLからIssueキーを取得
    const url = window.location.href;
    
    // 通常のissueページのパターン (/browse/ISSUE-123)
    const browseMatch = url.match(/\/browse\/([A-Z]+-\d+)/i);
    if (browseMatch && browseMatch[1]) {
        issueKey = browseMatch[1];
    }
    
    // バックログやボード画面でのパターン (?selectedIssue=ISSUE-123)
    if (!issueKey) {
        const selectedMatch = url.match(/selectedIssue=([A-Z]+-\d+)/i);
        if (selectedMatch && selectedMatch[1]) {
            issueKey = selectedMatch[1];
        }
    }
    
    // モーダルやサイドパネルのパターン (/issues/ISSUE-123)
    if (!issueKey) {
        const issuesMatch = url.match(/\/issues\/([A-Z]+-\d+)/i);
        if (issuesMatch && issuesMatch[1]) {
            issueKey = issuesMatch[1];
        }
    }

    // Jiraのタイトルセレクタ（新旧のUIに対応）
    const titleSelectors = [
        // 新しいUI（Cloud版）
        '[data-testid="issue.views.issue-base.foundation.summary.heading"]',
        '[data-testid="issue.views.issue-base.foundation.breadcrumbs.current-issue.item"]',
        'h1[data-testid*="summary"]',
        '[data-testid="issue.common.component.permalink-button.button.copy-link-button-wrapper"]',
        
        // サイドパネル/モーダル用のセレクタ
        '[data-testid="issue.views.issue-details.issue-layout.foundation.summary"]',
        '[data-testid="issue-quick-view-summary"]',
        '.issue-view-summary',
        '[role="dialog"] h1',
        '[aria-modal="true"] h1',
        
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

    // issueキーがまだ見つからない場合、ページ内から探す
    if (!issueKey) {
        // issueキーを表示している要素のセレクタ
        const keySelectors = [
            '[data-testid="issue.views.issue-base.foundation.breadcrumbs.breadcrumb-current-issue-container"]',
            '[data-testid="issue-key"]',
            '.issue-link',
            'a[href*="/browse/"]',
            '[aria-label*="Issue key"]'
        ];
        
        for (const selector of keySelectors) {
            try {
                const element = document.querySelector(selector);
                if (element) {
                    const text = element.textContent || element.innerText;
                    const keyMatch = text && text.match(/([A-Z]+-\d+)/i);
                    if (keyMatch && keyMatch[1]) {
                        issueKey = keyMatch[1];
                        break;
                    }
                }
            } catch (e) {
                console.debug('Key selector failed:', selector, e);
            }
        }
    }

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