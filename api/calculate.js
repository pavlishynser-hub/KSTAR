// AI Calculator API Endpoint
// Provides enhanced AI-powered system recommendations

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
        const { type, data } = req.body;
        
        if (!type || !data) {
            return res.status(400).json({ error: 'Missing type or data' });
        }
        
        let result;
        
        if (type === 'residential') {
            result = calculateResidential(data);
        } else if (type === 'commercial') {
            result = calculateCommercial(data);
        } else {
            return res.status(400).json({ error: 'Invalid calculation type' });
        }
        
        // If OpenAI API is configured, enhance with AI analysis
        const openaiKey = process.env.OPENAI_API_KEY;
        if (openaiKey) {
            try {
                result.explanation = await getAIExplanation(type, data, result, openaiKey);
            } catch (aiError) {
                console.error('AI explanation failed:', aiError);
                // Keep the default explanation
            }
        }
        
        return res.status(200).json({ success: true, result });
        
    } catch (error) {
        console.error('Calculation error:', error);
        return res.status(500).json({ error: 'Calculation failed' });
    }
}

function calculateResidential(data) {
    const { consumption, criticalLoad, backupTime, hasSolar, goal } = data;
    
    // Battery capacity calculation
    let batteryCapacity = criticalLoad * backupTime * 1.2;
    
    if (goal === 'savings') {
        batteryCapacity = Math.max(batteryCapacity, consumption * 0.4);
    } else if (goal === 'independence') {
        batteryCapacity = hasSolar ? consumption * 0.7 : consumption * 0.5;
        batteryCapacity = Math.max(batteryCapacity, criticalLoad * backupTime * 1.2);
    }
    
    batteryCapacity = Math.ceil(batteryCapacity / 5) * 5;
    
    let inverterPower = Math.max(3, Math.ceil(criticalLoad * 1.2));
    const actualBackup = batteryCapacity / (criticalLoad * 1.2);
    
    const costPerKwh = hasSolar ? 450 : 500;
    const estimatedCost = batteryCapacity * costPerKwh + inverterPower * 300;
    
    let annualSavings;
    if (goal === 'savings' || goal === 'independence') {
        annualSavings = batteryCapacity * 0.07 * 300 * 0.8;
        if (hasSolar) annualSavings *= 1.3;
    } else {
        annualSavings = 500;
    }
    
    const paybackYears = estimatedCost / annualSavings;
    
    return {
        batteryCapacity,
        inverterPower,
        actualBackup: actualBackup.toFixed(1),
        estimatedCost,
        annualSavings: Math.round(annualSavings),
        paybackYears: paybackYears.toFixed(1),
        explanation: generateResidentialExplanation(batteryCapacity, inverterPower, actualBackup, goal, hasSolar, annualSavings, paybackYears)
    };
}

function calculateCommercial(data) {
    const { peakLoad, criticalLoad, backupTime, gridLimit, dayTariff, nightTariff, solarCapacity, goal } = data;
    
    const moduleSize = 100;
    const moduleInverterPower = 50;
    
    let batteryCapacity, inverterPower;
    
    if (goal === 'peak-shaving') {
        const peakReduction = peakLoad - (gridLimit || peakLoad);
        inverterPower = Math.max(peakReduction, criticalLoad);
        batteryCapacity = inverterPower * 2 * 1.2;
    } else if (goal === 'backup') {
        inverterPower = criticalLoad * 1.2;
        batteryCapacity = criticalLoad * backupTime * 1.2;
    } else if (goal === 'arbitrage') {
        batteryCapacity = peakLoad * 0.4 * 8;
        inverterPower = batteryCapacity / 8;
    } else {
        const backupNeeded = criticalLoad * backupTime * 1.2;
        const peakShavingNeeded = (peakLoad - (gridLimit || peakLoad)) * 2 * 1.2;
        batteryCapacity = Math.max(backupNeeded, peakShavingNeeded, 100);
        inverterPower = Math.max(criticalLoad, peakLoad - (gridLimit || peakLoad)) * 1.2;
    }
    
    const numModules = Math.max(1, Math.ceil(batteryCapacity / moduleSize));
    batteryCapacity = numModules * moduleSize;
    inverterPower = numModules * moduleInverterPower;
    
    if (inverterPower < criticalLoad) {
        const additionalModules = Math.ceil((criticalLoad - inverterPower) / moduleInverterPower);
        inverterPower += additionalModules * moduleInverterPower;
    }
    
    const actualBackup = batteryCapacity / (criticalLoad * 1.2);
    const costPerKwh = 400;
    const estimatedCost = batteryCapacity * costPerKwh;
    
    let annualSavings = 0;
    
    if (goal === 'peak-shaving' || goal === 'hybrid') {
        const peakReduction = Math.min(inverterPower, peakLoad - (gridLimit || 0));
        annualSavings += Math.max(0, peakReduction) * 15 * 12;
    }
    
    if (goal === 'arbitrage' || goal === 'hybrid') {
        const tariffDiff = (dayTariff || 0.15) - (nightTariff || 0.08);
        annualSavings += batteryCapacity * tariffDiff * 300 * 0.85;
    }
    
    if (solarCapacity > 0) {
        annualSavings += solarCapacity * 1500 * 0.15 * (dayTariff || 0.15);
    }
    
    annualSavings = Math.max(annualSavings, estimatedCost * 0.1);
    const paybackYears = estimatedCost / annualSavings;
    
    return {
        batteryCapacity,
        inverterPower,
        actualBackup: actualBackup.toFixed(1),
        estimatedCost,
        annualSavings: Math.round(annualSavings),
        paybackYears: Math.min(paybackYears, 15).toFixed(1),
        numModules,
        explanation: generateCommercialExplanation(numModules, batteryCapacity, inverterPower, actualBackup, goal, annualSavings, paybackYears)
    };
}

function generateResidentialExplanation(capacity, power, backup, goal, hasSolar, savings, payback) {
    let text = `Based on your energy profile, we recommend a ${capacity} kWh battery system with a ${power} kW inverter. `;
    
    if (goal === 'backup') {
        text += `This configuration provides ${backup.toFixed(1)} hours of backup power for your critical loads. `;
    } else if (goal === 'savings') {
        text += `This system is optimized for cost savings through time-of-use arbitrage, with estimated annual savings of $${Math.round(savings)}. `;
    } else {
        text += `This setup maximizes energy independence ${hasSolar ? 'with your solar system' : ''} while maintaining backup capability. `;
    }
    
    text += `Estimated payback period is ${payback} years.`;
    return text;
}

function generateCommercialExplanation(modules, capacity, power, backup, goal, savings, payback) {
    let text = `Recommended configuration: ${modules} ESS module(s) providing ${capacity} kWh capacity and ${power} kW power output. `;
    
    if (goal === 'peak-shaving') {
        text += `This system is optimized for peak demand reduction, directly lowering your demand charges. `;
    } else if (goal === 'backup') {
        text += `Provides ${backup.toFixed(1)} hours of backup for critical operations with millisecond-level switchover. `;
    } else if (goal === 'arbitrage') {
        text += `Configured for maximum energy arbitrage value from tariff differentials. `;
    } else {
        text += `Hybrid mode enables peak shaving, arbitrage, and backup simultaneously for maximum flexibility. `;
    }
    
    text += `Expected annual savings: $${savings.toLocaleString()}, payback: ${payback} years.`;
    return text;
}

async function getAIExplanation(type, data, result, apiKey) {
    const prompt = `You are an energy storage engineer. Provide a brief, professional explanation (2-3 paragraphs) for this ESS recommendation:

Type: ${type}
Input data: ${JSON.stringify(data)}
Calculated result: ${JSON.stringify(result)}

Explain:
1. Why this capacity and power rating was chosen
2. The recommended operating mode
3. Key benefits for the customer

Be specific and technical but accessible. Use numbers from the calculation.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 500,
            temperature: 0.7
        })
    });
    
    if (!response.ok) {
        throw new Error('OpenAI API error');
    }
    
    const json = await response.json();
    return json.choices[0].message.content;
}
