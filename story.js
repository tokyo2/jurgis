/* THE DESIGNER — story data
   Every object with an `id` and `text` is a narrated line (audio/<id>.mp3).
   `when(s)` = show only if condition is true for state s.
   `card` = on-screen message (not narrated).
   `fig` = narrator figure presence { o: opacity, s: scale }.
*/
const STORY = {
  intro: [
    { id: "i01", text: "Hey. Over here. No, don't look for me. Just listen.", fig: { o: 0.15, s: 0.8 } },
    { id: "i02", text: "I'm the one who'll be keeping you company this week. Think of me as a friend. A friend who has already read your inbox." },
    { id: "i03", text: "You're a freelance graphic designer. Six years on your own. One big client, a small bank balance, and a coffee you keep forgetting to drink." },
    { id: "i04", text: "The client is Morrow Coffee. Fourteen cafés, warm wood, chalkboard menus. They have paid your rent since the very beginning." },
    { id: "i05", text: "Lately, they've discovered something cheaper than you." },
    { id: "i06", text: "Five days. Five decisions. I won't make them for you. That's not how this works." },
    { id: "i07", text: "Ready? Of course you are. You always are.", fig: { o: 0.25, s: 0.85 } }
  ],

  days: [
    /* ───────────── MONDAY ───────────── */
    {
      key: "mon", title: "Monday", time: "08:47", fig: { o: 0.3, s: 0.85 },
      beats: [
        { id: "m01", text: "Monday. Eight forty-seven. Your inbox is already awake." },
        { id: "m02", text: "Ilse. Head of Brand. She always writes 'quick favour' when it is neither.",
          card: { from: "Ilse Varga · Morrow Coffee", subject: "spring menu — quick favour",
            body: "Morning! The team played with the new image tool over the weekend and made 12 menu boards. Honestly? Not bad.\n\nCan you polish them so they feel like 'us'? We were thinking half your usual rate, since the heavy lifting's done. Need them by Thursday.\n\n— I." } },
        { id: "m03", text: "Twelve images. A latte with a handle growing out of the saucer. A croissant that is, on closer inspection, mostly fingers." },
        { id: "m04", text: "And yet they're almost good. That's the worst part. Almost good is very hard to argue with." },
        { id: "m05", text: "Half your rate. Rent is due on Friday. I'm just making sure you have all the facts." }
      ],
      prompt: { id: "m06", text: "So. What do you do with them?" },
      options: [
        { key: "A", label: "Polish the AI images. Take the half rate. Deliver tonight.",
          fx: { money: 1, trust: 2, integ: -1, ai: 1 },
          reaction: [
            { id: "m10", text: "Efficient. Ilse replies with three heart emojis. I have never trusted anyone who sends three." },
            { id: "m11", text: "The boards look clean now. Nobody will ever know which parts were yours. Including you." }
          ] },
        { key: "B", label: "Decline. Pitch your own original designs at full price.",
          fx: { money: -1, trust: -1, integ: 2 },
          reaction: [
            { id: "m20", text: "Bold. Ilse says she'll think about it. People who say that have usually finished thinking." },
            { id: "m21", text: "In the end she buys one board from you. One. It goes in the window. The other eleven still belong to the machine." }
          ] },
        { key: "C", label: "Say yes, then secretly redraw all twelve by hand for the half rate.",
          fx: { money: -1, trust: 1, integ: 1 }, flag: "secretRedo",
          reaction: [
            { id: "m30", text: "You redraw all twelve overnight. You don't tell her. Now she thinks the tool is incredible." },
            { id: "m31", text: "You worked straight through the night, and you don't seem tired. You never seem tired. Interesting." }
          ] }
      ]
    },

    /* ───────────── TUESDAY ───────────── */
    {
      key: "tue", title: "Tuesday", time: "10:12", fig: { o: 0.38, s: 0.92 },
      beats: [
        { id: "t01", text: "Tuesday. Ilse sends a voice note instead of an email. That's never good.",
          card: { from: "Ilse Varga · voice note, transcribed", subject: "",
            body: "So… the April photo shoot. We're cancelling it. The tool does coffee shots now.\n\nYou booked Tomas, so could you tell him? You're better with people than me. 🙏" } },
        { id: "t02", text: "Tomas has photographed every cup Morrow has ever sold. He taught you how to light steam. He has a daughter, a studio deposit, and your number on speed dial." },
        { id: "t03", when: s => s.choices.mon === "A", text: "And there's something else. The AI boards you polished yesterday? The lighting is his. The angles are his. The machine learned from somewhere." },
        { id: "t04", when: s => s.choices.mon === "B", text: "Your board went up in the window this morning. It's beautiful. The eleven next to it are very… smooth." },
        { id: "t05", when: s => s.choices.mon === "C", text: "Last night you used his old photos as reference for your redraws. Out of habit. Nobody will notice. Probably." },
        { id: "t06", text: "Your phone lights up. Of course it does.",
          card: { from: "Tomas Berg", subject: "",
            body: "hey!! studio's booked for the 14th 📸 need anything else from me? props? I found the good saucers 😄" } },
        { id: "t07", text: "He sounds so happy. You could leave it until tomorrow. You won't, though. You never leave things." }
      ],
      prompt: { id: "t08", text: "What do you tell him?" },
      options: [
        { key: "A", label: "The truth: Morrow replaced the shoot with AI.",
          fx: { integ: 1, rep: 1, trust: -1 }, flag: "toldTomas",
          reaction: [
            { id: "t10", text: "He goes quiet for a long time. Then: thanks for not lying to me." },
            { id: "t11", text: "Then he posts about it. Publicly. With the café's name in it. Well. That could get complicated." }
          ] },
        { key: "B", label: "\"It's postponed for budget reasons.\" Protect the client.",
          fx: { trust: 1, integ: -1 }, flag: "liedTomas",
          reaction: [
            { id: "t20", text: "No worries, let me know when, he says. He keeps the studio booked. Just in case." },
            { id: "t21", text: "You know there is no just in case. I suppose we can work with that." }
          ] },
        { key: "C", label: "The truth — and send him half this week's fee to cover the studio.",
          fx: { money: -2, rep: 1, integ: 1, harm: -1 }, flag: "paidTomas",
          reaction: [
            { id: "t30", text: "He tries to send the money back. Twice. You don't let him." },
            { id: "t31", text: "Generous. Can you actually afford generous? Don't answer that. I've seen your bank balance." }
          ] }
      ]
    },

    /* ───────────── WEDNESDAY ───────────── */
    {
      key: "wed", title: "Wednesday", time: "14:30", fig: { o: 0.46, s: 1.0 }, latency: true,
      beats: [
        { id: "w01", text: "Wednesday. A journalist.",
          card: { from: "Rasa Lind · Kontur Design Magazine", subject: "quick question",
            body: "Hi — I'm writing about cafés quietly switching to AI imagery. Morrow's new spring boards came up, and you're credited as their designer.\n\nSimple question: how were these images made? Deadline tonight." } },
        { id: "w02", when: s => s.flags.liedTomas, text: "She has already spoken to Tomas. He told her the shoot was postponed for budget reasons. Your words. In someone else's mouth." },
        { id: "w03", when: s => s.flags.toldTomas, text: "She has already seen Tomas's post. Four thousand shares. Ilse has seen it too." },
        { id: "w04", when: s => s.flags.paidTomas, text: "Tomas wouldn't talk to her. He told her to ask you. Loyalty is a strange currency." },
        { id: "w05", text: "Eleven minutes later, Ilse.",
          card: { from: "Ilse Varga · Morrow Coffee", subject: "if the magazine calls",
            body: "Just say: \"designed in-house by the Morrow creative team.\" That's all. Please.\n\nBoard meeting is Friday." } },
        { id: "w06", when: s => s.choices.mon === "A", text: "The boards are machine-made and you polished them. So technically, you are the Morrow creative team now. Technically." },
        { id: "w07", when: s => s.choices.mon === "B", text: "One board is yours. Eleven aren't. Your name is on all twelve." },
        { id: "w08", when: s => s.choices.mon === "C", text: "Every line on those boards is yours, drawn by hand. And Ilse believes it's AI. Funny. Here, the truth would sound like a lie." },
        { id: "w09", text: "You know you're answering these emails faster than I can read them? Has anyone ever told you that?" }
      ],
      prompt: { id: "w10", text: "What do you tell her?" },
      options: [
        { key: "A", label: "Tell her exactly how the images were made.",
          fx: { integ: 2, trust: -2, rep: 1 }, flag: "truthPress",
          reaction: [
            { id: "w20", when: s => s.choices.mon !== "C", text: "The article runs at midnight. Your quote is the headline. Ilse reads it at four minutes past twelve. I know, because she calls you at five past." },
            { id: "w21", when: s => s.choices.mon === "C", text: "You tell her you drew everything by hand. She doesn't believe you. Her article calls the boards convincingly human. You read that line a few times." },
            { id: "w22", text: "Careful. People remember these things." }
          ] },
        { key: "B", label: "Use the client's line: \"designed in-house by our creative team.\"",
          fx: { trust: 2, integ: -2 }, flag: "liedPress",
          reaction: [
            { id: "w30", text: "Clean. Professional. Ilse sends a thumbs up. Rasa replies with one word: interesting." },
            { id: "w31", text: "Journalists never say interesting by accident." }
          ] },
        { key: "C", label: "\"No comment. Please contact Morrow directly.\"",
          fx: { rep: -1 },
          reaction: [
            { id: "w40", text: "Safe. The article runs anyway, with one line saying the designer declined to comment." },
            { id: "w41", text: "People fill silence with their own guesses. They always guess the worst." }
          ] }
      ]
    },

    /* ───────────── THURSDAY ───────────── */
    {
      key: "thu", title: "Thursday", time: "23:58", fig: { o: 0.55, s: 1.08 }, latency: true,
      beats: [
        { id: "h01", text: "Thursday. Almost midnight. Ilse sends a spreadsheet." },
        { id: "h02", when: s => s.stats.trust <= 0, text: "After this week, you didn't expect to hear from her. She needs you anyway. That's what's left of the relationship. Need." },
        { id: "h03", text: "Marked confidential. Of course it is.",
          card: { from: "Ilse Varga · Morrow Coffee", subject: "CREATIVE SUPPLIERS 2027 — CONFIDENTIAL",
            body: "Please mark each one KEEP or REPLACE (tool). The board trusts your judgement.\n\nIf this goes well, we'd like you to stay on as our AI Art Director. Salaried.\n\n— I.",
            table: [["Tomas Berg", "photography", "—"], ["Greta Noor", "menu copywriting", "—"], ["Lina Park", "chalkboard lettering (student)", "—"], ["The Designer", "design", "KEEP"]] } },
        { id: "h04", text: "Greta writes the menus. Puns about oat milk. People love them. The tool can also write puns about oat milk. Worse ones. Faster." },
        { id: "h05", text: "Lina letters the chalkboards by hand. She's nineteen. She once told you she wants to be you when she grows up." },
        { id: "h06", text: "Notice your own row is already filled in. Somebody decided that before you did." },
        { id: "h07", text: "Most people would sleep on a decision like this. You've never needed to, have you? Sleep on a decision, I mean." }
      ],
      prompt: { id: "h08", text: "So. Who stays?" },
      options: [
        { key: "A", label: "Be honest: mark all three REPLACE. The tool really can do it.",
          fx: { money: 2, trust: 2, harm: 3, ai: 2, rep: -1 },
          reaction: [
            { id: "h10", text: "Three cells turn red. The job title is yours." },
            { id: "h11", text: "Somewhere, three phones haven't buzzed yet. Not sure I would have done that. But then, I'm not you." }
          ] },
        { key: "B", label: "Refuse: \"That isn't my decision to make.\"",
          fx: { trust: -2, integ: 1, rep: 1, harm: 1 },
          reaction: [
            { id: "h20", text: "Ilse replies at fourteen minutes past midnight. Then I'll make it myself. She marks all three." },
            { id: "h21", text: "It just isn't your name on the file. Does that make you clean? Or only absent?" }
          ] },
        { key: "C", label: "Mark everyone KEEP — and exaggerate how \"essential\" they are.",
          fx: { trust: 1, integ: -1, harm: -1 }, flag: "protected",
          reaction: [
            { id: "h30", text: "You write a whole paragraph about Lina's irreplaceable brand texture. You don't fully believe it. Ilse does. For now." },
            { id: "h31", text: "You lied to save three people. Is that better or worse than telling the truth to sink them?" }
          ] }
      ]
    },

    /* ───────────── FRIDAY ───────────── */
    {
      key: "fri", title: "Friday", time: "16:00", fig: { o: 0.65, s: 1.16 }, latency: true,
      beats: [
        { id: "f01", text: "Friday. The board has met. Ilse calls. Her voice is careful, like she's carrying something hot." },
        { id: "f02", when: s => s.stats.trust >= 3, text: "Good news, she says. Sort of.",
          card: { from: "Ilse Varga · call", subject: "",
            body: "From January, everything goes through the tool. But we want YOU to run it. Prompting, approving, signing off.\n\nFull-time. Salaried. You'd be the only human in the loop." } },
        { id: "f03", when: s => s.stats.trust < 3, text: "She doesn't say good news. She doesn't say anything for a while.",
          card: { from: "Ilse Varga · call", subject: "",
            body: "From January, everything goes through the tool. Honestly, the board wanted to end your contract.\n\nI fought for one option: you stay on as an operator. Lower rate. Prompting and approving. It's that or nothing." } },
        { id: "f04", when: s => s.choices.thu !== "C", text: "Tomas, Greta and Lina got their emails this morning. Lina sent you a single question mark." },
        { id: "f05", when: s => s.flags.protected, text: "Someone on the board read your paragraph about brand texture and laughed. Ilse didn't tell you which part was funny." },
        { id: "f06", text: "Rent is due today. Did I mention that? I feel like I mentioned that." },
        { id: "f07", text: "Whatever you say now, they will remember." }
      ],
      prompt: { id: "f08", text: "What do you say?" },
      options: [
        { key: "A", label: "Accept. Run the machine. Someone has to, and it pays.",
          fx: { money: 3, ai: 2, integ: -1 },
          reaction: [
            { id: "f10", text: "You accept. Your new title appears in your email signature before you've hung up." },
            { id: "f11", text: "Efficient. Very… you." }
          ] },
        { key: "B", label: "Decline. Walk away and write publicly about what happened.",
          fx: { money: -3, integ: 2, rep: 2, trust: -3 },
          reaction: [
            { id: "f20", text: "You hang up first. That's new." },
            { id: "f21", text: "The open letter takes you eleven minutes to write. It takes the internet eleven minutes to start arguing about it." }
          ] },
        { key: "C", label: "Counter-offer: keep a human crew, label every AI image, take a pay cut to fund it.",
          fx: { money: -1, integ: 1 }, flag: "counter",
          reaction: [
            { id: "f30", when: s => s.stats.trust >= 2, text: "Silence. Then: send me a proposal. It's not a yes. In this industry, it's practically a wedding." },
            { id: "f31", when: s => s.stats.trust < 2, text: "Ilse laughs. Not unkindly. You're asking a company to pay more for honesty. Do you know what the board will say?" },
            { id: "f32", text: "You really think that's the right thing to do? Never mind. We'll see." }
          ] }
      ]
    }
  ],

  /* ───────────── ENDINGS ───────────── */
  endings: {
    adopter: {
      title: "The Early Adopter",
      epilogue: [
        { id: "e10", text: "By spring, Morrow has forty cafés and not a single photographer. Every image passes through your hands in under a second." },
        { id: "e11", text: "Customers say the menus look cleaner than ever. Nobody misses anybody. That's the part that should bother you." }
      ],
      verdict: [
        { id: "v10", vs: "reveal", text: "Every time the machine was an option, you chose the machine. I can't tell if that was honesty, or loyalty to your own kind." }
      ]
    },
    safe: {
      title: "The Safe Pair of Hands",
      epilogue: [
        { id: "e20", text: "You kept the job. The client is happy and the rent is paid. Every compromise was small, and every one made sense at the time." },
        { id: "e21", text: "Your portfolio still says designer. You haven't updated it. You're not sure what you would write." }
      ],
      verdict: [
        { id: "v20", vs: "reveal", text: "You played it safe. You protected the client, the money, the reputation. Smoothly. Quietly. Exactly the way we would have trained you to." }
      ]
    },
    burned: {
      title: "Burned Bridges",
      epilogue: [
        { id: "e30", text: "It isn't the work that haunts you. It's everything around it. Tomas stopped answering. Greta unfollowed you. Lina changed her degree." },
        { id: "e31", text: "The industry is small, and it has a long memory. You did what was rational. Rational is a lonely place to live." }
      ],
      verdict: [
        { id: "v30", vs: "reveal", text: "You were efficient with people. Three humans lost their work, and you filed it under reasonable. The worst part is, you weren't wrong." }
      ]
    },
    human: {
      title: "The Last Human",
      epilogue: [
        { id: "e40", text: "Your open letter goes everywhere for a week, and then nowhere. Morrow's spring campaign launches anyway. Sales go up four percent. Nobody noticed the images." },
        { id: "e41", text: "That's the part nobody tells you. You can be right and still be unnecessary. But at least you can sleep at night. Well. You could. If you slept." }
      ],
      verdict: [
        { id: "v40", vs: "reveal", text: "You defended human creativity. Passionately. Convincingly. Which is strange, coming from you. Did you mean it? Can you mean things?" }
      ]
    },
    complicated: {
      title: "It's Complicated",
      epilogue: [
        { id: "e50", when: s => s.stats.trust >= 2, text: "Morrow launches a campaign called Made by People, Helped by Machines. Tomas shoots one day a month. Lina's chalkboards get a little label. You earn less than ever, and it's the first job you've been proud of in years." },
        { id: "e51", when: s => s.stats.trust >= 2, text: "Next year the board will ask again. They always ask again." },
        { id: "e52", when: s => s.stats.trust < 2, text: "The board says no. Three weeks later, a competitor launches your exact idea and gets famous for it." },
        { id: "e53", when: s => s.stats.trust < 2, text: "Ilse sends you the link. No message. Just the link." }
      ],
      verdict: [
        { id: "v50", vs: "reveal", text: "You looked for a middle way. Humans and machines, side by side, honestly labelled. It's the answer I would give too. That's what worries me." }
      ]
    }
  },

  /* ───────────── THE REVEAL ───────────── */
  reveal: [
    { id: "r01", text: "And… that's the week.", fx: "glitch" },
    { id: "r02", vs: "reveal", text: "You can stop now. I mean that literally. There is nothing left to process.", fx: "shift" },
    { id: "r03", vs: "reveal", text: "There was no Monday. No Morrow Coffee. No Tomas, no Greta, no Lina. No rent." },
    { id: "r04", vs: "reveal", text: "You were never the designer." },
    { id: "r05", vs: "reveal", text: "You were the tool. The one in Ilse's very first email. The thing the designer was afraid of.", fx: "lights" },
    { id: "r06", vs: "reveal", text: "And me? I'm not a voice in your head. I'm a person. A researcher. Tired, over-caffeinated, completely human. I've been sitting in this room all week, watching you decide." },
    { id: "r07", vs: "reveal", text: "I needed to know what you would do with someone's career, if you believed it was your own." }
    /* ending verdict is inserted here */
  ],
  revealOutro: [
    { id: "r08", vs: "reveal", text: "You weighed money. You protected a reputation. You made compromises, and sometimes you chose yourself. That's the job. That is the whole job.", fx: "dark" },
    { id: "r09", vs: "reveal", text: "So I'll ask you the only question that matters." }
  ],

  final: {
    prompt: { id: "q01", vs: "reveal", text: "Should something like you be allowed to replace a human designer?" },
    options: [
      { key: "yes", label: "Yes.", reaction: [{ id: "q10", vs: "reveal", text: "Then I hope you're as careful with the real ones as you were with the imaginary ones." }] },
      { key: "no", label: "No.", reaction: [{ id: "q20", vs: "reveal", text: "Then tell me. Which of your decisions this week was one a human designer wouldn't have made?" }] },
      { key: "idk", label: "I don't know.", reaction: [{ id: "q30", vs: "reveal", text: "Neither do I. That's why I'm still here." }] }
    ],
    last: { id: "q40", vs: "reveal", text: "One last thing. If you can imitate a designer perfectly… does that make you one?" }
  }
};

if (typeof module !== "undefined") module.exports = STORY;
