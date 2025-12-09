// Hardcoded API Credentials
const RAZORPAY_API_KEY = '';
const RAZORPAY_API_SECRET = '';

// DOM Elements
const statusMessage = document.getElementById('statusMessage');
const generateBtn = document.getElementById('generateBtn');
const linkDisplay = document.getElementById('linkDisplay');
const generatedLinkInput = document.getElementById('generatedLink');
const copyLinkBtn = document.getElementById('copyLinkBtn');
const qrCodeContainer = document.getElementById('qrCode');
const downloadQRBtn = document.getElementById('downloadQRBtn');
const recentLinksSection = document.getElementById('recentLinks');
const linksListContainer = document.getElementById('linksList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

// State
let currentQRImageUrl = null;
let currentLink = null;

// Initialize
document.addEventListener('DOMContentLoaded', init);

async function init() {
    loadRecentLinks();

    // Event Listeners
    generateBtn.addEventListener('click', generatePaymentLink);
    copyLinkBtn.addEventListener('click', copyLink);
    downloadQRBtn.addEventListener('click', downloadQR);
    clearHistoryBtn.addEventListener('click', clearHistory);
}

// Payment Link Generation
async function generatePaymentLink() {
    const amount = document.getElementById('amount').value.trim();
    const description = document.getElementById('description').value.trim();
    const customerName = document.getElementById('customerName').value.trim();
    const customerEmail = document.getElementById('customerEmail').value.trim();
    const customerPhone = document.getElementById('customerPhone').value.trim();
    const linkType = document.querySelector('input[name="linkType"]:checked').value;

    if (!amount || amount <= 0) {
        showMessage(statusMessage, 'Please enter a valid amount.', 'error');
        return;
    }

    generateBtn.classList.add('loading');
    generateBtn.disabled = true;
    statusMessage.classList.add('hidden');

    try {
        const payload = {
            amount: parseInt(amount) * 100,
            currency: 'INR',
            description: description || 'Payment Link'
        };

        if (customerName || customerEmail || customerPhone) {
            payload.customer = {};
            if (customerName) payload.customer.name = customerName;
            if (customerEmail) payload.customer.email = customerEmail;
            if (customerPhone) payload.customer.contact = customerPhone;
        }

        if (linkType === 'upi') {
            payload.options = {
                checkout: {
                    method: {
                        netbanking: 0,
                        card: 0,
                        upi: 1,
                        wallet: 0
                    }
                }
            };
        }

        const response = await fetch('https://api.razorpay.com/v1/payment_links', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Basic ' + btoa(RAZORPAY_API_KEY + ':' + RAZORPAY_API_SECRET)
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.description || 'Failed to create payment link');
        }

        const data = await response.json();
        currentLink = data.short_url;

        displayPaymentLink(currentLink, amount, description, linkType);

        await saveToHistory({
            link: currentLink,
            amount: amount,
            description: description || 'Payment Link',
            linkType: linkType,
            timestamp: new Date().toISOString()
        });

        loadRecentLinks();
        showMessage(statusMessage, 'Payment link generated successfully!', 'success');

    } catch (error) {
        console.error('Error generating payment link:', error);
        showMessage(statusMessage, 'Error: ' + error.message, 'error');
    } finally {
        generateBtn.classList.remove('loading');
        generateBtn.disabled = false;
    }
}

function displayPaymentLink(link, amount, description, linkType) {
    generatedLinkInput.value = link;
    linkDisplay.classList.remove('hidden');

    generateQRCode(link, amount, description);
    linkDisplay.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function generateQRCode(paymentLink, amount, description) {
    qrCodeContainer.innerHTML = '<div style="padding: 20px; text-align: center; color: #666;">Generating QR Code...</div>';

    try {
        const payload = {
            type: 'upi_qr',
            name: description || 'Payment',
            usage: 'single_use',
            fixed_amount: true,
            payment_amount: parseInt(amount) * 100,
            description: description || 'Payment Link',
            notes: {
                payment_link: paymentLink
            }
        };

        const response = await fetch('https://api.razorpay.com/v1/payments/qr_codes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Basic ' + btoa(RAZORPAY_API_KEY + ':' + RAZORPAY_API_SECRET)
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error('Failed to generate QR code');
        }

        const data = await response.json();
        currentQRImageUrl = data.image_url;

        qrCodeContainer.innerHTML = `
            <img src="${data.image_url}" alt="Payment QR Code" style="max-width: 200px; border-radius: 8px;">
        `;

    } catch (error) {
        console.error('QR Code generation error:', error);
        qrCodeContainer.innerHTML = '<div style="padding: 20px; text-align: center; color: #f44336;">Failed to generate QR code</div>';
    }
}

async function copyLink() {
    try {
        await navigator.clipboard.writeText(generatedLinkInput.value);

        const originalHTML = copyLinkBtn.innerHTML;
        copyLinkBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
            </svg>
        `;
        copyLinkBtn.style.background = '#4CAF50';

        setTimeout(() => {
            copyLinkBtn.innerHTML = originalHTML;
            copyLinkBtn.style.background = '';
        }, 2000);

    } catch (error) {
        console.error('Copy failed:', error);
        showMessage(statusMessage, 'Failed to copy link', 'error');
    }
}

async function downloadQR() {
    if (!currentQRImageUrl) return;

    try {
        const response = await fetch(currentQRImageUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `payment-qr-${Date.now()}.png`;
        link.click();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Download failed:', error);
        showMessage(statusMessage, 'Failed to download QR code', 'error');
    }
}

async function saveToHistory(linkData) {
    try {
        const result = await chrome.storage.local.get(['linkHistory']);
        let history = result.linkHistory || [];
        history.unshift(linkData);
        if (history.length > 10) {
            history = history.slice(0, 10);
        }
        await chrome.storage.local.set({ linkHistory: history });
    } catch (error) {
        console.error('Error saving to history:', error);
    }
}

async function loadRecentLinks() {
    try {
        const result = await chrome.storage.local.get(['linkHistory']);
        const history = result.linkHistory || [];

        if (history.length === 0) {
            recentLinksSection.classList.add('hidden');
            return;
        }

        recentLinksSection.classList.remove('hidden');
        linksListContainer.innerHTML = '';

        history.forEach(item => {
            const linkItem = createLinkItem(item);
            linksListContainer.appendChild(linkItem);
        });

    } catch (error) {
        console.error('Error loading history:', error);
    }
}

function createLinkItem(item) {
    const div = document.createElement('div');
    div.className = 'link-item';

    const date = new Date(item.timestamp);
    const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    div.innerHTML = `
        <div class="link-item-header">
            <span class="link-amount">₹${item.amount}</span>
            <span class="link-type">${item.linkType === 'upi' ? 'UPI Only' : 'Standard'}</span>
        </div>
        <div class="link-description">${item.description}</div>
        <div class="link-date">${formattedDate}</div>
    `;

    div.addEventListener('click', () => {
        displayPaymentLink(item.link, item.amount, item.description, item.linkType);
        showMessage(statusMessage, 'Link loaded from history', 'info');
    });

    return div;
}

async function clearHistory() {
    if (!confirm('Are you sure you want to clear all link history?')) {
        return;
    }

    try {
        await chrome.storage.local.set({ linkHistory: [] });
        recentLinksSection.classList.add('hidden');
        showMessage(statusMessage, 'History cleared successfully', 'success');
    } catch (error) {
        console.error('Error clearing history:', error);
        showMessage(statusMessage, 'Failed to clear history', 'error');
    }
}

function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `message ${type}`;
    element.classList.remove('hidden');

    setTimeout(() => {
        element.classList.add('hidden');
    }, 5000);
}
