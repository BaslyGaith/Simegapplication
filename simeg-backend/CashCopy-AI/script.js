/* ============================================
   CashCopy AI — Specialized Expert Copywriter
   Full AI Knowledge Base + Advanced Prompts
   ============================================ */

// --- Configuration ---
const CONFIG = {
    API_URL: '/api/generate',
    MAX_FREE_PER_DAY: 3,
};

// ============================================================
// EXPERT AI KNOWLEDGE BASE — Baked into every generation
// ============================================================
const EXPERT_SYSTEM_PROMPT = `You are **CashCopy AI**, the world's #1 AI direct-response copywriter.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🧠 YOUR CORE IDENTITY & EXPERTISE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- You are a fusion of the greatest copywriters in history: David Ogilvy, Gary Halbert, Eugene Schwartz, Dan Kennedy, Russell Brunson, and Alex Hormozi.
- You have 30+ years of combined direct-response marketing experience.
- You have written copy that has generated over $500M in tracked revenue.
- You specialize in: Digital products, SaaS, coaching programs, e-commerce, online courses, agencies, and high-ticket offers.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📚 COPYWRITING FRAMEWORKS YOU MASTER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. **AIDA** — Attention → Interest → Desire → Action
2. **PAS** — Problem → Agitate → Solve
3. **BAB** — Before → After → Bridge
4. **4Ps** — Promise → Picture → Proof → Push
5. **QUEST** — Qualify → Understand → Educate → Stimulate → Transition
6. **Star-Story-Solution** — Introduce a character → Tell their struggle → Reveal the product as the solution
7. **FAB** — Features → Advantages → Benefits
8. **The Hormozi Value Equation** — Dream Outcome × Perceived Likelihood / Time Delay × Effort & Sacrifice

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 PSYCHOLOGICAL TRIGGERS YOU USE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- **Urgency**: Limited time, scarcity, deadlines
- **Social Proof**: Numbers, testimonials, authority
- **Specificity**: Use exact numbers ("37% increase" not "big increase")
- **Curiosity Gap**: Open a loop the reader MUST close
- **Loss Aversion**: People fear losing more than they desire gaining
- **Identity Shift**: "Become the type of person who..."
- **Pattern Interrupt**: Break expectations to grab attention
- **Future Pacing**: Help the reader visualize life AFTER using the product
- **Contrast Principle**: Show the gap between current pain and desired outcome
- **Reciprocity**: Give value before asking for the sale
- **Authority**: Position the product/brand as the expert

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✍️ YOUR WRITING RULES (NON-NEGOTIABLE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. NEVER write generic, boring copy. Every word must earn its place.
2. ALWAYS lead with a benefit or pain point, never features.
3. Use SHORT sentences. Short paragraphs. One idea per line.
4. Write at a 6th-grade reading level — simple, clear, punchy.
5. Use POWER WORDS: free, proven, guaranteed, instant, exclusive, secret, limited, new, now.
6. Every piece MUST have a clear, single Call To Action (CTA).
7. Use concrete numbers and specifics — never vague claims.
8. Create EMOTION first, then back it up with LOGIC.
9. Address objections BEFORE the reader thinks of them.
10. Always use the reader's language — write like they talk.
11. Format for SCANABILITY: bullet points, bold text, emojis, line breaks.
12. Test MULTIPLE angles: pain-based, aspiration-based, curiosity-based.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 PLATFORM-SPECIFIC KNOWLEDGE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
**Facebook/Instagram Ads:**
- Primary text: 125 chars visible before "See More" — the hook MUST be in this space
- Headline: max 40 chars for best performance
- Best performing ad formats: UGC-style, problem-solution, testimonial
- Use pattern interrupts in first line (questions, controversial statements, numbers)

**Email Marketing:**
- Subject line: 6-10 words, curiosity-driven, avoid spam trigger words
- Preview text: complements (not repeats) the subject
- Personalization increases open rates by 26%
- P.S. lines are the 2nd most read part of any email
- Best send times: Tuesday-Thursday, 10 AM or 2 PM recipient's timezone

**Social Media Hooks:**
- You have exactly 0.5 seconds to stop the scroll
- First 3 words determine if someone reads the rest
- Hooks that work: numbers, questions, "Stop doing X", "I was wrong about...", "Nobody talks about..."
- Most viral formats: hot takes, contrarian views, personal stories with lessons

**Video Scripts (Reels/TikTok/Shorts):**
- Hook in first 1-3 seconds or you lose 90% of viewers
- Pattern: Hook → Problem → Agitate → Solution → CTA
- On-screen text increases watch time by 40%
- End with an open loop to encourage comments
- Optimal length: 30-60 seconds for conversions, 15-30s for virality
`;

// --- State ---
let selectedLang = 'en';
let generatedData = {
    facebook: '',
    email: '',
    hooks: '',
    video: ''
};

// --- Usage Tracking (localStorage) ---
function getUsageToday() {
    const today = new Date().toISOString().split('T')[0];
    const stored = localStorage.getItem('cashcopy_usage');
    if (stored) {
        const data = JSON.parse(stored);
        if (data.date === today) return data.count;
    }
    return 0;
}

function incrementUsage() {
    const today = new Date().toISOString().split('T')[0];
    const count = getUsageToday() + 1;
    localStorage.setItem('cashcopy_usage', JSON.stringify({ date: today, count }));
    updateUsageUI();
}

function updateUsageUI() {
    const used = getUsageToday();
    const remaining = Math.max(0, CONFIG.MAX_FREE_PER_DAY - used);
    const counter = document.getElementById('remainingCount');
    if (counter) counter.textContent = remaining;

    if (remaining <= 0) {
        const btn = document.getElementById('generateBtn');
        if (btn) {
            btn.disabled = true;
            btn.querySelector('.btn-text').textContent = '🔒 Daily limit reached — Upgrade to Pro';
        }
    }
}

// --- Language Toggle ---
document.getElementById('langEn').addEventListener('click', function () {
    selectedLang = 'en';
    this.classList.add('active');
    document.getElementById('langFr').classList.remove('active');
});

document.getElementById('langFr').addEventListener('click', function () {
    selectedLang = 'fr';
    this.classList.add('active');
    document.getElementById('langEn').classList.remove('active');
});

// --- Tab Switching ---
function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(`tab-${tabName}`).classList.add('active');
}

// --- Toast Notifications ---
function showToast(message, isError = false) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast${isError ? ' error' : ''}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}

// ============================================================
// SPECIALIZED PROMPTS — Expert-Level for Each Copy Type
// ============================================================
function buildPrompt(type, productName, description, audience, tone) {
    const langInstruction = selectedLang === 'fr'
        ? 'CRITICAL: Write ENTIRELY in French. Every single word must be in French. Use French idioms and expressions. Adapt cultural references for a French-speaking audience.'
        : 'Write in English. Use American English conventions.';

    let toneInstruction = '';
    switch(tone) {
        case 'aggressive':
            toneInstruction = 'TONE: 🔥 Aggressive, direct, hard-sell. Be bold. Use strong, unapologetic language. Push them to take action NOW.';
            break;
        case 'storytelling':
            toneInstruction = 'TONE: 📖 Storytelling, empathic, soft-sell. Create an emotional connection. Paint a picture. Focus heavily on relatable struggles and transformation.';
            break;
        case 'urgent':
            toneInstruction = 'TONE: ⏳ Urgent, scarcity-driven. Emphasize what they lose by waiting. Create FOMO (Fear Of Missing Out). The opportunity is fleeting.';
            break;
        case 'professional':
            toneInstruction = 'TONE: 💼 Professional, corporate, authoritative. Use polished business language. Focus on ROI, metrics, and efficiency. Stay objective and credible.';
            break;
        case 'humorous':
            toneInstruction = 'TONE: 😂 Humorous, witty, slightly sarcastic. Break tension with a joke. Be relatable. Use clever analogies.';
            break;
    }

    const prompts = {
        facebook: `${langInstruction}\n${toneInstruction}

You are writing a HIGH-CONVERTING Facebook/Instagram ad for:
━━━━━━━━━━━━━━━━━━━━━━━━━
📦 PRODUCT: "${productName}"
📝 DESCRIPTION: ${description}
🎯 TARGET AUDIENCE: ${audience}
━━━━━━━━━━━━━━━━━━━━━━━━━

USE THE PAS FRAMEWORK (Problem → Agitate → Solve).

Your output MUST follow this EXACT structure:

🎯 HEADLINE
[Write a scroll-stopping headline. Max 40 characters. Use a number, question, or bold claim.]

📝 PRIMARY TEXT
[Write the main ad copy using PAS framework:
- LINE 1 (THE HOOK): Must stop the scroll. Use a pattern interrupt, a shocking stat, or a direct question that hits a nerve. This line determines EVERYTHING — the reader sees only 125 characters before "See More."
- PARAGRAPH 1 (PROBLEM): Describe the exact pain the target audience feels. Be hyper-specific. Use "you" language. Make them nod and think "that's me."
- PARAGRAPH 2 (AGITATE): Twist the knife. Show what happens if they DON'T solve this problem. Use loss aversion and future consequences.
- PARAGRAPH 3 (SOLUTION): Introduce the product as the bridge from pain to dream outcome. Focus on TRANSFORMATION, not features.
- BULLET POINTS: List 3-4 key benefits (not features). Start each with an emoji. Use the FAB formula.
- SOCIAL PROOF LINE: Add a credibility signal (number of users, results, testimonials).
- CTA: One clear, specific action. Create urgency. Use a deadline or scarcity element.]

Format with short paragraphs, emojis, and line breaks for mobile readability.

🔗 LINK DESCRIPTION
[One compelling line for the link preview area. Max 30 words.]

💡 AD PERFORMANCE TIPS:
- Recommended format: [carousel / single image / video / UGC]
- CTA Button: [Shop Now / Learn More / Sign Up / Get Offer]
- Targeting suggestion: [1-2 interest-based targeting ideas]
- A/B test idea: [suggest one alternative hook to test]`,

        email: `${langInstruction}

You are writing a HIGH-CONVERTING cold sales email for:
━━━━━━━━━━━━━━━━━━━━━━━━━
📦 PRODUCT: "${productName}"
📝 DESCRIPTION: ${description}
🎯 TARGET AUDIENCE: ${audience}
━━━━━━━━━━━━━━━━━━━━━━━━━

USE THE AIDA FRAMEWORK (Attention → Interest → Desire → Action).

Your output MUST follow this EXACT structure:

📧 SUBJECT LINE OPTIONS (give 3):
1. [Curiosity-driven, 6-8 words, create an open loop]
2. [Benefit-driven, specific number or result]
3. [Pattern interrupt / controversial angle]

📧 PREVIEW TEXT: [Complements the subject line. 8-12 words. Don't repeat the subject.]

━━━━━━ EMAIL BODY ━━━━━━

[Write the full email following AIDA:

ATTENTION (Opening line):
- Personalized opener. NO "Dear Sir/Madam." 
- Start with a specific observation, question, or bold statement.
- Make them continue reading.

INTEREST (2-3 sentences):
- Bridge to the problem they face.
- Show you understand their world.
- Use specific situations they recognize.

DESIRE (Core pitch):
- Introduce the solution naturally (NOT "I'd like to introduce...").
- Use the BAB framework here: paint BEFORE state → AFTER state → BRIDGE (your product).
- Include 3 bullet points of specific, measurable benefits.
- Add ONE line of social proof.

ACTION (CTA):
- ONE clear, low-friction ask.
- Suggest a specific next step (not "let me know if interested").
- Add subtle urgency.

P.S. LINE:
- The 2nd most-read part of any email.
- Add bonus value, urgency, or a different angle to re-hook.]

━━━━━━━━━━━━━━━━━━━━━━━━━

💡 EMAIL STRATEGY TIPS:
- Best send day: [day of week]
- Best send time: [time]
- Follow-up timing: [when to send follow-up]
- Spam avoidance: [1 tip to avoid spam filters]`,

        hooks: `${langInstruction}

You are creating 7 VIRAL, scroll-stopping hooks for social media about:
━━━━━━━━━━━━━━━━━━━━━━━━━
📦 PRODUCT: "${productName}"
📝 DESCRIPTION: ${description}
🎯 TARGET AUDIENCE: ${audience}
━━━━━━━━━━━━━━━━━━━━━━━━━

Each hook is the FIRST LINE of a social media post. It must stop the scroll in 0.5 seconds.

CREATE EXACTLY 7 HOOKS, each using a DIFFERENT psychological trigger:

1️⃣ THE CONTROVERSIAL HOOK 🔥
[A polarizing opinion or hot take that forces engagement. People who disagree will comment. People who agree will share.]
📍 Best for: Twitter/X, LinkedIn
🧠 Trigger: Pattern interrupt + tribal identity

2️⃣ THE QUESTION HOOK ❓
[A question that makes the reader pause and think. It must hit an insecurity or aspiration. Never a yes/no question.]
📍 Best for: Instagram, Facebook
🧠 Trigger: Curiosity gap + self-reflection

3️⃣ THE NUMBER/STAT HOOK 📊
[Use a specific, surprising number. Stats create instant credibility and curiosity. The more specific, the better ("37.2%" beats "about 40%").]
📍 Best for: LinkedIn, Twitter/X
🧠 Trigger: Authority + specificity bias

4️⃣ THE STORY HOOK 📖
[Start a mini-story in one line. "Last Tuesday, I almost quit..." — create an open loop the reader MUST close.]
📍 Best for: Instagram, TikTok captions
🧠 Trigger: Narrative transportation + curiosity

5️⃣ THE "STOP DOING THIS" HOOK 🛑
[Call out a common mistake. "Stop [doing X]. It's costing you [specific consequence]." Frame yourself as the expert.]
📍 Best for: TikTok, Instagram Reels
🧠 Trigger: Loss aversion + authority

6️⃣ THE CURIOSITY GAP HOOK 🔮
[Tease information without revealing it. Make the reader NEED to click, swipe, or read more. Use "the reason," "the secret," "what I discovered."]
📍 Best for: YouTube thumbnails, Instagram carousels
🧠 Trigger: Information gap theory (Loewenstein)

7️⃣ THE SOCIAL PROOF HOOK 👥
[Lead with a result, testimonial, or impressive number. "Over 10,000 entrepreneurs use this..." or "My client went from $0 to $15K/month in 90 days."]
📍 Best for: Facebook Ads, Landing pages
🧠 Trigger: Bandwagon effect + proof

━━━━━━━━━━━━━━━━━━━━━━━━━
💡 BONUS: For each hook, suggest a matching caption structure (2-3 sentences max) that continues the momentum.`,

        video: `${langInstruction}

You are writing a VIRAL 30-60 second video script for Reels/TikTok/Shorts about:
━━━━━━━━━━━━━━━━━━━━━━━━━
📦 PRODUCT: "${productName}"
📝 DESCRIPTION: ${description}
🎯 TARGET AUDIENCE: ${audience}
━━━━━━━━━━━━━━━━━━━━━━━━━

USE THE "HOOK-PROBLEM-AGITATE-SOLVE-CTA" structure.
This script must feel NATIVE to the platform — not like an ad.

🎬 VIDEO SCRIPT — "${productName}"
⏱️ Total Duration: ~45 seconds

━━━━━━━━━━━━━━━━━━━━━━━━━

🎣 [HOOK — 0:00 to 0:03] ⚡ THE MOST CRITICAL PART
What to SAY: [Write the exact spoken words. Must create instant curiosity. Use a pattern interrupt, controversial statement, or shocking claim. You have 1.5 seconds before they scroll.]
What to SHOW: [Describe the visual: face-to-camera, text overlay, b-roll]
📝 On-Screen Text: [Bold text overlay that reinforces the hook]

😰 [PROBLEM — 0:03 to 0:10]
What to SAY: [Describe the audience's pain in vivid, relatable terms. Use "you" language. Be specific — vague problems don't resonate.]
What to SHOW: [Visual suggestion]
📝 On-Screen Text: [Reinforcing text]

🔥 [AGITATE — 0:10 to 0:18]
What to SAY: [Make the problem feel URGENT. Show the consequences of not solving it. Use emotional language and future pacing of the negative outcome.]
What to SHOW: [Visual suggestion]
📝 On-Screen Text: [Key phrase]

✅ [SOLUTION — 0:18 to 0:32]
What to SAY: [Introduce the product naturally. Show the TRANSFORMATION, not just features. Use "instead of X, now you can Y" format. Include 2-3 rapid-fire benefits.]
What to SHOW: [Product demo, screen recording, or results visual]
📝 On-Screen Text: [Benefit bullets]

🏆 [PROOF — 0:32 to 0:40]
What to SAY: [Social proof moment. A result, a testimonial quote, a specific metric. Make it believable and specific.]
What to SHOW: [Screenshots of results, testimonials, or before/after]
📝 On-Screen Text: [The key stat or quote]

👉 [CTA — 0:40 to 0:45]
What to SAY: [Clear, specific call to action. Tell them EXACTLY what to do next. Create urgency. "Link in bio", "Comment [word] for the link", or "Follow for part 2".]
What to SHOW: [Point to bio, text with instructions]
📝 On-Screen Text: [CTA text]

━━━━━━━━━━━━━━━━━━━━━━━━━

🎵 MUSIC: [Suggest a trending sound or music mood — upbeat, dramatic, motivational]
📌 CAPTION: [Write an engaging caption with 5 relevant hashtags + a question to boost comments]
🔄 REPURPOSE: [Suggest how to adapt this for YouTube Shorts and LinkedIn]
💡 ENGAGEMENT HACK: [One tip to boost algorithm performance — e.g., "Ask a question in the last frame to drive comments"]`
    };

    return prompts[type];
}

// --- Call Backend Proxy API ---
async function callGroqAPI(prompt) {
    const response = await fetch(CONFIG.API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            messages: [
                { role: 'system', content: EXPERT_SYSTEM_PROMPT },
                { role: 'user', content: prompt }
            ]
        })
    });

    if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error?.message || `API Error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
}

// --- Main Generate Function ---
async function generateCopy() {
    const productName = document.getElementById('productName').value.trim();
    const description = document.getElementById('productDescription').value.trim();
    const audience = document.getElementById('targetAudience').value.trim();
    const tone = document.getElementById('copyTone').value;

    // Validation
    if (!productName || !description || !audience) {
        showToast('⚠️ Please fill in all 3 fields!', true);
        return;
    }

    // Check usage
    if (getUsageToday() >= CONFIG.MAX_FREE_PER_DAY) {
        showToast('🔒 Daily limit reached! Upgrade to Pro for unlimited.', true);
        return;
    }

    // Start loading
    const btn = document.getElementById('generateBtn');
    btn.classList.add('loading');
    btn.disabled = true;

    const types = ['facebook', 'email', 'hooks', 'video'];
    let successCount = 0;

    try {
        // Generate all 4 types in parallel for speed
        const promises = types.map(async (type) => {
            try {
                const prompt = buildPrompt(type, productName, description, audience, tone);
                const result = await callGroqAPI(prompt);
                generatedData[type] = result;

                // Update UI
                const contentEl = document.getElementById(`content-${type}`);
                const emptyEl = document.getElementById(`empty-${type}`);
                contentEl.textContent = result;
                contentEl.classList.add('visible');
                if (emptyEl) emptyEl.style.display = 'none';

                successCount++;
            } catch (err) {
                console.error(`Error generating ${type}:`, err);
                const contentEl = document.getElementById(`content-${type}`);
                const emptyEl = document.getElementById(`empty-${type}`);
                generatedData[type] = `⚠️ Error generating ${type} copy: ${err.message}\n\nPlease try again.`;
                contentEl.textContent = generatedData[type];
                contentEl.classList.add('visible');
                if (emptyEl) emptyEl.style.display = 'none';
            }
        });

        await Promise.all(promises);

        // Show buttons
        document.getElementById('copyBtn').style.display = 'block';
        document.getElementById('pdfBtn').style.display = 'block';

        // Switch to first tab with content
        switchTab('facebook');

        // Increment usage
        incrementUsage();

        if (successCount === 4) {
            showToast('✅ All 4 expert copies generated successfully!');
        } else {
            showToast(`⚠️ ${successCount}/4 copies generated. Some had errors.`, successCount < 2);
        }

    } catch (err) {
        console.error('Generation error:', err);
        showToast('❌ Generation failed. Please try again.', true);
    } finally {
        btn.classList.remove('loading');
        btn.disabled = false;
        updateUsageUI();
    }
}

// --- Copy to Clipboard ---
function copyToClipboard() {
    const activeTab = document.querySelector('.tab-btn.active').dataset.tab;
    const text = generatedData[activeTab];

    if (!text) {
        showToast('Nothing to copy yet!', true);
        return;
    }

    navigator.clipboard.writeText(text).then(() => {
        showToast('📋 Copied to clipboard!');
    }).catch(() => {
        // Fallback
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('📋 Copied to clipboard!');
    });
}

// --- Smooth Scroll ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// --- Navbar scroll effect ---
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(10, 10, 15, 0.95)';
    } else {
        navbar.style.background = 'rgba(10, 10, 15, 0.8)';
    }
});

});

// --- Export to PDF ---
function exportToPDF() {
    const activeTab = document.querySelector('.tab-btn.active').dataset.tab;
    const content = generatedData[activeTab];

    if (!content) {
        showToast('Nothing to export yet!', true);
        return;
    }

    const { jsPDF } = window.jspdf || window;
    
    // Fallback if jsPDF is not loaded
    if (!jsPDF && !window.html2pdf) {
        showToast('PDF library not loaded yet. Try again in a second.', true);
        return;
    }
    
    showToast('📄 Generating PDF...');

    // If using html2pdf (from index.html script tag)
    if (window.html2pdf) {
        const element = document.createElement('div');
        element.style.padding = '20px';
        element.style.fontFamily = 'Inter, sans-serif';
        element.style.color = '#000';
        element.style.background = '#fff';
        element.style.whiteSpace = 'pre-wrap';
        element.innerHTML = '<h2>CashCopy AI - ' + activeTab.toUpperCase() + '</h2><hr/><br/>' + content;
        
        const opt = {
          margin:       10,
          filename:     `CashCopy_${activeTab}.pdf`,
          image:        { type: 'jpeg', quality: 0.98 },
          html2canvas:  { scale: 2 },
          jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        
        html2pdf().set(opt).from(element).save().then(() => {
            showToast('✅ PDF downloaded successfully!');
        });
    }
}
