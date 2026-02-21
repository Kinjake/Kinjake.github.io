// 18歳以上確認
function confirmAge() {
    localStorage.setItem('ageVerified', 'true');
    document.getElementById('age-verification').style.display = 'none';
    document.getElementById('main-content').style.display = 'block';
}

function denyAge() {
    alert('18歳未満の方は閲覧できません。');
    window.location.href = 'https://www.google.com';
}

// ページ読み込み時の年齢確認
window.addEventListener('load', function() {
    const ageVerified = localStorage.getItem('ageVerified');
    if (ageVerified === 'true') {
        document.getElementById('age-verification').style.display = 'none';
        document.getElementById('main-content').style.display = 'block';
    }
});

// スムーズスクロール
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// FANZA API連携（将来的に実装）
async function loadFanzaItems() {
    try {
        // ここでFANZA APIを呼び出す
        // const response = await fetch('/api/fanza/popular');
        // const data = await response.json();
        // レビューカードを動的に生成
    } catch (error) {
        console.error('Failed to load FANZA items:', error);
    }
}

// ページ読み込み時にFANZAアイテムを読み込む
window.addEventListener('load', loadFanzaItems);

// アフィリエイトリンクのクリック追跡
function trackAffiliateClick(contentId, source) {
    // Google Analyticsなどで追跡
    if (typeof gtag !== 'undefined') {
        gtag('event', 'click', {
            'event_category': 'affiliate',
            'event_label': contentId,
            'value': source
        });
    }
    
    // 独自の追跡システム
    console.log(`Affiliate click tracked: ${contentId} from ${source}`);
}

// レビューカードのクリックイベント
document.querySelectorAll('.read-more').forEach(link => {
    link.addEventListener('click', function(e) {
        const contentId = this.getAttribute('href').substring(1);
        trackAffiliateClick(contentId, 'review_card');
    });
});

// ランキングアイテムのクリックイベント
document.querySelectorAll('.ranking-item').forEach(item => {
    item.addEventListener('click', function() {
        const title = this.querySelector('.title').textContent;
        trackAffiliateClick(title, 'ranking');
    });
});

// 検索機能（将来的に実装）
function searchReviews(keyword) {
    // レビューの検索機能
    console.log(`Searching for: ${keyword}`);
}

// タグフィルター機能（将来的に実装）
function filterByTag(tag) {
    // タグによるフィルター機能
    console.log(`Filtering by tag: ${tag}`);
}

// ページのパフォーマンス監視
window.addEventListener('load', function() {
    const loadTime = performance.now();
    console.log(`Page load time: ${loadTime}ms`);
    
    // パフォーマンスデータを送信
    if (typeof gtag !== 'undefined') {
        gtag('event', 'page_load_time', {
            'event_category': 'performance',
            'value': Math.round(loadTime)
        });
    }
});

// エラーハンドリング
window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.error);
    
    // エラーを追跡
    if (typeof gtag !== 'undefined') {
        gtag('event', 'javascript_error', {
            'event_category': 'error',
            'event_label': e.message
        });
    }
});

// オフライン対応
window.addEventListener('online', function() {
    console.log('Back online!');
    // オフライン中のデータを同期
});

window.addEventListener('offline', function() {
    console.log('Gone offline!');
    // オフラインモードのUIを表示
});

// Service Worker登録（将来的に実装）
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('SW registered: ', registration);
            })
            .catch(function(registrationError) {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
