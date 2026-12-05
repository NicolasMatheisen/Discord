export async function getCurrentDBDVersion() {
    try {
        const url = 'https://api.steampowered.com/ISteamNews/GetNewsForApp/v0002/?appid=381210&count=10&format=json';
        
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; DBDVersionChecker/1.0)'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP-Error! Status: ${response.status}`);
        }

        const data = await response.json();
        
        for (const item of data.appnews.newsitems) {
            if (item.feedname !== 'steam_community_announcements') {
                continue;
            }

            if (/\bptb\b/i.test(item.title)) {
                continue;
            }

            const match = item.title.match(/^(\d+\.\d+\.\d+[a-z]?)\b/i);
            if (match) {
                return match[1];
            }
        }
        
        return null;
        
    } catch (error) {
        console.error('[ERROR] Could not fetch DBD version:', error);
        return null;
    }
}