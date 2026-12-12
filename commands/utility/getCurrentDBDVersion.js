function isValidVersionItem(item) {
    return item?.feedname === 'steam_community_announcements' &&
           !/\bptb\b/i.test(item?.title) &&
           /^(\d+\.\d+\.\d+[a-z]?)\b/i.test(item?.title);
}

function parseVersionFromNews(newsItems) {
    if (!Array.isArray(newsItems)) return null;

    const targetItem = newsItems.find(isValidVersionItem);
    if (!targetItem) return null;

    const match = targetItem.title.match(/^(\d+\.\d+\.\d+[a-z]?)\b/i);
    return match ? match[1] : null;
}

export async function getCurrentDBDVersion() {
    try {
        const url = 'https://api.steampowered.com/ISteamNews/GetNewsForApp/v0002/?appid=381210&count=10&format=json';
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; DBDVersionChecker/1.0)',
            },
        });

        if (!response.ok) {
            throw new Error(`HTTP-Error! Status: ${response.status}`);
        }

        const data = await response.json();
        return parseVersionFromNews(data?.appnews?.newsitems);

    } catch (error) {
        console.error('[ERROR] Could not fetch DBD version:', error);
        return null;
    }
}