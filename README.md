# Razorpay Payment Link Generator Extension

A Chrome browser extension for sales agents to quickly generate Razorpay payment links, UPI-only links, and QR codes.

## Features

- 🔗 **Generate Payment Links**: Create standard payment links that accept all payment methods
- 💳 **UPI-Only Links**: Generate links restricted to UPI payments only
- 📱 **QR Code Generation**: Automatic QR code generation for all payment links
- 📋 **Copy to Clipboard**: One-click copy functionality for easy sharing
- 📊 **Link History**: View and manage recently generated payment links
- 🔒 **Secure Storage**: API credentials stored securely using Chrome's storage API

## Installation

1. **Download the Extension**
   - The extension files are located in `c:\Users\pc\Desktop\Extension`

2. **Load in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the `Extension` folder

3. **Start Using**
   - Click the extension icon in Chrome toolbar
   - The extension is pre-configured with your Razorpay credentials
   - Start generating payment links immediately!

> **Note**: This extension is pre-configured with live Razorpay API credentials. All generated links will be live payment links.

## Usage

### Generate a Payment Link

1. Click the extension icon
2. Enter the payment amount (in ₹)
3. (Optional) Add description, customer name, email, and phone
4. Select link type:
   - **Standard**: Accepts all payment methods
   - **UPI Only**: Restricts to UPI payments only
5. Click "Generate Payment Link"
6. Copy the link or download the QR code

### View Recent Links

- Recent payment links appear at the bottom of the popup
- Click any link to view it again with its QR code
- Use "Clear History" to remove all saved links

## Features in Detail

### Standard Payment Links
- Accept all payment methods (Cards, UPI, Net Banking, Wallets)
- Ideal for customers who prefer different payment options

### UPI-Only Links
- Restricted to UPI payments only
- Perfect for quick UPI transactions
- Lower transaction fees

### QR Code Generation
- Automatically generated for every payment link
- Downloadable as PNG image
- Can be shared via WhatsApp, email, or printed

### Link History
- Stores last 10 generated links
- Shows amount, description, type, and timestamp
- Quick access to previously generated links

## Security

- API credentials are stored locally using Chrome's encrypted storage
- Credentials never leave your machine
- All API calls are made directly to Razorpay's servers
- Uses HTTPS for secure communication

## Troubleshooting

### "Please configure your API credentials first"
- Click the settings icon and enter your Razorpay API credentials

### "Invalid API Key format"
- Ensure your API Key starts with `rzp_test_` or `rzp_live_`

### "Failed to create payment link"
- Verify your API credentials are correct
- Check if your Razorpay account has payment links enabled
- Ensure you have an active internet connection

## Support

For issues related to:
- **Razorpay API**: Contact [Razorpay Support](https://razorpay.com/support/)
- **Extension**: Check the browser console for error messages

## Version

**v1.0.0** - Initial Release

## License

This extension is for internal use by sales agents with valid Razorpay accounts.
