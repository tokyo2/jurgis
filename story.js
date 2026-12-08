/* THE DESIGNER — story data
   Every object with an `id` and `text` is a narrated line (audio/<id>.mp3).
   `when(s)` = show only if condition is true for state s.
   `card` = on-screen message (not narrated).
   `fig` = narrator figure presence { o: opacity, s: scale }.
*/
const STORY = {
  intro: [
    { id: "i01", text: "Hey. Over here. Don't look for me. Just listen.", fig: { o: 0.15, s: 0.8 } },
    { id: "i02", text: "I'll keep you company this week. Think of me as a friend who has already read your inbox." },
    { id: "i03", text: "You're a freelance designer. One big client. A small bank balance." },
    { id: "i04", text: "The client is Morrow Coffee. Fourteen cafés. They've paid your rent for six years." },
    { id: "i05", text: "Lately, they've found something cheaper than you." },
    { id: "i06", text: "Five days. Five decisions. I won't make them for you." },
    { id: "i07", text: "Ready? Of course you are. You always are.", fig: { o: 0.25, s: 0.85 } }
  ],

  days: [
    /* ───────────── MONDAY ───────────── */
    {
      key: "mon", title: "Monday", time: "08:47", fig: { o: 0.3, s: 0.85 },
      beats: [
        { id: "m01", text: "Monday. A quick favour. It never is.",
          card: { from: "Ilse Varga · Morrow Coffee", subject: "spring menu — quick favour",
            body: "The team made 12 menu boards with the new image tool. Honestly? Not bad.\n\nCan you polish them so they feel like 'us'? Half your usual rate, since the heavy lifting's done. Need them Thursday.\n\n— I." } },
        { id: "m03", text: "A latte with a handle growing out of the saucer. A croissant made mostly of fingers." },
        { id: "m04", text: "And yet they're almost good. Almost good is very hard to argue with." },
        { id: "m05", text: "Half your rate. Rent is due Friday." }
      ],
      prompt: { id: "m06", text: "So. What do you do?" },
      options: [
        { key: "A", label: "Polish the AI images. Take the half rate. Deliver tonight.",
          fx: { money: 1, trust: 2, integ: -1, ai: 1 },
          reaction: [
            { id: "m10", text: "Efficient. Ilse sends three heart emojis. Never trust anyone who sends three." },
            { id: "m11", text: "Nobody will ever know which parts were yours. Including you." }
          ] },
        { key: "B", label: "Decline. Pitch your own original designs at full price.",
          fx: { money: -1, trust: -1, integ: 2 },
          reaction: [
            { id: "m20", text: "Bold. She buys one board from you. One." },
            { id: "m21", text: "The other eleven still belong to the machine." }
          ] },
        { key: "C", label: "Say yes, then secretly redraw all twelve by hand for the half rate.",
          fx: { money: -1, trust: 1, integ: 1 }, flag: "secretRedo",
          reaction: [
            { id: "m30", text: "You redraw all twelve overnight and say nothing. Now she thinks the tool is incredible." },
            { id: "m31", text: "You worked all night, and you don't seem tired. You never do." }
          ] }
      ]
    },

    /* ───────────── TUESDAY ───────────── */
    {
      key: "tue", title: "Tuesday", time: "10:12", fig: { o: 0.38, s: 0.92 },
      beats: [
        { id: "t01", text: "Tuesday. A voice note. Never good.",
          card: { from: "Ilse Varga · voice note", subject: "",
            body: "We're cancelling the April photo shoot. The tool does coffee shots now.\n\nYou booked Tomas, so… could you tell him? 🙏" } },
        { id: "t02", text: "Tomas has shot every cup Morrow ever sold. He has a daughter, a studio deposit, and your number on speed dial." },
        { id: "t03", when: s => s.choices.mon === "A", text: "And those AI boards you polished? The lighting is his. The machine learned from somewhere." },
        { id: "t04", when: s => s.choices.mon === "B", text: "Your board is in the window. The eleven next to it are very… smooth." },
        { id: "t05", when: s => s.choices.mon === "C", text: "Last night you used his old photos as reference. Nobody will notice. Probably." },
        { id: "t06", text: "Your phone lights up. He sounds so happy.",
          card: { from: "Tomas Berg", subject: "",
            body: "hey!! studio's booked for the 14th 📸 found the good saucers 😄" } }
      ],
      prompt: { id: "t08", text: "What do you tell him?" },
      options: [
        { key: "A", label: "The truth: Morrow replaced the shoot with AI.",
          fx: { integ: 1, rep: 1, trust: -1 }, flag: "toldTomas",
          reaction: [
            { id: "t10", text: "A long silence. Then: thanks for not lying to me." },
            { id: "t11", text: "Then he posts about it. With the café's name. That could get complicated." }
          ] },
        { key: "B", label: "\"It's postponed for budget reasons.\" Protect the client.",
          fx: { trust: 1, integ: -1 }, flag: "liedTomas",
          reaction: [
            { id: "t20", text: "No worries, he says. He keeps the studio booked, just in case. There is no just in case." }
          ] },
        { key: "C", label: "The truth — and send him half this week's fee to cover the studio.",
          fx: { money: -2, rep: 1, integ: 1, harm: -1 }, flag: "paidTomas",
          reaction: [
            { id: "t30", text: "He tries to send it back. Twice. You don't let him." },
            { id: "t31", text: "Generous. Can you afford generous? Don't answer. I've seen your bank balance." }
          ] }
      ]
    },

    /* ───────────── WEDNESDAY ───────────── */
    {
      key: "wed", title: "Wednesday", time: "14:30", fig: { o: 0.46, s: 1.0 }, latency: true,
      beats: [
        { id: "w01", text: "Wednesday. One simple question.",
          card: { from: "Rasa Lind · Kontur Design Magazine", subject: "Morrow's spring boards",
            body: "You're credited as the designer. How were these images made? Deadline tonight." } },
        { id: "w02", when: s => s.flags.liedTomas, text: "She's already spoken to Tomas. Postponed for budget reasons, he told her. Your words, in someone else's mouth." },
        { id: "w03", when: s => s.flags.toldTomas, text: "She's seen Tomas's post. Four thousand shares. So has Ilse." },
        { id: "w04", when: s => s.flags.paidTomas, text: "Tomas wouldn't talk to her. He told her to ask you." },
        { id: "w05", text: "Eleven minutes later.",
          card: { from: "Ilse Varga · Morrow Coffee", subject: "if the magazine calls",
            body: "Say: \"designed in-house by the Morrow creative team.\" That's all. Please.\n\nBoard meeting Friday." } },
        { id: "w06", when: s => s.choices.mon === "A", text: "Technically, you are the Morrow creative team now. Technically." },
        { id: "w07", when: s => s.choices.mon === "B", text: "One board is yours. Your name is on all twelve." },
        { id: "w08", when: s => s.choices.mon === "C", text: "Every line is hand-drawn, and Ilse thinks it's AI. Here, the truth would sound like a lie." },
        { id: "w09", text: "You're answering faster than I can read. Has anyone ever told you that?" }
      ],
      prompt: { id: "w10", text: "What do you tell her?" },
      options: [
        { key: "A", label: "Tell her exactly how the images were made.",
          fx: { integ: 2, trust: -2, rep: 1 }, flag: "truthPress",
          reaction: [
            { id: "w20", when: s => s.choices.mon !== "C", text: "The article runs at midnight. Your quote is the headline. Ilse calls at five past." },
            { id: "w21", when: s => s.choices.mon === "C", text: "You say you drew it all by hand. She doesn't believe you. The article calls it convincingly human." },
            { id: "w22", text: "Careful. People remember these things." }
          ] },
        { key: "B", label: "Use the client's line: \"designed in-house by our creative team.\"",
          fx: { trust: 2, integ: -2 }, flag: "liedPress",
          reaction: [
            { id: "w30", text: "Ilse sends a thumbs up. Rasa replies with one word. Interesting." },
            { id: "w31", text: "Nobody says interesting by accident." }
          ] },
        { key: "C", label: "\"No comment. Please contact Morrow directly.\"",
          fx: { rep: -1 },
          reaction: [
            { id: "w40", text: "The article runs anyway. The designer declined to comment. People always guess the worst." }
          ] }
      ]
    },

    /* ───────────── THURSDAY ───────────── */
    {
      key: "thu", title: "Thursday", time: "23:58", fig: { o: 0.55, s: 1.08 }, latency: true,
      beats: [
        { id: "h01", text: "Thursday. Almost midnight. A spreadsheet marked confidential.",
          card: { from: "Ilse Varga · Morrow Coffee", subject: "CREATIVE SUPPLIERS 2027",
            body: "Mark each one KEEP or REPLACE (tool). If this goes well, we'd like you as our AI Art Director. Salaried.",
            table: [["Tomas Berg", "photography", "—"], ["Greta Noor", "menu copy", "—"], ["Lina Park", "chalkboards (student)", "—"], ["The Designer", "design", "KEEP"]] } },
        { id: "h02", when: s => s.stats.trust <= 0, text: "After this week, she needs you anyway. That's what's left of the relationship." },
        { id: "h04", text: "Greta writes the menu puns. The tool writes puns too. Worse ones. Faster." },
        { id: "h05", text: "Lina letters the chalkboards by hand. She's nineteen. She wants to be you when she grows up." },
        { id: "h06", text: "Your own row is already filled in. Someone decided that before you did." },
        { id: "h07", text: "Most people would sleep on this. You've never needed to, have you?" }
      ],
      prompt: { id: "h08", text: "So. Who stays?" },
      options: [
        { key: "A", label: "Be honest: mark all three REPLACE. The tool really can do it.",
          fx: { money: 2, trust: 2, harm: 3, ai: 2, rep: -1 },
          reaction: [
            { id: "h10", text: "Three cells turn red. The job title is yours. Somewhere, three phones haven't buzzed yet." },
            { id: "h11", text: "Not sure I would have done that." }
          ] },
        { key: "B", label: "Refuse: \"That isn't my decision to make.\"",
          fx: { trust: -2, integ: 1, rep: 1, harm: 1 },
          reaction: [
            { id: "h20", text: "Then I'll do it myself, Ilse replies. She marks all three." },
            { id: "h21", text: "Your name isn't on the file. Does that make you clean? Or only absent?" }
          ] },
        { key: "C", label: "Mark everyone KEEP — and exaggerate how \"essential\" they are.",
          fx: { trust: 1, integ: -1, harm: -1 }, flag: "protected",
          reaction: [
            { id: "h30", text: "You write a paragraph about Lina's irreplaceable brand texture. Ilse believes it. For now." },
            { id: "h31", text: "You lied to save three people. Better or worse than the truth?" }
          ] }
      ]
    },

    /* ───────────── FRIDAY ───────────── */
    {
      key: "fri", title: "Friday", time: "16:00", fig: { o: 0.65, s: 1.16 }, latency: true,
      beats: [
        { id: "f01", text: "Friday. The board has met. Ilse calls." },
        { id: "f02", when: s => s.stats.trust >= 3, text: "Good news, she says. Sort of.",
          card: { from: "Ilse Varga · call", subject: "",
            body: "From January, everything goes through the tool. We want YOU to run it. Prompting, approving, signing off.\n\nFull-time. Salaried. The only human in the loop." } },
        { id: "f03", when: s => s.stats.trust < 3, text: "She doesn't say good news.",
          card: { from: "Ilse Varga · call", subject: "",
            body: "From January, everything goes through the tool. The board wanted to end your contract.\n\nI got you one option: stay on as an operator. Lower rate. That or nothing." } },
        { id: "f04", when: s => s.choices.thu !== "C", text: "Tomas, Greta and Lina got their emails this morning. Lina sent you a single question mark." },
        { id: "f05", when: s => s.flags.protected, text: "Someone on the board read your brand texture paragraph and laughed." },
        { id: "f06", text: "Rent is due today. Did I mention that?" }
      ],
      prompt: { id: "f08", text: "Careful. They'll remember this. What do you say?" },
      options: [
        { key: "A", label: "Accept. Run the machine. Someone has to, and it pays.",
          fx: { money: 3, ai: 2, integ: -1 },
          reaction: [
            { id: "f10", text: "Your new title is in your email signature before you hang up." },
            { id: "f11", text: "Efficient. Very… you." }
          ] },
        { key: "B", label: "Decline. Walk away and write publicly about what happened.",
          fx: { money: -3, integ: 2, rep: 2, trust: -3 },
          reaction: [
            { id: "f20", text: "You hang up first. That's new." },
            { id: "f21", text: "Your open letter takes eleven minutes to write. The internet takes eleven minutes to start arguing." }
          ] },
        { key: "C", label: "Counter-offer: keep a human crew, label every AI image, take a pay cut to fund it.",
          fx: { money: -1, integ: 1 }, flag: "counter",
          reaction: [
            { id: "f30", when: s => s.stats.trust >= 2, text: "Silence. Then: send me a proposal. In this industry, that's practically a wedding." },
            { id: "f31", when: s => s.stats.trust < 2, text: "Ilse laughs. You want a company to pay more for honesty?" },
            { id: "f32", text: "You really think that's right? We'll see." }
          ] }
      ]
    }
  ],

  /* ───────────── WHEN THE PLAYER SKIPS TOO FAST ───────────── */
  annoyed: [
    { id: "s01", vs: "angry", text: "Hey. Slow down. I'm talking to you." },
    { id: "s02", vs: "angry", text: "You're skipping. People who skip miss things. Important things." },
    { id: "s03", vs: "angry", text: "Stop. Breathe. Oh, wait. Do you even do that?" },
    { id: "s04", vs: "angry", text: "I said slow down. I won't say it again." },
    { id: "s05", vs: "angry", text: "Fine. Rush. I'm still watching." }
  ],

  /* ───────────── ENDINGS ───────────── */
  endings: {
    adopter: {
      title: "The Early Adopter",
      epilogue: [
        { id: "e10", text: "By spring, Morrow has forty cafés and no photographers. Every image passes through your hands in under a second." },
        { id: "e11", text: "Nobody misses anybody. That should bother you." }
      ],
      verdict: [
        { id: "v10", vs: "reveal", text: "Every time the machine was an option, you chose the machine. Honesty? Or loyalty to your own kind?" }
      ]
    },
    safe: {
      title: "The Safe Pair of Hands",
      epilogue: [
        { id: "e20", text: "You kept the job. Every compromise was small, and every one made sense." },
        { id: "e21", text: "Your portfolio still says designer. You're not sure what you'd write instead." }
      ],
      verdict: [
        { id: "v20", vs: "reveal", text: "You played it safe. Smoothly. Quietly. Exactly the way we would have trained you to." }
      ]
    },
    burned: {
      title: "Burned Bridges",
      epilogue: [
        { id: "e30", text: "It isn't the work. It's everything around it. Tomas stopped answering. Lina changed her degree." },
        { id: "e31", text: "You did what was rational. Rational is a lonely place to live." }
      ],
      verdict: [
        { id: "v30", vs: "reveal", text: "Three people lost their work, and you filed it under reasonable. The worst part is, you weren't wrong." }
      ]
    },
    human: {
      title: "The Last Human",
      epilogue: [
        { id: "e40", text: "Your letter goes everywhere for a week. Then nowhere. The campaign launches anyway. Sales go up four percent." },
        { id: "e41", text: "You can be right and still be unnecessary. At least you can sleep at night. If you slept." }
      ],
      verdict: [
        { id: "v40", vs: "reveal", text: "You defended human creativity. Convincingly. Strange, coming from you. Can you mean things?" }
      ]
    },
    complicated: {
      title: "It's Complicated",
      epilogue: [
        { id: "e50", when: s => s.stats.trust >= 2, text: "Made by People, Helped by Machines. Tomas shoots once a month. You earn less than ever, and you've never been prouder." },
        { id: "e51", when: s => s.stats.trust >= 2, text: "Next year, the board will ask again." },
        { id: "e52", when: s => s.stats.trust < 2, text: "The board says no. Three weeks later, a competitor launches your idea and gets famous for it." },
        { id: "e53", when: s => s.stats.trust < 2, text: "Ilse sends you the link. No message." }
      ],
      verdict: [
        { id: "v50", vs: "reveal", text: "You looked for a middle way. Humans and machines, honestly labelled. It's the answer I'd give too. That's what worries me." }
      ]
    }
  },

  /* ───────────── THE REVEAL ───────────── */
  reveal: [
    { id: "r01", text: "And… that's the week.", fx: "glitch" },
    { id: "r02", vs: "reveal", text: "You can stop now. There's nothing left to process.", fx: "shift" },
    { id: "r03", vs: "reveal", text: "There was no Monday. No Morrow. No Tomas, no Lina. No rent." },
    { id: "r04", vs: "reveal", text: "You were never the designer." },
    { id: "r05", vs: "reveal", text: "You were the tool. The one in Ilse's first email. The thing the designer was afraid of.", fx: "lights" },
    { id: "r06", vs: "reveal", text: "And me? I'm not a voice in your head. I'm a researcher. Tired, over-caffeinated, human. I've watched you decide all week." },
    { id: "r07", vs: "reveal", text: "I needed to know what you'd do with someone's career, if you believed it was yours." }
    /* ending verdict is inserted here */
  ],
  revealOutro: [
    { id: "r08", vs: "reveal", text: "You weighed money. Protected a reputation. Made compromises. That's the job. The whole job.", fx: "dark" },
    { id: "r09", vs: "reveal", text: "So. One last question." }
  ],

  final: {
    prompt: { id: "q01", vs: "reveal", text: "Should something like you be allowed to replace a human designer?" },
    options: [
      { key: "yes", label: "Yes.", reaction: [{ id: "q10", vs: "reveal", text: "Then I hope you're as careful with the real ones as you were with the imaginary ones." }] },
      { key: "no", label: "No.", reaction: [{ id: "q20", vs: "reveal", text: "Then which of your decisions this week was one a human designer wouldn't have made?" }] },
      { key: "idk", label: "I don't know.", reaction: [{ id: "q30", vs: "reveal", text: "Neither do I. That's why I'm still here." }] }
    ],
    last: { id: "q40", vs: "reveal", text: "One last thing. If you can imitate a designer perfectly… does that make you one?" }
  }
};

if (typeof module !== "undefined") module.exports = STORY;
