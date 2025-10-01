# Instagram Reel Country Detector

A browser extension that shows the country/location of Instagram reel creators with a quick block option.


<img width="1990" height="1303" alt="Group 22" src="https://github.com/user-attachments/assets/f5a43340-cbbc-45c7-a587-7af958db4ad8" />

## Features

- 🌍 **Country Detection**: Automatically displays the country of origin for reel creators
- 🚫 **Quick Block**: One-click block button to instantly block users
- 🎯 **Real-time Updates**: Badge updates as you scroll through reels
- 📍 **Multiple Sources**: Uses Instagram's "About This Account" API and bio analysis
- 🎨 **Clean UI**: Non-intrusive badge in the top-right corner

## Installation

### Chrome/Edge

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Select the extension folder
6. Navigate to Instagram and browse reels

### Firefox

1. Download or clone this repository
2. Open Firefox and go to `about:debugging#/runtime/this-firefox`
3. Click "Load Temporary Add-on"
4. Select the `manifest.json` file
5. Navigate to Instagram and browse reels

## Usage

1. Log into Instagram on your browser
2. Navigate to any reel (instagram.com/reels/)
3. A badge will appear in the top-right showing the creator's country
4. Click the "🚫 Block User" button to instantly block them

## How It Works

The extension:
1. Detects when you view a reel
2. Extracts the creator's username
3. Queries Instagram's "About This Account" API for location data
4. Falls back to bio analysis if API data unavailable
5. Displays the country in a clean badge overlay
6. Provides instant blocking via Instagram's official block API

## Files Structure

```
instagram-reel-country-detector/
├── manifest.json       # Extension configuration
├── content.js          # Main extension logic
├── icon16.png          # Extension icon (16x16)
├── icon48.png          # Extension icon (48x48)
├── icon128.png         # Extension icon (128x128)
└── README.md           # Documentation
```

## Privacy & Security

- **No data collection**: All processing happens locally in your browser
- **No external servers**: Uses only Instagram's official APIs
- **Session-based**: Works with your existing Instagram login
- **No stored credentials**: Uses browser cookies automatically

## Supported Countries

The extension can detect 50+ countries including:
- 🇺🇸 USA
- 🇸🇦 Saudi Arabia
- 🇦🇪 UAE
- 🇬🇧 UK
- 🇮🇳 India
- 🇧🇷 Brazil
- And many more...

## Limitations

- Requires active Instagram login
- Only works on Instagram web (instagram.com)
- Location data depends on user's privacy settings
- Some users may not have location data available

## Troubleshooting

**Badge not appearing:**
- Make sure you're logged into Instagram
- Refresh the page
- Check browser console for errors

**Block button not working:**
- Ensure you're still logged in
- Check if Instagram's API is accessible
- Try refreshing the page

**Location shows "Not available":**
- User hasn't shared their location
- Privacy settings prevent access
- Fallback to bio detection didn't find location keywords

## Development

To modify the extension:

1. Edit `content.js` for functionality changes
2. Update `manifest.json` for permissions or metadata
3. Reload extension in `chrome://extensions/`

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Disclaimer

This extension is for educational purposes. Use responsibly and respect Instagram's Terms of Service. The extension uses Instagram's official APIs but automated actions may violate their policies.

## License

MIT License - feel free to use and modify as needed.

## Credits

Created to help users filter content based on geographic preferences while browsing Instagram reels.

---

**Note**: This is an unofficial extension and is not affiliated with Instagram or Meta.
