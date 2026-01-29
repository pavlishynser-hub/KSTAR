// Contact Form API Endpoint
// Handles form submissions and sends notifications

export default async function handler(req, res) {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }
    
    try {
        const { name, company, email, phone, type, message } = req.body;
        
        // Validate required fields
        if (!name || !email || !type) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        // Format message for notification
        const notificationText = `
🔋 *New KSTAR ESS Inquiry*

👤 *Name:* ${name}
🏢 *Company:* ${company || 'N/A'}
📧 *Email:* ${email}
📞 *Phone:* ${phone || 'N/A'}
📁 *Project Type:* ${type}

💬 *Message:*
${message || 'No message provided'}
        `.trim();
        
        // Send Telegram notification if configured
        const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
        const telegramChatId = process.env.TELEGRAM_CHAT_ID;
        
        if (telegramToken && telegramChatId) {
            try {
                await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        chat_id: telegramChatId,
                        text: notificationText,
                        parse_mode: 'Markdown'
                    })
                });
            } catch (telegramError) {
                console.error('Telegram notification failed:', telegramError);
            }
        }
        
        // Log the inquiry
        console.log('New inquiry received:', { name, email, type, timestamp: new Date().toISOString() });
        
        return res.status(200).json({ 
            success: true, 
            message: 'Thank you for your inquiry. Our team will contact you shortly.' 
        });
        
    } catch (error) {
        console.error('Contact form error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
