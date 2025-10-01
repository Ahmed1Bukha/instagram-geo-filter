// Function to block a user
async function blockUser(userId, username) {
  try {
    console.log(`🚫 Attempting to block user: ${username} (ID: ${userId})`);
    
    const csrfToken = getCsrfToken();
    const fbDtsgMatch = document.body.innerHTML.match(/"dtsg":{"token":"([^"]+)"/);
    const fbDtsg = fbDtsgMatch ? fbDtsgMatch[1] : '';
    const lsdMatch = document.body.innerHTML.match(/"LSD",\[\],{"token":"([^"]+)"/);
    const lsd = lsdMatch ? lsdMatch[1] : '';
    
    const formData = new URLSearchParams();
    formData.append('av', '17841401428064383');
    formData.append('__d', 'www');
    formData.append('__user', '0');
    formData.append('__a', '1');
    formData.append('__req', '1');
    formData.append('__comet_req', '7');
    formData.append('fb_dtsg', fbDtsg);
    formData.append('jazoest', '25957');
    formData.append('lsd', lsd);
    formData.append('__spin_r', '1027778525');
    formData.append('__spin_b', 'trunk');
    formData.append('__spin_t', Date.now().toString());
    formData.append('fb_api_caller_class', 'RelayModern');
    formData.append('fb_api_req_friendly_name', 'usePolarisBlockManyMutation');
    formData.append('variables', JSON.stringify({
      target_user_ids: [userId.toString()]
    }));
    formData.append('server_timestamps', 'true');
    formData.append('doc_id', '9575321849242740');
    
    const response = await fetch('https://www.instagram.com/graphql/query', {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'content-type': 'application/x-www-form-urlencoded',
        'x-csrftoken': csrfToken,
        'x-fb-friendly-name': 'usePolarisBlockManyMutation',
        'x-fb-lsd': lsd,
        'x-ig-app-id': IG_APP_ID,
        'x-root-field-name': 'xdt_block_many',
      },
      body: formData.toString(),
      credentials: 'include'
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Block response:', data);
      return { success: true, data };
    } else {
      console.error('❌ Block request failed:', response.status);
      return { success: false, error: `HTTP ${response.status}` };
    }
  } catch (error) {
    console.error('❌ Error blocking user:', error);
    return { success: false, error: error.message };
  }
}// Inject CSS styles
const style = document.createElement('style');
style.textContent = `
  .country-detector-badge {
    position: fixed !important;
    top: 80px !important;
    right: 20px !important;
    left: auto !important;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 16px 20px;
    border-radius: 16px;
    font-size: 15px;
    font-weight: 600;
    z-index: 99999;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    animation: slideInRight 0.3s ease-out;
    cursor: default;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-width: 250px;
  }

  .country-detector-location {
    white-space: nowrap;
  }

  .country-detector-block-btn {
    background: rgba(255, 59, 48, 0.9);
    color: white;
    border: none;
    padding: 10px 16px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    font-family: inherit;
  }

  .country-detector-block-btn:hover {
    background: rgba(255, 59, 48, 1);
    transform: scale(1.05);
  }

  .country-detector-block-btn:active {
    transform: scale(0.95);
  }

  .country-detector-block-btn.blocking {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .country-detector-block-btn.blocked {
    background: rgba(52, 199, 89, 0.9);
    cursor: default;
  }

  .country-detector-badge:hover {
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
    transition: all 0.2s ease;
  }

  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @media (max-width: 768px) {
    .country-detector-badge {
      top: 60px;
      right: 10px;
      font-size: 13px;
      padding: 12px 16px;
      min-width: 180px;
    }
  }
`;
document.head.appendChild(style);

// Cache to store user location data
const locationCache = {};
let isProcessing = false;
let currentUsername = null;
let lastProcessedUrl = '';

// Instagram's web app ID (required for API calls)
const IG_APP_ID = '936619743392459';

// Function to get the logged-in username (to filter it out)
let loggedInUsername = null;

async function getLoggedInUsername() {
  if (loggedInUsername) return loggedInUsername;
  
  try {
    // Method 1: Look for username in the Profile link in sidebar
    const profileLinks = document.querySelectorAll('a[href*="instagram.com/"]');
    for (const link of profileLinks) {
      const text = link.textContent?.trim();
      // Check if this is the "Profile" link in the sidebar
      if (text === 'Profile' || link.getAttribute('aria-label')?.includes('Profile')) {
        const match = link.href.match(/instagram\.com\/([a-zA-Z0-9._]+)/);
        if (match && match[1]) {
          loggedInUsername = match[1];
          console.log('  ✅ Found logged-in username from Profile link:', loggedInUsername);
          return loggedInUsername;
        }
      }
    }
    
    // Method 2: Try to get from navigation with profile image
    const navLinks = document.querySelectorAll('nav a[href*="instagram.com/"]');
    for (const link of navLinks) {
      const match = link.href.match(/instagram\.com\/([a-zA-Z0-9._]+)\/?$/);
      if (match && match[1] && link.querySelector('img')) {
        loggedInUsername = match[1];
        console.log('  ✅ Found logged-in username from nav:', loggedInUsername);
        return loggedInUsername;
      }
    }
    
    // Method 3: Check for links with specific patterns in sidebar
    const sidebarLinks = Array.from(document.querySelectorAll('a')).filter(link => {
      return link.textContent?.trim() === 'Profile' && link.href.includes('instagram.com/');
    });
    
    if (sidebarLinks.length > 0) {
      const match = sidebarLinks[0].href.match(/instagram\.com\/([a-zA-Z0-9._]+)/);
      if (match && match[1]) {
        loggedInUsername = match[1];
        console.log('  ✅ Found logged-in username from sidebar:', loggedInUsername);
        return loggedInUsername;
      }
    }
  } catch (error) {
    console.error('Error getting logged-in username:', error);
  }
  
  return loggedInUsername;
}

// Function to extract username from current reel
async function getCurrentReelUsername() {
  console.log('🔎 Trying to find username...');
  console.log('  Current URL:', window.location.href);
  console.log('  Page ready state:', document.readyState);
  
  // Get logged-in username to filter it out
  await getLoggedInUsername();
  if (loggedInUsername) {
    console.log(`  Will filter out logged-in user: @${loggedInUsername}`);
  }
  
  // Method 1: Extract from URL if on specific reel page
  const urlMatch = window.location.pathname.match(/\/reel\/([A-Za-z0-9_-]+)/);
  if (urlMatch) {
    console.log('  On specific reel page, looking for creator...');
  }
  
  // Method 2: Find profile links in the page
  const allLinks = Array.from(document.querySelectorAll('a'));
  console.log(`  Total links on page: ${allLinks.length}`);
  
  const instagramLinks = allLinks.filter(link => link.href && link.href.includes('instagram.com/'));
  console.log(`  Instagram links: ${instagramLinks.length}`);
  
  // Log first 10 Instagram links for debugging
  instagramLinks.slice(0, 10).forEach((link, index) => {
    console.log(`    Link ${index + 1}: ${link.href}`);
  });
  
  // Find profile links (not posts/reels/audio/etc)
  const profileLinks = [];
  
  for (const link of instagramLinks) {
    const href = link.href;
    
    // Skip links with hash fragments pointing to current reel
    if (href.includes('/reels/') && href.includes('#')) {
      continue;
    }
    
    // Extract potential username first
    const match = href.match(/instagram\.com\/([a-zA-Z0-9._]+)/);
    if (!match || !match[1]) continue;
    
    const username = match[1];
    
    // Skip reserved/invalid usernames
    const reservedNames = ['reels', 'explore', 'direct', 'stories', 'accounts', 'create', 'p', 'tv', 'reel'];
    if (reservedNames.includes(username)) {
      continue;
    }
    
    // Skip invalid usernames
    if (username.length === 0 || 
        username.length > 30 || 
        !/^[a-zA-Z0-9._]+$/.test(username)) {
      continue;
    }
    
    // Filter out logged-in user
    if (loggedInUsername && username === loggedInUsername) {
      console.log(`  ⏭️ Skipping logged-in user: @${username}`);
      continue;
    }
    
    // Allow username/reels/ pattern (this is the creator's reels page)
    // But skip: /reel/ID, /audio/, /p/, etc.
    const isCreatorReelsPage = href.match(/instagram\.com\/[a-zA-Z0-9._]+\/reels\/?(\?|$)/);
    const isCreatorProfile = href.match(/instagram\.com\/[a-zA-Z0-9._]+\/?$/);
    const isInvalidPattern = href.match(/\/(reel\/[A-Za-z0-9_-]+|audio\/|p\/|tv\/|stories\/|explore\/|direct\/|accounts\/|create\/)/);
    
    if (isInvalidPattern) {
      continue;
    }
    
    if (!isCreatorReelsPage && !isCreatorProfile) {
      continue;
    }
    
    // Skip if just instagram.com/
    if (href.match(/instagram\.com\/?$/)) {
      continue;
    }
    
    const rect = link.getBoundingClientRect();
    const isInViewport = rect.top >= -200 && rect.top <= window.innerHeight + 200;
    
    // Prioritize links in header area (top 300px of viewport)
    const isInHeader = rect.top >= 0 && rect.top <= 300;
    
    profileLinks.push({
      username: username,
      top: rect.top,
      visible: isInViewport,
      inHeader: isInHeader,
      text: link.textContent?.trim().substring(0, 30),
      href: href,
      element: link
    });
  }
  
  console.log(`  Profile links found: ${profileLinks.length}`);
  profileLinks.forEach((pl, idx) => {
    console.log(`    ${idx + 1}. @${pl.username} - Top: ${Math.round(pl.top)}px - Visible: ${pl.visible} - Header: ${pl.inHeader} - Text: "${pl.text}" - URL: ${pl.href}`);
  });
  
  // Filter out logged-in user from the list
  const filteredLinks = profileLinks.filter(pl => {
    const shouldFilter = pl.username === loggedInUsername;
    if (shouldFilter) {
      console.log(`  🚫 Filtering out: @${pl.username} (logged-in user)`);
    }
    return !shouldFilter;
  });
  
  console.log(`  After filtering: ${filteredLinks.length} links remaining`);
  if (filteredLinks.length > 0) {
    console.log(`  Remaining users:`, filteredLinks.map(pl => `@${pl.username}`).join(', '));
  }
  
  // Prioritize links in header area first
  const headerLinks = filteredLinks.filter(pl => pl.inHeader && pl.visible);
  if (headerLinks.length > 0) {
    const selected = headerLinks[0].username;
    console.log(`  ✅ Selected username from header: ${selected}`);
    return selected;
  }
  
  // Find the best match - prioritize visible links near top of viewport
  const visibleLinks = filteredLinks.filter(pl => pl.visible);
  
  if (visibleLinks.length > 0) {
    // Sort by distance from top (closest to 0, but prefer positive values)
    visibleLinks.sort((a, b) => {
      // Prefer links with positive top values (actually visible on screen)
      if (a.top > 0 && b.top <= 0) return -1;
      if (b.top > 0 && a.top <= 0) return 1;
      return Math.abs(a.top) - Math.abs(b.top);
    });
    const selected = visibleLinks[0].username;
    console.log(`  ✅ Selected username: ${selected} (best visible match)`);
    return selected;
  }
  
  // Fallback: if no visible links, try the first profile link
  if (filteredLinks.length > 0) {
    const selected = filteredLinks[0].username;
    console.log(`  ⚠️ No visible links, using first profile link: ${selected}`);
    return selected;
  }
  
  console.log('  ❌ No username found');
  return null;
}

// Function to get user ID from username
async function getUserId(username) {
  try {
    const response = await fetch(
      `https://www.instagram.com/api/v1/users/web_profile_info/?username=${username}`,
      {
        headers: {
          'x-ig-app-id': IG_APP_ID,
          'x-requested-with': 'XMLHttpRequest',
        },
        credentials: 'include'
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.data.user.id;
  } catch (error) {
    console.error('Error fetching user ID:', error);
    return null;
  }
}

// Function to fetch account info from "About this account" endpoint
async function getAccountInfo(userId, username) {
  try {
    console.log(`📡 Fetching "About this account" info for user: ${username} (ID: ${userId})`);
    
    // Try the About This Account Bloks API
    try {
      const csrfToken = getCsrfToken();
      
      // Get fb_dtsg from page
      const fbDtsgMatch = document.body.innerHTML.match(/"dtsg":{"token":"([^"]+)"/);
      const fbDtsg = fbDtsgMatch ? fbDtsgMatch[1] : '';
      
      // Get lsd from page
      const lsdMatch = document.body.innerHTML.match(/"LSD",\[\],{"token":"([^"]+)"/);
      const lsd = lsdMatch ? lsdMatch[1] : '';
      
      console.log('🔑 Authentication tokens:', {
        csrftoken: csrfToken ? 'Found' : 'Missing',
        fb_dtsg: fbDtsg ? 'Found' : 'Missing',
        lsd: lsd ? 'Found' : 'Missing'
      });
      
      // Build the complete request body matching Instagram's format
      const formData = new URLSearchParams();
      formData.append('__d', 'www');
      formData.append('__user', '0');
      formData.append('__a', '1');
      formData.append('__req', '1');
      formData.append('__comet_req', '7');
      formData.append('fb_dtsg', fbDtsg);
      formData.append('jazoest', '25957');
      formData.append('lsd', lsd);
      formData.append('__spin_r', '1027778525');
      formData.append('__spin_b', 'trunk');
      formData.append('__spin_t', Date.now().toString());
      formData.append('params', JSON.stringify({
        referer_type: "ProfileMore",
        target_user_id: userId.toString()
      }));
      
      const url = `https://www.instagram.com/async/wbloks/fetch/?appid=com.bloks.www.ig.about_this_account&type=app&__bkv=c510c52d2e632f2477f6a1cb69ca1734c0ea54d761300fa1f170bc676047eeca`;
      
      console.log('🔗 Making request with full parameters...');
      
      const bloksResponse = await fetch(url, {
        method: 'POST',
        headers: {
          'accept': '*/*',
          'content-type': 'application/x-www-form-urlencoded',
          'x-csrftoken': csrfToken,
          'x-ig-app-id': IG_APP_ID,
          'x-instagram-ajax': '1',
          'x-requested-with': 'XMLHttpRequest',
          'referer': `https://www.instagram.com/${username}/`,
        },
        body: formData.toString(),
        credentials: 'include'
      });

      console.log('🔗 Response Status:', bloksResponse.status);

      if (bloksResponse.ok) {
        const text = await bloksResponse.text();
        
        // Store in window for easy inspection
        window.lastBloksResponse = text;
        
        console.log('📄 Response length:', text.length, 'characters');
        console.log('📄 First 500 chars:', text.substring(0, 500));
        console.log('📄 Full response stored in: window.lastBloksResponse');
        
        // Check if it's HTML (error page)
        if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
          console.log('❌ Still receiving HTML - Instagram may be blocking extension requests');
          throw new Error('HTML response instead of JSON');
        }
        
        // Remove the "for (;;);" prefix that Instagram adds
        const cleanText = text.replace(/^for \(;;\);/, '');
        console.log('📦 Cleaned response (first 300 chars):', cleanText.substring(0, 300));
        
        try {
          const data = JSON.parse(cleanText);
          
          let countryName = null;
          let dateJoined = null;
          
          // Method 1: Look in the layout.bloks_payload.data array for country
          if (data.payload?.layout?.bloks_payload?.data) {
            const dataArray = data.payload.layout.bloks_payload.data;
            
            for (const item of dataArray) {
              // Look for the country key
              if (item.data?.key?.includes('about_this_account_country') && item.data.initial) {
                countryName = item.data.initial;
                console.log('🌍 Found country from Bloks data:', countryName);
                break;
              }
            }
          }
          
          // Method 2: Search through the entire JSON string as fallback
          if (!countryName) {
            const jsonStr = JSON.stringify(data);
            
            // Look for "Account based in" text followed by country
            const accountBasedMatch = jsonStr.match(/"text":"Account based in"[^}]+?"text":"([^"]+)"/);
            if (accountBasedMatch && accountBasedMatch[1] !== 'Not shared') {
              countryName = accountBasedMatch[1];
              console.log('🌍 Found country from text field:', countryName);
            }
            
            // Also try direct pattern matching
            if (!countryName) {
              const countryMatch = jsonStr.match(/"about_this_account_country[^}]+?"initial":"([^"]+)"/);
              if (countryMatch) {
                countryName = countryMatch[1];
                console.log('🌍 Found country from pattern match:', countryName);
              }
            }
          }
          
          // Extract date joined while we're here
          const dateMatch = JSON.stringify(data).match(/"text":"Date joined"[^}]+?"text":"([^"]+)"/);
          if (dateMatch) {
            dateJoined = dateMatch[1];
            console.log('📅 Date joined:', dateJoined);
          }
          
          if (countryName) {
            return {
              country: countryName,
              city: null,
              dateJoined: dateJoined,
              source: 'bloks'
            };
          }
        } catch (e) {
          console.log('⚠️ Error parsing Bloks response:', e.message);
        }
      } else {
        console.log('⚠️ Bloks API returned status:', bloksResponse.status);
      }
    } catch (e) {
      console.log('⚠️ Bloks API request failed:', e.message);
    }
    
    // Fallback: Get from user profile bio
    try {
      const profileResponse = await fetch(
        `https://www.instagram.com/api/v1/users/web_profile_info/?username=${username}`,
        {
          headers: {
            'x-ig-app-id': IG_APP_ID,
            'x-requested-with': 'XMLHttpRequest',
          },
          credentials: 'include'
        }
      );

      if (profileResponse.ok) {
        const data = await profileResponse.json();
        const user = data.data.user;
        
        console.log('📦 Profile data:', {
          bio: user.biography?.substring(0, 100),
          category: user.category_name
        });
        
        // Try to extract location from bio
        let locationFromBio = null;
        if (user.biography) {
          locationFromBio = extractLocationFromBio(user.biography);
        }
        
        if (locationFromBio) {
          return {
            country: locationFromBio,
            city: null,
            bio: user.biography,
            category: user.category_name,
            source: 'profile_bio'
          };
        }
      }
    } catch (e) {
      console.log('⚠️ Profile API failed:', e.message);
    }
    
    return null;
    
  } catch (error) {
    console.error('❌ Error fetching account info:', error);
    return null;
  }
}

// Helper function to get CSRF token
function getCsrfToken() {
  const cookies = document.cookie.split(';');
  for (let cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === 'csrftoken') {
      return value;
    }
  }
  return '';
}

// Helper function to extract location from bio text
function extractLocationFromBio(bio) {
  // Common patterns with flag emojis and location keywords
  const patterns = [
    { regex: /🇺🇸|USA|United States|America/i, name: '🇺🇸 USA' },
    { regex: /🇸🇦|Saudi Arabia|KSA|السعودية|الرياض|جدة|الدمام/i, name: '🇸🇦 Saudi Arabia' },
    { regex: /🇦🇪|UAE|Dubai|Abu Dhabi|دبي|الإمارات/i, name: '🇦🇪 UAE' },
    { regex: /🇬🇧|UK|United Kingdom|London|England/i, name: '🇬🇧 UK' },
    { regex: /🇨🇦|Canada/i, name: '🇨🇦 Canada' },
    { regex: /🇦🇺|Australia/i, name: '🇦🇺 Australia' },
    { regex: /🇮🇳|India/i, name: '🇮🇳 India' },
    { regex: /🇧🇷|Brazil/i, name: '🇧🇷 Brazil' },
    { regex: /🇫🇷|France|Paris/i, name: '🇫🇷 France' },
    { regex: /🇩🇪|Germany|Berlin/i, name: '🇩🇪 Germany' },
    { regex: /🇮🇹|Italy|Rome/i, name: '🇮🇹 Italy' },
    { regex: /🇪🇸|Spain|Madrid|Barcelona/i, name: '🇪🇸 Spain' },
    { regex: /🇲🇽|Mexico/i, name: '🇲🇽 Mexico' },
    { regex: /🇯🇵|Japan|Tokyo/i, name: '🇯🇵 Japan' },
    { regex: /🇰🇷|South Korea|Seoul/i, name: '🇰🇷 South Korea' },
    { regex: /🇨🇳|China|Beijing/i, name: '🇨🇳 China' },
    { regex: /🇪🇬|Egypt|Cairo|مصر|القاهرة/i, name: '🇪🇬 Egypt' },
    { regex: /🇿🇦|South Africa/i, name: '🇿🇦 South Africa' },
    { regex: /🇦🇷|Argentina/i, name: '🇦🇷 Argentina' },
    { regex: /🇹🇷|Turkey|Türkiye|تركيا/i, name: '🇹🇷 Turkey' },
    { regex: /🇵🇭|Philippines|Manila/i, name: '🇵🇭 Philippines' },
    { regex: /🇮🇩|Indonesia|Jakarta/i, name: '🇮🇩 Indonesia' },
    { regex: /🇵🇰|Pakistan|باكستان/i, name: '🇵🇰 Pakistan' },
    { regex: /🇯🇴|Jordan|الأردن|عمان/i, name: '🇯🇴 Jordan' },
    { regex: /🇱🇧|Lebanon|لبنان|بيروت/i, name: '🇱🇧 Lebanon' },
    { regex: /🇮🇶|Iraq|العراق|بغداد/i, name: '🇮🇶 Iraq' },
    { regex: /🇰🇼|Kuwait|الكويت/i, name: '🇰🇼 Kuwait' },
    { regex: /🇶🇦|Qatar|قطر/i, name: '🇶🇦 Qatar' },
    { regex: /🇧🇭|Bahrain|البحرين/i, name: '🇧🇭 Bahrain' },
    { regex: /🇴🇲|Oman|عمان/i, name: '🇴🇲 Oman' },
    { regex: /🇾🇪|Yemen|اليمن/i, name: '🇾🇪 Yemen' },
    { regex: /🇸🇾|Syria|سوريا|دمشق/i, name: '🇸🇾 Syria' },
    { regex: /🇲🇦|Morocco|المغرب/i, name: '🇲🇦 Morocco' },
    { regex: /🇩🇿|Algeria|الجزائر/i, name: '🇩🇿 Algeria' },
    { regex: /🇹🇳|Tunisia|تونس/i, name: '🇹🇳 Tunisia' },
  ];

  for (const pattern of patterns) {
    if (pattern.regex.test(bio)) {
      console.log(`📍 Extracted location from bio: ${pattern.name}`);
      return pattern.name;
    }
  }

  return null;
}

// Function to get country name from country code
function getCountryName(countryCode) {
  const countries = {
    '1': '🇺🇸 USA',
    '7': '🇷🇺 Russia',
    '20': '🇪🇬 Egypt',
    '27': '🇿🇦 South Africa',
    '30': '🇬🇷 Greece',
    '31': '🇳🇱 Netherlands',
    '32': '🇧🇪 Belgium',
    '33': '🇫🇷 France',
    '34': '🇪🇸 Spain',
    '36': '🇭🇺 Hungary',
    '39': '🇮🇹 Italy',
    '40': '🇷🇴 Romania',
    '41': '🇨🇭 Switzerland',
    '43': '🇦🇹 Austria',
    '44': '🇬🇧 UK',
    '45': '🇩🇰 Denmark',
    '46': '🇸🇪 Sweden',
    '47': '🇳🇴 Norway',
    '48': '🇵🇱 Poland',
    '49': '🇩🇪 Germany',
    '51': '🇵🇪 Peru',
    '52': '🇲🇽 Mexico',
    '53': '🇨🇺 Cuba',
    '54': '🇦🇷 Argentina',
    '55': '🇧🇷 Brazil',
    '56': '🇨🇱 Chile',
    '57': '🇨🇴 Colombia',
    '58': '🇻🇪 Venezuela',
    '60': '🇲🇾 Malaysia',
    '61': '🇦🇺 Australia',
    '62': '🇮🇩 Indonesia',
    '63': '🇵🇭 Philippines',
    '64': '🇳🇿 New Zealand',
    '65': '🇸🇬 Singapore',
    '66': '🇹🇭 Thailand',
    '81': '🇯🇵 Japan',
    '82': '🇰🇷 South Korea',
    '84': '🇻🇳 Vietnam',
    '86': '🇨🇳 China',
    '90': '🇹🇷 Turkey',
    '91': '🇮🇳 India',
    '92': '🇵🇰 Pakistan',
    '93': '🇦🇫 Afghanistan',
    '94': '🇱🇰 Sri Lanka',
    '95': '🇲🇲 Myanmar',
    '98': '🇮🇷 Iran',
    '212': '🇲🇦 Morocco',
    '213': '🇩🇿 Algeria',
    '216': '🇹🇳 Tunisia',
    '218': '🇱🇾 Libya',
    '220': '🇬🇲 Gambia',
    '221': '🇸🇳 Senegal',
    '234': '🇳🇬 Nigeria',
    '254': '🇰🇪 Kenya',
    '255': '🇹🇿 Tanzania',
    '256': '🇺🇬 Uganda',
    '351': '🇵🇹 Portugal',
    '352': '🇱🇺 Luxembourg',
    '353': '🇮🇪 Ireland',
    '354': '🇮🇸 Iceland',
    '358': '🇫🇮 Finland',
    '370': '🇱🇹 Lithuania',
    '371': '🇱🇻 Latvia',
    '372': '🇪🇪 Estonia',
    '380': '🇺🇦 Ukraine',
    '420': '🇨🇿 Czech Republic',
    '421': '🇸🇰 Slovakia',
    '501': '🇧🇿 Belize',
    '502': '🇬🇹 Guatemala',
    '503': '🇸🇻 El Salvador',
    '504': '🇭🇳 Honduras',
    '505': '🇳🇮 Nicaragua',
    '506': '🇨🇷 Costa Rica',
    '507': '🇵🇦 Panama',
    '591': '🇧🇴 Bolivia',
    '593': '🇪🇨 Ecuador',
    '595': '🇵🇾 Paraguay',
    '598': '🇺🇾 Uruguay',
    '852': '🇭🇰 Hong Kong',
    '853': '🇲🇴 Macau',
    '855': '🇰🇭 Cambodia',
    '856': '🇱🇦 Laos',
    '880': '🇧🇩 Bangladesh',
    '886': '🇹🇼 Taiwan',
    '960': '🇲🇻 Maldives',
    '961': '🇱🇧 Lebanon',
    '962': '🇯🇴 Jordan',
    '963': '🇸🇾 Syria',
    '964': '🇮🇶 Iraq',
    '965': '🇰🇼 Kuwait',
    '966': '🇸🇦 Saudi Arabia',
    '967': '🇾🇪 Yemen',
    '968': '🇴🇲 Oman',
    '971': '🇦🇪 UAE',
    '972': '🇮🇱 Israel',
    '973': '🇧🇭 Bahrain',
    '974': '🇶🇦 Qatar',
    '975': '🇧🇹 Bhutan',
    '976': '🇲🇳 Mongolia',
    '977': '🇳🇵 Nepal',
    '992': '🇹🇯 Tajikistan',
    '993': '🇹🇲 Turkmenistan',
    '994': '🇦🇿 Azerbaijan',
    '995': '🇬🇪 Georgia',
    '996': '🇰🇬 Kyrgyzstan',
    '998': '🇺🇿 Uzbekistan'
  };
  
  return countries[countryCode] || `Code: ${countryCode}`;
}

// Function to get user location info
async function getUserLocationInfo(username) {
  if (locationCache[username]) {
    console.log('✨ Using cached location for', username);
    return locationCache[username];
  }

  try {
    // First get user ID
    const userId = await getUserId(username);
    if (!userId) {
      console.log('❌ Could not get user ID');
      return null;
    }

    // Then get account info which includes country
    const accountInfo = await getAccountInfo(userId, username);
    
    if (accountInfo) {
      console.log(`✅ Location data retrieved via ${accountInfo.source}`);
      locationCache[username] = accountInfo;
      return accountInfo;
    }

    return null;
  } catch (error) {
    console.error('Error getting location info:', error);
    return null;
  }
}

// Function to create and display the country badge
function displayCountryInfo(username, locationInfo) {
  // Remove existing badge if present
  const existingBadge = document.querySelector('.country-detector-badge');
  if (existingBadge) {
    existingBadge.remove();
  }

  const badge = document.createElement('div');
  badge.className = 'country-detector-badge';
  
  // Location text
  const locationDiv = document.createElement('div');
  locationDiv.className = 'country-detector-location';
  
  let displayText = '📍 ';
  let titleText = `User: @${username}\n`;
  
  if (locationInfo.country) {
    displayText += locationInfo.country;
    titleText += `Country: ${locationInfo.country}\n`;
    titleText += `Source: ${locationInfo.source === 'bloks' ? 'Instagram API' : 'User Bio'}`;
  }
  
  if (locationInfo.city) {
    if (locationInfo.country) {
      displayText += ` • ${locationInfo.city}`;
    } else {
      displayText += locationInfo.city;
    }
    titleText += `City: ${locationInfo.city}\n`;
  }
  
  if (!locationInfo.country && !locationInfo.city) {
    displayText += 'Not available';
    titleText += 'Location not shared by user';
    badge.style.opacity = '0.7';
  }

  locationDiv.textContent = displayText;
  locationDiv.title = titleText;
  badge.appendChild(locationDiv);
  
  // Block button
  const blockBtn = document.createElement('button');
  blockBtn.className = 'country-detector-block-btn';
  blockBtn.textContent = '🚫 Block User';
  blockBtn.onclick = async () => {
    if (blockBtn.classList.contains('blocking') || blockBtn.classList.contains('blocked')) {
      return;
    }
    
    blockBtn.classList.add('blocking');
    blockBtn.textContent = '⏳ Blocking...';
    
    // Get user ID
    const userId = await getUserId(username);
    if (!userId) {
      blockBtn.textContent = '❌ Failed';
      setTimeout(() => {
        blockBtn.classList.remove('blocking');
        blockBtn.textContent = '🚫 Block User';
      }, 2000);
      return;
    }
    
    const result = await blockUser(userId, username);
    
    if (result.success) {
      blockBtn.classList.remove('blocking');
      blockBtn.classList.add('blocked');
      blockBtn.textContent = '✓ Blocked';
      console.log(`✅ Successfully blocked @${username}`);
      
      // Auto-hide badge after 3 seconds
      setTimeout(() => {
        badge.style.transition = 'opacity 0.5s';
        badge.style.opacity = '0';
        setTimeout(() => badge.remove(), 500);
      }, 3000);
    } else {
      blockBtn.classList.remove('blocking');
      blockBtn.textContent = '❌ Failed';
      console.error(`❌ Failed to block @${username}:`, result.error);
      setTimeout(() => {
        blockBtn.textContent = '🚫 Block User';
      }, 2000);
    }
  };
  
  badge.appendChild(blockBtn);
  document.body.appendChild(badge);
  
  // Auto-hide after 10 seconds if no location found and user doesn't interact
  if (!locationInfo.country && !locationInfo.city) {
    setTimeout(() => {
      if (badge.parentElement && !blockBtn.classList.contains('blocking')) {
        badge.style.transition = 'opacity 0.5s';
        badge.style.opacity = '0';
        setTimeout(() => badge.remove(), 500);
      }
    }, 10000);
  }
}

// Main function to process current reel
async function processCurrentReel() {
  if (isProcessing) {
    console.log('⏳ Already processing, skipping...');
    return;
  }
  
  isProcessing = true;

  try {
    const username = await getCurrentReelUsername(); // Now async
    console.log('🔍 Country Detector: Found username:', username);
    
    if (username && username !== currentUsername) {
      currentUsername = username;
      
      console.log('📡 Country Detector: Fetching location info for', username);
      const locationInfo = await getUserLocationInfo(username);
      console.log('📍 Country Detector: Location info:', locationInfo);
      
      if (locationInfo) {
        displayCountryInfo(username, locationInfo);
        console.log('✅ Country Detector: Badge displayed!');
      }
    } else if (username === currentUsername) {
      console.log('⏭️ Same user, skipping...');
    } else {
      console.log('❌ Country Detector: No username found on this page');
    }
  } catch (error) {
    console.error('❌ Country Detector Error:', error);
  } finally {
    setTimeout(() => {
      isProcessing = false;
    }, 500);
  }
}

// Improved detection using Intersection Observer for videos
function setupVideoObserver() {
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.5
  };

  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        console.log('👁️ Video became visible, waiting for content to load...');
        // Wait a bit longer for content to fully render
        setTimeout(() => {
          console.log('⏰ Starting username detection...');
          processCurrentReel();
        }, 800);
      }
    });
  }, observerOptions);

  // Observe all current and future videos
  const observeVideos = () => {
    const videos = document.querySelectorAll('video');
    console.log(`🎥 Found ${videos.length} videos on page`);
    videos.forEach(video => {
      if (!video.hasAttribute('data-observed')) {
        video.setAttribute('data-observed', 'true');
        videoObserver.observe(video);
        console.log('  👀 Now observing a video element');
      }
    });
  };

  // Initial observation
  observeVideos();

  // Watch for new videos being added
  const mutationObserver = new MutationObserver((mutations) => {
    // Debounce to avoid too many calls
    clearTimeout(mutationObserver.timeout);
    mutationObserver.timeout = setTimeout(observeVideos, 500);
  });
  
  mutationObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Listen for URL changes
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    console.log('🔄 URL changed:', url);
    currentUsername = null;
    initializeExtension();
  }
}).observe(document, { subtree: true, childList: true });

// Initialize extension
function initializeExtension() {
  const path = window.location.pathname;
  if (path.includes('/reels/') || path.includes('/reel/')) {
    console.log('🎬 On reels page, initializing...');
    console.log('   Waiting 2 seconds for page to fully load...');
    
    // Wait for page to be fully ready
    setTimeout(() => {
      console.log('   Setting up observers...');
      setupVideoObserver();
      
      // Try immediate detection
      setTimeout(() => {
        console.log('   Attempting first detection...');
        processCurrentReel();
      }, 1000);
    }, 2000);
  }
}

// Start
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeExtension);
} else {
  initializeExtension();
}

console.log('🚀 Instagram Country Detector loaded!');