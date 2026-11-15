export const parseM3U = m3uContent => {
  if (!m3uContent || !m3uContent.includes('#EXTM3U')) {
    throw new Error('Invalid M3U file format');
  }

  const lines = m3uContent.split(/\r?\n/);
  const channels = [];
  const categoriesSet = new Set(['All']);
  let currentChannel = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (line.startsWith('#EXTINF:')) {
      // Extract attributes
      const tvgIdMatch = line.match(/tvg-id="([^"]*)"/i);
      const tvgNameMatch = line.match(/tvg-name="([^"]*)"/i);
      const tvgLogoMatch = line.match(/tvg-logo="([^"]*)"/i);
      const groupTitleMatch = line.match(/group-title="([^"]*)"/i);
      const userAgentMatch = line.match(/http-user-agent="([^"]*)"/i);

      // Extract channel display name (text after the last comma)
      const commaIndex = line.lastIndexOf(',');
      const displayName =
        commaIndex !== -1
          ? line.substring(commaIndex + 1).trim()
          : 'Unknown Channel';

      const category =
        groupTitleMatch && groupTitleMatch[1]
          ? groupTitleMatch[1].trim()
          : 'Uncategorized';
      categoriesSet.add(category);

      currentChannel = {
        id: `ch_${Date.now()}_${i}`,
        name: displayName || (tvgNameMatch ? tvgNameMatch[1] : 'Channel'),
        tvgId: tvgIdMatch ? tvgIdMatch[1] : '',
        logo: tvgLogoMatch ? tvgLogoMatch[1] : null,
        category: category,
        userAgent: userAgentMatch ? userAgentMatch[1] : null,
        url: '',
      };
    } else if (
      line.startsWith('#EXTVLCOPT:http-user-agent=') &&
      currentChannel
    ) {
      currentChannel.userAgent = line
        .replace('#EXTVLCOPT:http-user-agent=', '')
        .trim();
    } else if (!line.startsWith('#') && currentChannel) {
      currentChannel.url = line;
      channels.push(currentChannel);
      currentChannel = null;
    }
  }

  return {
    channels,
    categories: Array.from(categoriesSet),
    totalCount: channels.length,
  };
};
