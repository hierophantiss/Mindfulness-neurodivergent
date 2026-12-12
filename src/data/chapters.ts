import { Chapter } from './types';

// Chapters 1–6 and 8–11 follow book/workbook_el.md (the master); the English
// text is translated from the Greek app text. Concept markers {{id}} open the
// matching entry in concepts.ts.
export const CHAPTERS_DATA: Record<string, Chapter[]> = {
  "en": [
    {
      "num": 1,
      "title": "Body",
      "sub": "The Stability of \"Here\"",
      "tag": "Here",
      "color": "var(--color-axis-body)",
      "hex": "#7A9E7E",
      "icon": "⚓",
      "summary": "The body is the undeniable ground of the present moment. You learn to perceive gravity, your posture and your contact with space, as the starting point of every practice.",
      "tldr": "The body is the only place that is always \"Here\". Gravity is the direct proof of your presence. Feel your weight, and the mind finds somewhere to stand.",
      "theorySections": [
        {
          "title": "The Beginning: Relaxation and Grounding",
          "paragraphs": [
            "We usually begin the Fourfold Axis with a point of support: a chair, a bed, the floor. The body may offer a way into \"Here\", but it does not have to feel stable or relaxed first. If body focus is unhelpful, begin with a familiar object, sound or texture. First the earth, then the sky — one available point before any invitation to open.",
            "Your body is not just a vehicle. It is a living archive of your experiences. The posture you have formed often carries the rejection, the disappointment and the tension you lived through because you felt different. These experiences get \"locked in\" as chronic tightness in the shoulders, the back, the pelvis and the jaw."
          ]
        },
        {
          "title": "Gravity: The Undeniable \"Here\"",
          "paragraphs": [
            "Gravity{{gravity}} is not just a force. It is the proof of \"Here\". It shows you, beyond any doubt, exactly the point where you can exist in space, at this very moment. Grounding{{grounding}} is the first act of relaxation."
          ],
          "interactive": "gravity_thoughts"
        },
        {
          "title": "Your Goal",
          "paragraphs": [
            "• <strong>Not:</strong> to achieve a specific, perfect posture.\n• <strong>Not:</strong> to stop your thoughts.\n• <strong>Yes:</strong> to explore a point of contact without demanding a particular posture or feeling."
          ]
        },
        {
          "title": "The Body, Space and the Sense of Safety",
          "paragraphs": [
            "Deep relaxation in the body is never an isolated act. It always presupposes awareness of space. Through the senses, your body keeps informing you of your position in space{{proprioception}}.",
            "When space is perceived as open and welcoming, the body is given permission to let go of tightness and relax. True grounding happens only in a space you feel can hold you. The body and space work together{{gibson_1979}}."
          ]
        },
        {
          "title": "Escaping the Concepts",
          "paragraphs": [
            "Inside the body there are no concepts, only sensations{{interoception}}: weight, warmth, pressure, pulse. When you turn to the body, you step out of thinking without fighting thinking.",
            "When the mind has no stable, undeniable base in the present, it often falls into the trap of inner analysis and scenarios. Focusing on gravity gives you a way out of these mental scenarios.",
            "Analysis and observation come in their own time, once stability is there.",
            "This is a good moment to name two functions you will meet throughout this guide. The <strong>Mechanical Mind</strong>{{mechanical_mind}} is the part of the mind that analyses the past and plans the future: a useful tool, but with no sense of now. The <strong>Open Mind</strong> is its complementary function: it observes without analysing, embraces without judging, sees beyond the scenarios. The content of the Mechanical Mind is recognised and let go, if it is not useful or if it is harmful, without any need for analysis. You will meet both again, in detail, in Chapter 5.",
            "<strong>An undeniable \"Here\" and a ceaseless flow.</strong> While gravity gives you an unshakeable \"Here\", on a larger scale there is only movement and flow (like the Earth around the Sun). Mindfulness teaches you to embrace both poles: the stability of gravity and the ceaseless flow of life.",
            "<strong>An important note on time.</strong> Changing posture and tension takes a good while. The habit was built over years and the body has been moulded. Do not rush and do not push yourself. Persistence in gentleness is the greatest act of self-regulation."
          ]
        },
        {
          "title": "Four Exercises for Earth",
          "paragraphs": [
            "From a single moment to a few minutes. Start with whichever suits you.",
            "1. <strong>The drop of weight</strong> (1 second) — Wherever you are, stop for a moment and let your weight \"drop\" towards the earth. That is all.\n2. <strong>The soles</strong> (20 seconds) — Bring your attention to the soles of your feet. Feel the contact with the ground, the weight spreading, the earth holding you.\n3. <strong>The axis</strong> (1 minute) — Feel the imaginary vertical line from the crown of your head to your soles. With each exhale, soften your jaw and shoulders around it.\n4. <strong>Slow walking</strong> (2–3 minutes) — Walk more slowly than usual, feeling each sole touch down and push off. The earth holds you at every step."
          ],
          "actionLink": {
            "url": "/practice/grounding",
            "label": "Guided grounding exercise"
          }
        }
      ],
      "exercise": {
        "title": "The Book / Box",
        "steps": [
          "Position: Stand comfortably upright.",
          "Prop (optional): Take a book or a box and place it on your head.",
          "Focus: Notice how you need to stand so that it does not fall. Feel the weight descend smoothly through the neck, the spine and the pelvis.",
          "Sensation: Feel the weight, the touch of your soles on the ground and the sense of the axis that keeps you upright."
        ]
      },
      "insight": "Gravity is always here. The body is always here. That is enough to begin.",
      "reflection": "After the exercise, what did I notice in my body?"
    },
    {
      "num": 2,
      "title": "Breath",
      "sub": "The Rhythm of Life",
      "tag": "Energy",
      "color": "var(--color-axis-breath)",
      "hex": "#7FA9E4",
      "icon": "🫁",
      "summary": "The breath connects you with the rhythm of life and teaches the acceptance of impermanence. Every inhale and exhale is a small rehearsal of beginning and ending.",
      "tldr": "The breath is the rhythm that is always with you. First you observe it; then you regulate it gently, and the rhythm is cultivated over time.",
      "theorySections": [
        {
          "title": "The Rhythm of Existence",
          "paragraphs": [
            "If the body joins you to the earth, the breath connects you with the air and the ceaseless flow of the world. It is the rhythm that accompanies you from birth to the end.",
            "Observing the breath teaches you the natural rhythm of existence and the acceptance of impermanence. Each inhale is held for a moment and then let go with the exhale.",
            "• <strong>INHALE — The Beginning:</strong> birth, receiving.\n• <strong>PAUSE — The Moment:</strong> existing in the now.\n• <strong>EXHALE — The Ending:</strong> release, acceptance.",
            "These are images of receiving and letting go, not instructions to stop the breath. In observation, let the breath follow its own course.",
            "This matters for the neurodivergent mind: when you feel an intense emotion, it can feel permanent. By observing the rhythm of the breath, you learn that every state is passing."
          ],
          "image": "/breathchapter.svg"
        },
        {
          "title": "The Act of Observation — Inner Touch",
          "paragraphs": [
            "The first step is acceptance. You do not need to control your breath. To begin, it is enough to observe it as it is: deep or shallow, slow or fast, free or tight. Notice:",
            "• The feeling of the air touching the nostrils{{interoception}}.\n• The expansion and contraction of the chest.\n• The movement of the belly.\n• The small change in the body's posture with each inhale and exhale.",
            "<strong>The breath as an indicator.</strong> If it is tight or shallow, it shows tension. If it is slow and deep, it shows relaxation. The breath is the indicator of your inner state."
          ],
          "interactive": "eswterikhafh"
        },
        {
          "title": "Observe, Then Gently Regulate",
          "paragraphs": [
            "First you observe: you leave the breath as it is and see it. Then, gently, you regulate: you give it a rhythm, a little slower and steadier. This is cultivated over time. Many of us learned to breathe shallow or fast; a gentle rhythm becomes familiar with practice, not by force.",
            "The book and the app use three rhythms. Each suits a different moment; they are part of the same cultivation, not a ladder to climb:",
            "• <strong>5-5</strong> (inhale 5, exhale 5): daily, in a neutral state; balance and steadying; restless air becomes a current\n• <strong>4-6</strong> (inhale 4, exhale 6): when the wind picks up; a slightly longer exhale{{slow_exhale}}, which can tell the nervous system \"we are safe\"{{vagus_nerve}}\n• <strong>4-2-7</strong> (inhale 4, pause 2, exhale 7): in a quiet moment, for deep relaxation; a soft pause and a long, unhurried exhale",
            "In the app you will also find the 4-7-8 variation, the well-known pattern taught by Andrew Weil; it is not the same as 4-2-7, though it too brings a long exhale after a pause.",
            "Begin with the one that feels comfortable. There is no number of rounds to complete. Breathe through the nose or mouth, as is comfortable. Do not force the lungs full or empty; on the long exhale the belly draws in gently, without strain. The pause in 4-2-7 is a gentle resting moment, never strained; if it tightens anything, leave it out. Shorten the count or return to ordinary breathing whenever you want. You never need to force the air in."
          ]
        },
        {
          "title": "When to Stop the Count",
          "paragraphs": [
            "If the rhythm brings dizziness, air hunger, strain or more anxiety, stop the count and leave the breath to itself. Use an external anchor (an object, a sound, a point of support) or finish. For anxiety and overload, Chapter 8 begins with reducing demands; breathing is only one possible choice."
          ]
        },
        {
          "title": "The Winds of Emotion",
          "paragraphs": [
            "We have seen the breath as an indicator. But there is a second, old reading too: emotions are winds. They are not ideas in the head; they are weather in the body and in the breath. That is where you can read them, before you find words for them.",
            "• <strong>Anger</strong> — a strong, rising wind: it swells the chest, lifts the breath and makes it shallow.\n• <strong>Anxiety</strong> — a wind that keeps changing direction: breath unsteady, short, without rhythm.\n• <strong>Sadness</strong> — stillness and damp: the air grows heavy, the breath thins out, with sighs that come on their own.\n• <strong>Numbness</strong> — thick fog in still air: breath so faint it is almost forgotten.\n• <strong>Calm and joy</strong> — a light, steady breeze: breath deep and unforced. The map does not only show bad weather.",
            "If the question \"what are you feeling?\" brings you a blank, nothing is missing in you. You were simply asked to translate the weather into words without first being taught to observe it.",
            "<strong>First you read the weather.</strong> What wind is it? Where do I feel it in the body? How long has it been blowing? No \"why\", no stories. Just the weather, now. Recognition is already regulation{{corrigan_2010}}: a wind you have seen does not rule you the way a wind you deny is blowing does.",
            "<strong>Then you choose how to accompany the weather.</strong> You observe the breath first; then, if it suits you, you give it one of the rhythms above. You may also use another anchor entirely. A familiar hum is an option too, if you like it; no sound or rhythm promises to stop the weather."
          ],
          "actionLink": {
            "url": "/practice?category=vocal",
            "label": "Chanting & Resonance"
          }
        },
        {
          "title": "Gusts, Systems, Climate",
          "paragraphs": [
            "An honest word: not all winds obey the same tools.",
            "• <strong>Gusts (minutes):</strong> a sudden irritation, a wave of anxiety. Breath practice may be useful, or another kind of support may suit you better.\n• <strong>Weather systems (days):</strong> the anger or hurt after a rejection may still be blowing tomorrow. If the breathing does not put it out, you have not failed: this wind has its own duration. Here the goal changes. Not to change the weather, but to keep the boat seaworthy. Food, sleep, a person to talk to, reading the weather again. That is success.\n• <strong>Climate (years):</strong> the long patterns that come from far back. They are not solved in a day, and for the deepest ones it is worth having a professional alongside you. But knowing your climate changes what happens in between: when the wind rises out of proportion to its trigger, you do not conclude \"something is wrong with me\", you recognise \"I know this pattern\". The pain stays; what goes is the second pain, the confusion and the self-blame.",
            "None of this means you are broken. It means you have weather, like everyone. Now you also have a map."
          ],
          "actionLink": {
            "url": "/rabbithole/riding-the-wind",
            "label": "In the Rabbit Hole: Learning to Ride the Wind"
          }
        },
        {
          "title": "The Axis of Presence",
          "paragraphs": [
            "Through its movement, the breath strengthens the axis of presence that rests on gravity. It works as a counterweight to the flow of thoughts: while the mind may be racing, the breath keeps the body in the now.",
            "The tool here is twofold: to recognise the rhythm and quality of your breath, and to feel how its movement supports the body–gravity axis, bringing you back against the flow of thoughts.",
            "The breath teaches you to observe first, and to intervene only gently. That ability is the bridge to the next step: Attention."
          ]
        },
        {
          "title": "Four Exercises for Air",
          "paragraphs": [
            "1. <strong>One breath</strong> (1 breath) — Observe a single inhale and exhale, without changing anything. Just see it as it is.\n2. <strong>The air at the nostrils</strong> (30 seconds) — Feel the cool stream on the inhale, the warmer one on the exhale. Only the point where the air touches.\n3. <strong>Gentle rhythm</strong> (1 minute) — After observing, if comfortable, an easy count of four in and six out, with no pause; on the long exhale the belly draws in gently, without strain. Shorten the count or stop at any time. This is gentle regulation; exercises 1 and 2 only observe.\n4. <strong>Humming on the exhale</strong> (1–2 minutes) — Take a quiet inhale and, on the exhale, make a soft \"mmm\". Feel the vibration. Stop if sound, vibration or following the exhale adds discomfort."
          ],
          "actionLink": {
            "url": "/practice",
            "label": "Guided breathing"
          }
        }
      ],
      "exercise": {
        "title": "The Active Return",
        "steps": [
          "Body or another anchor: Sit, lie down, stand or move comfortably. Notice support, or choose a familiar external point.",
          "Observe: Notice one ordinary inhale or exhale without changing it. No belly movement needs to be added.",
          "Then gently regulate: If it is comfortable, let the breath take one of the rhythms above, softly. If counting adds strain, let it go.",
          "Finish: Stay with your anchor, change it or stop. If discomfort increases, let go of the exercise and reorient to something familiar."
        ]
      },
      "insight": "I observe first, then gently regulate; the rhythm grows with practice. I can shorten the count, stop, or use another anchor at any time.",
      "reflection": "How was my breath during the exercise? (fast/slow, shallow/deep, tight/free)"
    },
    {
      "num": 3,
      "title": "Attention",
      "sub": "The Lens of Consciousness",
      "tag": "Direction",
      "color": "var(--color-axis-focus)",
      "hex": "#C8922A",
      "icon": "🔦",
      "summary": "Attention is the lens of the mind: it can focus, open, scatter or get stuck. You learn to recognise where it is and to bring it back gently, without self-criticism.",
      "tldr": "Attention is the lens: it focuses, opens, scatters, gets stuck. You do not scold it; you see it and bring it back gently.",
      "theorySections": [
        {
          "title": "The Four Forms of Attention",
          "paragraphs": [
            "Attention is the third axis and the tool that decides where the mind will settle. The body is the base, the breath the rhythm, and attention is the lens that lights up the present moment.",
            "<strong>Closed Attention.</strong> The beam gathers on one point. Useful for concentration. For example, you look steadily at an object.",
            "<strong>Open Attention.</strong> The beam opens and lights up many things at once. You hear the sounds, feel the body, breathe. Everything fits in the same awareness.",
            "<strong>Scattered Attention.</strong> Attention is like a monkey leaping from branch to branch. The aim is not to \"kill\" it but to bring it gently back.",
            "<strong>Stuck Attention.</strong> The beam gets stuck{{hyperfocus}} on an outer object or on mental content: a thought, a worry. Excessive self-reference (\"why do I feel like this? what does it mean?\") is its typical form. It is the state that deserves the most attention, and the next section is devoted to it."
          ],
          "interactive": "three_attention"
        },
        {
          "title": "The Vicious Circles: \"Otherwise\" and \"Should\"",
          "paragraphs": [
            "Where exactly does the beam get stuck? Most of the time, in two patterns:",
            "• <strong>\"How things could have been\"</strong> — the mind replays the past with a different script: if I had said, if I had done, if it had gone otherwise.\n• <strong>\"How things should be\"</strong> — the mind compares the real with an ideal: this is how the day, the work, the others, I should have been.",
            "These patterns are circles that lead nowhere. Not from weakness, but by construction: they compare the real with something that does not exist, and what does not exist never answers. The beam can circle the same orbit for hours without arriving anywhere.",
            "And they do something more: <strong>they sustain and enlarge emotions.</strong> Remember the winds of the previous chapter. A wind that would have died down on its own in a few minutes is fanned up again by the circle every time it starts to fall. The circle is the wind's bellows. That is why some emotions last for days: it is not the weather blowing, it is us, and that is not blame: it is the point where you have a choice.",
            "The way out is not to analyse the circle; \"why am I thinking this?\" is a circle too. The way out is recognising the orbit: you see that the beam has entered the familiar bend, you give it a label, \"Otherwise\" or \"Should\", and you return gently to the steady point{{gentle_return}}. You do not need to win the argument with what does not exist. It is enough to see that it is an argument with what does not exist.",
            "If these circles are very familiar to you, it is not a flaw in your logic. It is an ability working overtime. The mind that runs scenarios is the same mind that predicts, plans and creates. And the \"should\" is often not even yours: it is years of other people's expectations speaking in your voice. We do not fight the scenario machine; we learn to see when it is spinning in empty space."
          ]
        },
        {
          "title": "Awareness of Attention",
          "paragraphs": [
            "In practice, attention does not start on its own. Here you meet the same four axes from inside attention; this is not a second system.",
            "• <strong>First the body.</strong> Notice for a moment what holds you: gravity, the seat, the floor. Attention has somewhere to stand.\n• <strong>Then the breath.</strong> Notice its rhythm as it is and, if it suits you, let it settle a little. It gives attention a pace to come back to.\n• <strong>Then attention itself.</strong> You see where it goes; you hold it on one point for a while; you widen it or narrow it; and when it has wandered, you bring it back. Noticing, holding, widening and narrowing, returning: these are its functions, and you cultivate them here and through the day.\n• <strong>Finally, awareness.</strong> Non-judging, in the now: thoughts, sounds and sensations come and go, and you do not have to follow each one. Here you no longer do; you let go.",
            "Thoughts are part of what attention meets, not a fifth axis or a replacement for Space. You do not have to hold all of this at once: one point is enough, and the rest can stay in the background."
          ],
          "interactive": "samatha_attention"
        },
        {
          "title": "The Power of the Label (Thought Labelling)",
          "paragraphs": [
            "When a thought pulls at you, simply going back to the breath can be hard. <strong>Labelling</strong>{{labeling}} gives you an in-between step: instead of getting involved in the content of the thought, give it a simple, one-word label and then return to the steady point.",
            "• You are thinking about what you have to do tomorrow → \"Planning\"\n• You are thinking about something you said that was wrong → \"Criticism\" or \"Past\"\n• You are worrying about something in the future → \"Worry\" or \"Scenario\""
          ],
          "actionLink": {
            "url": "/practice/microdoses",
            "label": "Attention small doses"
          }
        },
        {
          "title": "Sensory Overload",
          "paragraphs": [
            "A small simulation of scattered attention (sensory overload), so you can feel why the return to the axis is needed."
          ],
          "interactive": "attention_dispersion"
        },
        {
          "title": "Four Exercises for Fire",
          "paragraphs": [
            "1. <strong>The visual anchor</strong> (10 seconds) — Choose a quiet point in front of you and look at it with a soft, steady gaze. When you drift, come back gently.\n2. <strong>Label and return</strong> (30 seconds) — When a thought pulls you, give it a word (\"Planning\", \"Worry\") and come back to your point.\n3. <strong>Triple focus</strong> (1 minute) — Hold three things at once: the soles of your feet, the breath, and the point in front of you. If one slips, bring it back.\n4. <strong>Switching the lens</strong> (1–2 minutes) — Focus narrowly on one point; then open your gaze to take in the whole room; then narrow again. Zoom in, zoom out."
          ],
          "actionLink": {
            "url": "/rabbithole/soft-gaze",
            "label": "In the Rabbit Hole: The Soft Gaze"
          }
        }
      ],
      "exercise": {
        "title": "Steadying the Lens",
        "steps": [
          "Body: Notice for a moment what supports you, if that helps. Eyes may stay open; movement can continue.",
          "Breath: Notice one or two breaths as they are; let the rhythm settle a little if it suits you.",
          "Point: Choose an object, sound or point of contact, and let attention rest there without demanding that it stay.",
          "Return: When you notice it elsewhere, come back. A thought label is optional. Body and breath can remain in the background; you do not have to track them.",
          "Finish, letting go: If the anchor adds strain, choose another or stop. If it suits you, end by letting go of the point for a few seconds, simply here."
        ]
      },
      "insight": "Bringing attention back is not failure; it is the exercise itself. Every \"gentle return\" is practice, and with repetition the return becomes easier.",
      "reflection": "The journey of my attention: where does it tend to \"stick\" or to \"race\"?"
    },
    {
      "num": 4,
      "title": "Space",
      "sub": "Open Awareness",
      "tag": "Opening",
      "color": "var(--color-axis-space)",
      "hex": "#B5A7D0",
      "icon": "🌌",
      "summary": "The first three centres were something you do. Space is something that already exists. Here you get to know awareness, the open field in which experience happens, and you learn to rest in it.",
      "tldr": "The first three centres are something you do; Space is something that already exists. Attention is the point, awareness the field. Short moments, many times, from a familiar anchor; widening is always optional.",
      "theorySections": [
        {
          "title": "How You Drive",
          "paragraphs": [
            "The Body gave you stability, the Breath rhythm, Attention the return. All three are acts, something you direct. The fourth is of a different nature: not one more technique, but the discovery of the field in which the first three were working.",
            "Think of how you drive. Your attention is closed on the road ahead; that is where you keep precision. Together with it, an open, peripheral attention{{peripheral_vision}} sees further, right, left; and from time to time, the mirrors, behind. Ahead, around, behind, all at once. They are not two skills you switch between; they are one contact with the world, in which closed attention gives the point and open attention the space in which the point makes sense.",
            "If you do not drive, you do the same when you walk through a busy place, the underground or a crowded square: you look where you are stepping, but at the same time you take in all the movement around you, panoramically, to find your way through. Point and space, together.",
            "Notice what happens when you \"drift off\" into a thought. The periphery fades, the mirrors are forgotten, and, most insidiously, even the road ahead blurs. You did not trade breadth for precision; you lost both. You already know open awareness; you simply forget it when you close in."
          ]
        },
        {
          "title": "The Point and the Field",
          "paragraphs": [
            "<strong>Attention</strong> is the point. It always takes a local, bounded piece (a room, an area, a thought), gives it a name and a border, and it tires, because it works. <strong>Awareness</strong>{{open_awareness}} is the field in which the point moves: universal space, without border, without name, without a clear edge. It does not choose, it holds on to nothing; it simply knows, and so it does not tire. The difference is not size: a country is huge, but it is still bounded. Awareness is not a bigger piece; it is the boundless in which all the pieces fit.",
            "Our usual state is absorption in the contents: a thought comes and we become the thought. The fourth step is a shift of centre: from the point to the field. Until now you were the lens moving from object to object; now, by opening the periphery with the axis of gravity at the centre, you become the space where the lens works. In experience, you add nothing; you stop covering it over.",
            "It is a shift from the <strong>egocentric</strong> to the <strong>spacecentric</strong>. Egocentrically, everything revolves around me. Spacecentrically, I move within something vast, and each thing exists at its own rhythm, independent of me. Just as, in truth, the sun does not \"rise\"; the earth turns and brings me into the light.",
            "That is why the three steps were needed first: practice steadies the ground, and on steady ground awareness is recognised by itself. First the earth, then the sky."
          ]
        },
        {
          "title": "You Have Already Met It",
          "paragraphs": [
            "Remember the \"gentle return\"{{gentle_return}} of Chapter 3. The mind drifts, and at some moment that \"oh, I was gone\" arrives. You made the return. But nobody made the moment of recognition; if you could decide it, you would not have been gone. It arose by itself.",
            "Researchers of mind-wandering call it <strong>meta-awareness</strong>: the moment the mind notices by itself where it is. Nobody produces it; it appears. The fourth stage does not ask you to acquire anything new; it asks you to notice what has been alerting you from the start."
          ]
        },
        {
          "title": "The Tunnel: A Source That Needs Care",
          "paragraphs": [
            "This closed, intense focus, the tunnel,{{hyperfocus}} is not an enemy. For many of us it is the strongest tool we have: the place where we concentrate, work, create. The question is not whether to abandon it, but whether it takes care of you while you are inside it: whether it rests on a grounded body and rest, or whether it burns you.",
            "When it is left untended, without body and breath, the periphery fades and the centre blurs; there it stops being a source and becomes a trap. (The same happens in intense anxiety: the mind narrows and magnifies the threat — Chapter 8.) The fourth step does not switch the tunnel off; it takes care of it. You open the periphery, ground yourself, rest, and go back in clear, not burnt out. Open awareness does not replace focus; it is the place where focus refills."
          ]
        },
        {
          "title": "The Space That Dwells in Truth",
          "paragraphs": [
            "You do not imagine this field. The four anchors are not constructions of the mind: the earth holds you with its gravity whether you remember it or not, the air comes and goes by itself, light and space exist before you. They are truths, not images, and that is why they have stability and rhythm. An image you make flickers and takes effort; a truth is simply there. You do not hold it; it holds you.",
            "Here lies the most common misunderstanding. One thing is the space the mind makes, a beautiful blue vastness you paint, which is just one more content. Another is the space that dwells in truth: the real space around you now. The first you imagine; the second you inhabit. The sky here is a pointer, not a destination, like the finger pointing at the moon.",
            "This is how recollectedness is completed. You were not gathering thoughts about the body, the breath, attention; you were coming into contact with them, one by one. Contact, not remembering. And now the same contact opens into the space that contains them all."
          ]
        },
        {
          "title": "The Rhythm of Open Attention",
          "paragraphs": [
            "The shift from narrow to open is also described in Les Fehmi's work on Open Focus. Fehmi describes how, when attention spreads out and becomes peripheral, large areas of the brain tend to synchronise at a slower rhythm: the alpha band, which has been associated with relaxed alertness. This comes from his clinical work, not from a controlled study.",
            "And the quickest way there is not effort, but a question without an object:",
            "<strong>Can you feel the space between your two eyes?</strong>",
            "Attention moved, but found nothing to grasp. Space has no edge, no weight. And with nowhere to hook on, the grip loosened by itself and opened. That is all: when you give attention space as its \"object\", it becomes awareness.",
            "Many of the breathing exercises here, in the sound space, come with binaural beats in the alpha band, as support for this relaxed, open attention."
          ],
          "interactive": "openawareness"
        },
        {
          "title": "Short Moments, Many Times",
          "paragraphs": [
            "Awareness does not need duration. You do not need to \"stay\" in the open field for hours, or even for minutes. One moment of recognition is complete, however short; two seconds of open field are two whole seconds, not a failed version of ten minutes.",
            "What seems to matter is not duration but repetition: many short moments, scattered through the day, build familiarity with the open more steadily than one long, effortful session. The small doses and the final weeks of the programme here, in the app, are built on this.",
            "<strong>Before opening, the golden rule:</strong> Choose a familiar anchor. Grounding is an invitation, not a safety guarantee, and widening is optional.",
            "If you feel more distant, unreal, disconnected or overwhelmed, stop widening. Open your eyes if helpful, or use another familiar sense. Notice something near you and remind yourself where you are. Reduce demands, rest or seek support. You do not have to return to the exercise."
          ]
        },
        {
          "title": "The Same Water",
          "paragraphs": [
            "The first three centres were not an \"antechamber\" we leave behind. Narrow focus and open awareness are complementary, the way the zoom and the wide-angle lens are the same camera. The tunnel was never the enemy; it is the zoom lens. You will use both all your life; freedom is not getting stuck in either.",
            "Over time the distinction softens: the return becomes effortless, focus stops being a clench, and mindfulness and awareness stop being two things. The wave does not stop being a wave when it remembers it is water. It simply stops fighting the sea."
          ]
        },
        {
          "title": "The Drop and the Ocean",
          "paragraphs": [
            "The simplest example is water. A drop is no less water than the ocean; it is exactly the same thing, at another scale. In the same way, a moment of presence, here, two seconds long, is not a smaller awareness. It is whole. That is why short moments are enough, and why there is no such thing as \"a little\" presence.",
            "And that is why the way always passes through the body, never through imagination. The \"here\" of the drop is not an idea; it is the weight in your soles. If at some point the opening pulls you outwards, you have not gone deeper; you have lost the drop. Come back to the weight, and the ocean is there again, because it never left."
          ]
        },
        {
          "title": "∞",
          "paragraphs": [
            "Each axis has its shape: a line for the earth, a circle for the breath, a triangle for attention. The fourth has ∞.",
            "\"Infinite\" here does not mean something far away. It means <strong>without end</strong>, without limit. And ∞ has no beginning and no end, yet it passes through a point at the centre. That centre is not up high; it is at the heart: open space centred here, grounded, at the height of the heart."
          ],
          "actionLink": {
            "url": "/rabbithole",
            "label": "In the Rabbit Hole: The Wave Is Not the Sea · You Are the Path · The Seething Void"
          }
        },
        {
          "title": "Four Exercises for Water",
          "paragraphs": [
            "Choose a familiar anchor first. Try any opening only if it suits you, and use the stop cue from the practice above. First the earth, then the sky — with no need to widen today.",
            "1. <strong>The space between the eyes</strong> (10 seconds) — Ask: \"Can I feel the space between my eyes?\" Do not look for an answer. Let the grip loosen.\n2. <strong>Gazing at the sky</strong> (30 seconds) — Raise your gaze to the sky or the horizon — never at the sun — and soften it. Let the field open in every direction.\n3. <strong>Short moment</strong> (2–5 seconds, many times) — For a few seconds, leave everything exactly as it is. Nothing to fix, nothing to correct.\n4. <strong>Thoughts like clouds</strong> (1–2 minutes) — Let thoughts pass like clouds. They come, stay a little, leave. You are the space that holds them."
          ],
          "actionLink": {
            "url": "/practice/microdoses",
            "label": "Space small doses"
          }
        }
      ],
      "exercise": {
        "title": "A Little More Room",
        "steps": [
          "Anchor: Begin with an object, a tolerable sound or a point of support.",
          "A little beside it: If it suits you, notice a little beside that anchor. Keep it small; there is no need to open in every direction.",
          "Or stay: You may stay with one thing instead."
        ]
      },
      "insight": "Attention is the point; awareness the field in which it moves. The fourth step shifts the centre from the point to the field, from the egocentric to the spacecentric, with the body grounded and present. Short moments, many times.",
      "reflection": "Did one point suit me today, or a little space around it?"
    },
    {
      "num": 5,
      "title": "The Neurodivergent Mind",
      "sub": "Defence, Racing, the Mask",
      "tag": "Focusing",
      "color": "var(--teal-med)",
      "hex": "#2E8B9A",
      "icon": "🧠",
      "summary": "The neurodivergent mind is not broken; it works differently. You come to understand its two main states (racing and locking in), the setting that lies beneath them, and the cost of the mask.",
      "tldr": "The neurodivergent mind races or locks in, and underneath there is a setting: defence. It does not come down through arguments, but through signals of safety and through time. The mask was always a function, never an identity.",
      "theorySections": [
        {
          "title": "The Racing Mind, the Locked-In Mind",
          "paragraphs": [
            "A neurodivergent person's mind is rarely static. It usually moves between two extreme states: it \"races\" or it \"locks in\".",
            "<strong>THE RACING MIND</strong> — Scattered Attention / Overload. The world becomes a chain of small hooks. Many stimuli arrive at once, unfiltered. Tool: Body (Grounding) + Breath (Rhythm).",
            "<strong>THE LOCKED-IN MIND</strong> — Stuck Attention / hyperfocus. Like a tunnel of intense focus. It can become a trap if its object is an anxious thought or an obsession. Tool: Body (Grounding) + Space (Release). Attention frees itself.",
            "<strong>Strategy for obsession:</strong> Use Open Awareness (Space). Remember that your thoughts happen within a wider space. You can recognise their real proportions and gain freedom, without being smothered by them."
          ],
          "interactive": "racing_mind"
        },
        {
          "title": "Defence: The Setting Underneath",
          "paragraphs": [
            "Racing and locking in are not two independent kinds of weather. They change character according to a setting that lies beneath them: whether the system is in defence or not.",
            "Defence is not an episode. For many of us it is the resting state, the point the system returns to when nothing is happening. There is a reason for this, and it deserves respect. Years in sensory environments you could not predict. Years of corrections for reactions that seemed natural to you. When you do not know which of your moves will be judged wrong, the system draws the only logical conclusion: the world needs constant monitoring.",
            "So defence stays switched on. And because it stays on, it costs all the time, even when nothing is happening.",
            "What it is like from inside: nothing is going wrong, and yet everything is one notch louder. A small thing lands big. A neutral face reads as a verdict. You are tired without having done anything.",
            "And here is the crucial point. <strong>Defence does not produce your thoughts; it selects them.</strong> Your mind does not run to danger because it is negative; it runs there because the search has been given the parameter \"find the threat\". It is the same mind that plans, predicts and creates. The setting changed, not the mind. That is why the vicious circles of Chapter 3 catch more easily on some days: you have not grown weaker; the system is searching.",
            "This changes what makes sense to do. You do not win the argument with the content, because the content is not the cause; it is the result. It comes down through signals, not arguments{{polyvagal}}: the weight in your soles, a long exhale, the space around you, an environment that does not hit you. And through time. A setting built over years does not change in an afternoon.",
            "Defence is not character. You are not \"too much\" or \"oversensitive\". You are a system that learned a lesson well, and it can learn, little by little, that right now it is not needed."
          ]
        },
        {
          "title": "The Role of the Mechanical Mind",
          "paragraphs": [
            "Locking in (hyperfocus) is often fuelled by the <strong>Mechanical Mind</strong>{{mechanical_mind}}, the part of the mind that constantly analyses the past and plans the future, without a stable base in the present (we met it in Chapter 1). The Mechanical Mind is not an enemy; it is a tool that has \"overheated\" without the steadying effect of presence.",
            "The practice does not try to stop the Mechanical Mind, but to complement it with an <strong>Open Mind</strong>: a mind that observes without analysing, embraces without judging, sees beyond the scenarios and perceives the causes."
          ]
        },
        {
          "title": "The Mask: The Bottle",
          "paragraphs": [
            "Defence also has a social form. It is called the <strong>mask</strong> or <strong>masking</strong>: the daily performance of being someone else, so that the people around you feel comfortable.",
            "It is work, and heavy work. You check every word before it comes out. You calculate whether your reaction is \"too much\" or \"not enough\". You pretend the noise does not bother you. You smile while your nervous system is screaming. In research, chronic masking is linked with exhaustion, anxiety and depression. Not from weakness, but because no function can bear to run all the time.",
            "Zen has an image for this, 1,200 years old. An official asks the master: if you put a gosling in a glass bottle and feed it until it grows, how do you get it out without breaking the glass and without killing the goose? The master does not solve the problem. He claps his hands and calls the man's name. The man turns round by reflex, and hears: \"See, the goose is already out.\"",
            "The bottle is form: the body, the constructed mind, the roles, the identifications. The goose is awareness, the open space of Chapter 4. And the master's answer says something very specific: <strong>you never became the bottle. The mask was a function, never an identity.</strong>",
            "A clear distinction. Nothing here tells you to take the mask off out there. Where and when is your decision, and it depends on your safety, your work, the people around you, things only you know. What the practice suggests is inward: to stop believing you are the bottle, and to find the spaces where you can loosen it safely.",
            "And there is a guide, a bodily one. The mask is not worn on the face alone; it is worn in the jaw, in the shoulders, in the breath held a little high. You can measure this cost. It is the same barometer as in Chapter 8: when the jaw started to tighten, when the breath rose. You do not need to decide anything about your identity to notice it.",
            "We do not break the glass. We loosen the bottle: we create the conditions of safety so that the system can come down from defence. And there, without anything being added, what was always free becomes visible."
          ],
          "actionLink": {
            "url": "/rabbithole/the-goose-is-out",
            "label": "In the Rabbit Hole: The Goose Is Out"
          }
        },
        {
          "title": "Kindness as an Exit from Autopilot",
          "paragraphs": [
            "Self-criticism{{self_criticism}} is not your truth; it is an echo of words, looks and expectations that were not met. Research shows that self-criticism and self-reassurance engage different networks in the brain. Self-criticism engages regions linked with detecting errors and holding behaviour back. Self-reassurance engages regions similar to those active when we show compassion to someone else: when you speak to yourself kindly{{kindness}}, you speak to yourself the way you would speak to a friend.",
            "The gentleness of this method is the stance you need to hold towards yourself. Growth here does not mean productivity, but the flowering of your unique potential.",
            "Remember: your thoughts and experiences happen within a wider space of awareness. Within this open space, you can recognise their real proportions. <strong>Treat yourself the way you would treat a friend who is struggling.</strong>{{kindness}}"
          ]
        }
      ],
      "exercise": {
        "title": "The Mask in the Body",
        "steps": [
          "Where do I feel the mask in my body: in the jaw, the shoulders, the breath held a little high?",
          "When did the jaw start to tighten? When did the breath rise?",
          "You don't need to decide anything about your identity to notice it."
        ]
      },
      "insight": "Defence does not make your thoughts; it selects them. It does not come down through arguments, but through signals of safety and through time. And the mask was always a function, never an identity.",
      "reflection": "My own patterns: when does my mind tend to \"race\"? When does it \"lock in\"? What situations trigger it?"
    },
    {
      "num": 6,
      "title": "Daily Life",
      "sub": "Self-Regulation",
      "tag": "Regulation",
      "color": "var(--teal-dark)",
      "hex": "#1A5F6E",
      "icon": "☀",
      "summary": "Why daily practice is called contact, and where a mind stands once it stops standing on its own constructions. Together with practical tools for noisy places, social moments, transitions, low-energy states and the spaces you live in.",
      "tldr": "Daily practice is called contact: a fine thread to your soles, your breath and the space around you, running beneath whatever you do. Thinking goes on, but it stops being the floor.",
      "theorySections": [
        {
          "title": "Where Do You Stand?",
          "paragraphs": [
            "Every mind needs somewhere to stand, a base from which it perceives the world and itself. And here it is worth saying clearly: in many neurodivergent people, that base has become thinking itself. The scenarios, the analyses, the inner constructions are not just habits. They are the ground you stand on.",
            "There is a reason for this, and it deserves honour. When the body lives in constant alarm and the sensory world feels unreliable, the mind becomes the only room that is wholly yours, the only ground you can control. Making thought your base was not a defect. It was the best solution available, and for years, perhaps the only one.",
            "But a base made of thought has a cost: it does not hold itself up. You have to build it again, moment by moment, for it to go on existing. Here is one reason the mind never stops. If it stops, the floor disappears. The vicious circles of Chapter 3, the \"Otherwise\" and the \"Should\", now appear from another angle: they are not just circles. They are foundation work on ground that does not exist.",
            "Sometimes this base narrows into what is called a <strong>reality tunnel</strong>{{hyperfocus}}: a hyperfocus that has turned against you. The tunnel is not the enemy in itself; it is the same ability that lets you dive deep into what you love. But when its object is a fear, a wound, an obsession, the tunnel becomes the whole world, and the world becomes a tunnel.",
            "And here is the crucial point: <strong>you cannot use attention to get out of a trap made of attention.</strong> The function that got stuck cannot also be the rescue crew. Inside the tunnel, attention is already working overtime; if you ask it to design the exit as well, you feed the overstimulation. The way out goes through the other two centres:",
            "• <strong>Below — gravity.</strong> The earth is the only base{{gravity}} that needs neither construction nor attention to exist. It holds you whether you think of it or not. The whole difference is here: thought is a base that you hold up; the earth is a base that holds you.\n• <strong>Around — awareness.</strong> The tunnel has no door at its far end, but it has no walls all around either. Space was never interrupted (Chapter 4); the tunnel exists within it. A moment without an object, the space between the eyes, the room around the sounds, and the walls turn out to be clouds.",
            "Nothing here asks you to stop thinking; that is impossible, and unnecessary. What changes is where the weight rests. Thinking goes on, but it stops being the floor: it becomes weather above ground you do not have to build yourself. And the mind, relieved of the job of holding you upright, is free to do what it does best: create, predict, play."
          ]
        },
        {
          "title": "Contact, not Remembering",
          "paragraphs": [
            "That is why the daily form of the practice is not \"remembering to practise\". It is <strong>contact</strong>{{grounding}}: a fine, living thread to the points of anchoring (the soles, the breath, the space all around) that runs beneath whatever you do. Not instead of your life; within it.",
            "Contact is not a state you construct, nor concentration. It costs nothing (Chapter 4: awareness does not tire). It is more like the way you know, without checking, that the floor is under your feet.",
            "The thread will break. That is not failure; that is how it is designed. The moment you notice, the small flash of \"oh, I was gone\", is the bridge: you cross it (soles, one exhale, space) and you are in contact again. Remembering is only the moment of the bridge. Contact is the country the bridge leads to, the place you live from.",
            "<strong>Two seconds of real contact, many times a day.</strong> That is the whole practice of this chapter.",
            "Self-regulation is the ability to bring your nervous system back from overstimulation or shutdown to a state of balance. It begins with contact on four levels:",
            "1. <strong>Contact with the Body</strong> — You feel the earth, the weight, the axis.\n2. <strong>Contact with the Breath</strong> — You see whether the rhythm is fast, shallow or calm.\n3. <strong>Contact with Attention</strong> — You see where the mind has got stuck (scattering or locking in).\n4. <strong>Contact with Space</strong> — You feel whether there is openness and safety."
          ]
        },
        {
          "title": "In noisy places (sensory overload)",
          "paragraphs": [
            "• Reduce sound or other input, use a familiar sensory aid (headphones, a fidget toy), or move somewhere quieter if possible.\n• If useful, choose one tolerable object, texture, sound or point of support. Body focus is optional.\n• Leave breathing unforced. Widening awareness is not required; use Chapter 8's overload route for the fuller choices and stop cues."
          ]
        },
        {
          "title": "In social moments (overstimulation and fatigue)",
          "paragraphs": [
            "• Choose a neutral point (for example a plant) as a visual reference.\n• Feel your feet steady. If you feel tension in your jaw, let it go with an exhale.\n• Use peripheral vision to keep your presence."
          ]
        },
        {
          "title": "With anxiety or tension (immediate regulation)",
          "paragraphs": [
            "• Reduce a demand where possible and choose a familiar anchor if useful.\n• Observe one ordinary breath; then, if comfortable, regulate it gently{{slow_exhale}}, as in Chapter 2. Or leave breathing alone. There is no ten-breath target.\n• Move if it suits you, or rest. If practice adds strain or disconnection, stop and use the reorientation choices in Chapter 8."
          ]
        },
        {
          "title": "When the system shuts down (gentle activation)",
          "paragraphs": [
            "Until now the tools pointed in one direction: downwards, towards calm. But regulation is a dimmer, not a brake. \"Shutting down\", the flat, foggy, disconnected state, is dysregulation too, and it needs the opposite movement: gentle activation. When the fire has gone out, you do not blow on it hard. You add kindling:",
            "• Sway gently. Rhythm wakes the system without startling it.\n• Hum on the exhale. Vibration is movement from within.\n• Raise your gaze to the horizon or the sky — never at the sun. The body reads distance as an invitation.\n• Walk slowly, feeling the push of each sole, and let the rhythm rise by itself.\n• Warmth, light, a favourite song. Small, warm, rhythmic: that is the recipe.",
            "The aim is not to force energy, but to let the wind rise again by itself."
          ],
          "interactive": "metronomos",
          "actionLink": {
            "url": "/practice/microdoses",
            "label": "Small doses for every axis"
          }
        },
        {
          "title": "Transitions: The Practice of the Threshold",
          "paragraphs": [
            "For many neurodivergent people, the hardest moments of the day are not the activities; they are the seams between them: stopping one thing, starting another. The nervous system is asked to change gear without a clutch.",
            "Every door, literal or not, can become a <strong>threshold</strong>. Before you cross: feel your soles, one longer exhale, notice the space of the room you are entering. Three seconds. The system gets what it rarely gets, a boundary marked, not smudged. Closing the laptop, the end of a call, the front door shutting behind you: all thresholds, all invitations to contact."
          ]
        },
        {
          "title": "Building the Harbour",
          "paragraphs": [
            "Self-regulation is not only what you do in the moment; it is also the conditions you set up before it. A boat stays seaworthy more easily in a harbour than on the open sea.",
            "Light, sound and textures matter more than you were taught to admit. Adjusting them is regulation, not fussiness. And after every social open sea, plan a <strong>decompression harbour</strong>: half an hour that is familiar, quiet, without demands. It is not avoidance, nor a luxury. It is maintenance of the boat."
          ]
        }
      ],
      "exercise": {
        "title": "The Threshold",
        "steps": [
          "Before you cross a door, literal or not, feel your soles.",
          "Let out one longer exhale.",
          "Notice the space of the room you are entering.",
          "Three seconds. Then you cross."
        ]
      },
      "insight": "Contact is the base. The earth holds you without effort on your part; the sky opens without construction on your part. You can stand on what is real, and let thinking be weather, not floor.",
      "reflection": "What are my own thresholds during the day? Where could I add three seconds?"
    },
    {
      "num": 7,
      "title": "The New Driver",
      "sub": "Avoidance and Procrastination",
      "tag": "Starting",
      "color": "var(--teal-med)",
      "hex": "#2E8B9A",
      "icon": "🧭",
      "summary": "When the distance between a decision and the act becomes an abyss: how to move through the body, without waiting to want it.",
      "tldr": "You don't wait for the 'want'. Feel gravity, let out one quiet exhale, see the space, and take one step. Keep the act, let go of the outcome.",
      "theorySections": [
        {
          "title": "If You're Stuck Right Now",
          "paragraphs": [
            "Start here; the explanation can wait. The Pocket Card in Chapter 8 is for inside the wave. This one is for when you can't begin:\n<strong>GRAVITY — BREATH — SPACE — ONE STEP</strong>",
            "1. Gravity: feel your weight, the axis, the ground{{gravity}}. Let the tension go. Stay in the now, adding nothing to it and taking nothing away — this is point zero.\n2. Breath: one quiet breath, with a slow exhale{{slow_exhale}}.\n3. Space: see the space you are about to move through.\n4. One step: the movement begins gently from the belly and the pelvis, and the limbs follow. One movement at a time; what you want to do stays at the edge of the mind.",
            "If you feel yourself drifting away or going numb, stop and come back to your weight and the ground. That too is part of the practice, not a failure."
          ]
        },
        {
          "title": "If You Can't Feel Your Body",
          "paragraphs": [
            "With difficulty sensing the body, with disconnection, pain or fatigue, 'feel your weight' may find nowhere to land. Nothing is missing in you; use another door:\n• The fabric on your skin, the air on your hands.\n• The farthest sound and the nearest.\n• Your gaze moving from the farthest point of the room to the nearest.",
            "One point of contact is enough. And if even that doesn't come, 'I feel nothing' is itself an observation, and it is enough to stand on."
          ]
        },
        {
          "title": "The Old Driver",
          "paragraphs": [
            "Every act needs something to say 'now'. For many of us that driver has been <strong>pressure and anxiety</strong>. If it is the only one you know, you start only when it shows up — usually at the last minute, with the deadline over your head. Procrastination is not laziness: it is waiting for the only driver you know.",
            "And it doesn't bring only pressure. It brings the past: old rejections, old fears, the pressure to function 'normally'. But it worked, so you don't dismiss it with one decision; you replace it slowly."
          ]
        },
        {
          "title": "The Mountain",
          "paragraphs": [
            "Often the act itself is less hard than it seems: getting up, turning on the tap, making a call. What makes it hard is the weight the mechanical mind{{mechanical_mind}} adds: 'it'll take ages', 'what if it doesn't come out right'. Each such thought tries to control the outcome before the act, until the thing becomes a mountain. Putting it off brings a moment of relief, and that is why it repeats.",
            "You don't fight the refusal; you simply don't feed it, keeping your attention on what you are doing now."
          ]
        },
        {
          "title": "Desire, Intention, Will",
          "paragraphs": [
            "• <strong>Desire</strong>: aimed at the result, it lives in mood, and in that moment it may be absent. You feel it high up, in the chest and the head.\n• <strong>Intention</strong>: the direction you chose. It stays at the edge of the mind and orients you without paralyzing you.\n• <strong>The will of the act</strong>: not strain. The strength belongs to the body, its vital energy, and you direct it gently with intention. You feel it low, in the belly.",
            "Mood and thoughts you may not control. The body, most of the time, you can move; and when even it won't move, a point of contact remains. You keep the act and let go of the outcome — the outcome, not the act."
          ]
        },
        {
          "title": "The New Driver",
          "paragraphs": [
            "The new driver is <strong>mindfulness</strong>. It doesn't push you or frighten you; it is available now, and it doesn't need to burn you out to work. It lives in point zero, so the act no longer carries the verdict of all the previous times: you meet it fresh.",
            "Presence is shared among body, breath, thoughts and space, and none of them takes the wheel. The new driver treats you the way you would stand beside a neurodivergent child who is learning: without pressure, without blame, without hurry{{kindness}}."
          ]
        },
        {
          "title": "Play and Practice",
          "paragraphs": [
            "Avoidance feeds on the stakes: every act feels like an exam. Play removes the stakes; you aren't being tested, you are trying. Practice adds the other half: no attempt is a verdict. Without hurry means without inner agony, not slowly.",
            "The brakes stay. Avoiding a place that floods you with sensory input, or something that wakes trauma{{trauma}}, is protection. When what you are putting off touches something heavy, go little by little, only as far as you can comfortably bear."
          ]
        },
        {
          "title": "When It Isn't Avoidance",
          "paragraphs": [
            "For many neurodivergent people, the difficulty of starting also has a neurological basis:\n• <strong>Avoidance</strong>: you think of it and feel weight, fear, shame.\n• <strong>Executive dysfunction</strong>: you want it, you feel no resistance, and you simply don't move. Gentleness helps, but something outside you is also needed.\n• Often both: you work with both layers together.",
            "External supports — conditions you set up beforehand: a five-minute timer, a list of just three steps, someone beside you doing their own work too (body doubling), a reminder on your phone, a quieter environment.",
            "If procrastination costs you work, relationships or health, or comes together with depression, active trauma or substance use, talk to a therapist or someone who specializes in neurodivergence. It is not a failure of the practice."
          ]
        },
        {
          "title": "Why It Changes Over Time",
          "paragraphs": [
            "When every start comes with pressure and self-criticism{{self_criticism}}, the act becomes linked with threat and the mind learns to avoid it. Stress research also shows that pressure impairs the prefrontal cortex, where planning and starting take place. When you do things through the body, with your attention on the moment rather than the result, the act slowly stops being linked with threat; what has been recorded changes, and the refusal loosens. And research shows that forgiving yourself for one bout of procrastination reduces the next: gentleness is not a luxury.",
            "The śamatha tradition of calm-abiding meditation describes something similar in its nine stages: effort shrinks, not because you push harder, but because resistance lessens. It is a parallel, not a proof, and a path of years. But it begins in the same place: the body, now.",
            "None of this changes how your brain is made. The method does not cure avoidance; it embraces and supports it. Why it works from the bottom up is explained in Chapter 11."
          ]
        }
      ],
      "exercise": {
        "title": "Big Goal: Information, Not Scenarios",
        "steps": [
          "Once, write down what it involves: what is needed, in what order, whom you ask.",
          "Information, not scenarios: not 'how will I feel', but 'what is there'.",
          "Put the map at the edge of the mind.",
          "Take only the next step, with the card: gravity, breath, space, one step. For a driving licence: first, go to the instructor."
        ]
      },
      "insight": "In place of urgency and panic you put the body and its energy, the breath, and your intention. You keep the act, let go of the outcome, and move one step at a time. Avoidance you meet with gentleness; executive dysfunction you also support with tools outside yourself.",
      "reflection": "Bring to mind something you are putting off. Is the act itself hard, or the mountain the mind has built around it? Is it avoidance or executive dysfunction — and how can you tell from the body? What would be the body's first small step, without waiting to want it?"
    },
    {
      "num": 8,
      "title": "When the Wave Rises",
      "sub": "Anxiety, Overload",
      "tag": "Support",
      "color": "var(--terra)",
      "hex": "#C07050",
      "icon": "🌊",
      "summary": "Two routes to choose from when anxiety rises or input becomes too much. They can overlap; you do not have to identify the state perfectly. Start with what is making this moment harder, and reduce the demands you can. The Pocket Card at the end is a short reminder, not a sequence you must complete.",
      "tldr": "First, less to carry. Then one anchor and a choice: observe the breath, then regulate it gently, or leave it alone; widening is optional. Stop what adds strain.",
      "theorySections": [
        {
          "title": "First: Less to Carry",
          "paragraphs": [
            "Before turning inward, ask whether something outside you needs to change. Can the sound come down? Can the screen or conversation pause? Could you move to a quieter place, use a familiar sensory aid, or ask someone to give you space?",
            "If you cannot leave, choose any small reduction available. You do not owe the room stillness, eye contact or an explanation while you are struggling. You can use a prepared message or ask someone to help with the practical next step.",
            "The exercise does not make a harmful situation harmless. If you are in immediate danger, or have severe or unfamiliar physical symptoms, seek urgent help rather than assuming this is anxiety or overload."
          ]
        },
        {
          "title": "The Barometer: Before the Storm",
          "paragraphs": [
            "You may notice a tightening jaw, a change in breathing, irritation at sound, or the same sentence read three times. Your signs may be different. Sometimes there is no warning you can recognise until afterwards.",
            "If you catch an early sign, let it be permission to pause or change something. There is no promise that noticing early will stop the wave, and missing a sign is not a failure. Learn your <strong>barometer</strong>{{interoception}} with curiosity, not surveillance."
          ]
        },
        {
          "title": "Route 1 — When Anxiety Is Rising",
          "paragraphs": [
            "1. <strong>Find one anchor, if useful.</strong> Notice a point of support or something familiar near you. If body sensations intensify the anxiety, use an external object or tolerable sound. You do not need to scan for every tension. 2. <strong>Choose what to do with breathing.</strong> Notice one ordinary breath without changing it. Then, if it feels comfortable, regulate it gently: an easy inhale for four counts and exhale for six{{slow_exhale}}, with no pause. You may also leave the breath entirely alone. Nose or mouth is your choice. Shorten the count or stop at any point; do not force the breath; on the long exhale the belly draws in gently, without strain. There is no number of breaths to finish. If you feel dizzy, short of air or more anxious, leave the breath to itself and change anchors or stop. 3. <strong>Return without an argument.</strong> If a scenario keeps pulling you in, a word such as \"Worry\"{{labeling}} may help you return to your anchor. Naming is optional. You can leave the explanation for later without denying that there may be a real problem to address. 4. <strong>Choose one next support.</strong> Stay with the anchor, move in a familiar way, reduce another demand, or contact someone. If a slightly wider view feels helpful, you may try it briefly. Opening awareness is not the required ending of this route.",
            "You may stop after any step. If the anxiety continues, that does not mean you performed the steps badly."
          ]
        },
        {
          "title": "Route 2 — When Input Is Too Much",
          "paragraphs": [
            "1. <strong>Reduce input before asking yourself to hold more.</strong> Lower sound or light where possible, pause incoming demands, use a familiar sensory aid, or leave for somewhere less demanding. Ask for help making that change if you want it. 2. <strong>Make the practice smaller.</strong> Choose one tolerable point: an object, the chair, a familiar texture or a sound you can bear. If no anchor helps, stop adding instructions. Rest or support from another person may be more useful than another exercise. 3. <strong>Leave breathing unforced.</strong> You do not need a count, a long exhale or attention inside the body. If noticing one ordinary breath is useful, you may do that. Otherwise stay with the external anchor or with the practical task of reducing input. 4. <strong>Let less be enough.</strong> Keep the field narrow if that asks less of you. You do not have to open peripheral vision{{peripheral_vision}}, take in every sound or imagine holding the whole room. If input has eased and a little widening genuinely suits you, it remains an option, not the aim.",
            "Anxiety and overload can arrive together. You can move between these routes or use neither. Reducing input is not avoidance of the practice; it is responding to the conditions you are in."
          ]
        },
        {
          "title": "If You Feel Distant, Unreal or More Overwhelmed",
          "paragraphs": [
            "Stop the exercise, including any widening or counted breathing. If your eyes are closed, you may open them. If vision is uncomfortable or unavailable, use another familiar sense. Look at or touch something near you, if welcome, and remind yourself where you are, silently or aloud.",
            "You do not have to feel your feet or force contact with a numb or painful body. Reduce demands, rest, or ask someone you trust for the support you choose. You do not have to restart. If distress is severe, persists or keeps returning, seek appropriate professional support rather than extending the exercise."
          ]
        },
        {
          "title": "What Not to Demand of Yourself",
          "paragraphs": [
            "• <strong>No perfect explanation in the middle of the wave.</strong> Useful thinking and practical decisions are welcome; self-interrogation can wait.\n• <strong>No forced deep inhale, long exhale or pause, and no count to complete.</strong> Ordinary breathing is an option throughout.\n• <strong>No stillness or suppression of familiar stimming.</strong>{{movement_vs_breathwork}} Move as suits your body and surroundings, or remain still if you prefer.\n• <strong>No wider awareness as proof of progress.</strong> One anchor, fewer demands or no exercise may fit better.\n• <strong>No calm as proof of success.</strong> Choosing support counts even while the wave is still here."
          ]
        },
        {
          "title": "After the Wave",
          "paragraphs": [
            "When demands ease, ask what you need now. Water, food, rest or quiet may be useful. So may company, distance from a difficult situation, or help with what has been left unfinished. There is no fixed recovery timetable.",
            "If \"why did I let this happen again?\" arrives, recognise the familiar \"Should\". You did not fail an exam{{kindness}}. Reflection can wait until you want it and have room for it.",
            "If someone was hurt, repair can come when you are able. You might say, \"I was overloaded. I am sorry I spoke sharply. Can we return to this later?\" Overload can explain a reaction without making its impact disappear. You choose what to disclose.",
            "When you are ready, note one thing that helped or one demand you would like to change next time. The harbour matters as much as the boat."
          ]
        },
        {
          "title": "The Pocket Card",
          "paragraphs": [
            "Inside the wave, paragraphs may be too much. Keep this reminder close. These are choices, not four tasks to finish.",
            "<strong>LESS INPUT — ONE ANCHOR — CHOOSE — STOP</strong>",
            "<strong>LESS INPUT</strong> · Lower sound or light, pause demands, or move somewhere quieter if possible. Ask for help if wanted.",
            "<strong>ONE ANCHOR</strong> · A familiar object, texture, sound or point of support. Body focus is optional. Movement and stimming are allowed.",
            "<strong>CHOOSE</strong> · Stay with one thing. Notice one ordinary breath; then, if comfortable, regulate gently: easy in for 4, out for 6, no pause. Or leave breathing alone; shorten or stop the count. A wider view is optional too. You can skip either.",
            "<strong>STOP</strong> · If more overwhelmed, dizzy, short of air, distant or unreal: stop the exercise and any breath count. Open your eyes if helpful; use a familiar sense and remind yourself where you are. Reduce demands or seek support. No need to restart.",
            "No task to finish. No calm to prove. Immediate danger or severe or unfamiliar symptoms: seek urgent help, not another exercise.",
            "For a moment inside the day, there is the Worksheet in Chapter 9. For an ordinary practice session, there are the Four Stages in Chapter 10. Neither is a requirement to return to immediately after the wave."
          ],
          "actionLink": {
            "url": "/rabbithole/lute-string",
            "label": "In the Rabbit Hole: The Lute String"
          }
        }
      ],
      "exercise": {
        "title": "The Pocket Card",
        "steps": [
          "Less input: Lower sound or light, pause demands, or move somewhere quieter if possible. Ask for help if wanted.",
          "One anchor: A familiar object, texture, sound or point of support. Body focus is optional. Movement and stimming are allowed.",
          "Choose: Stay with one thing. Notice one ordinary breath; then, if comfortable, regulate gently: easy in for 4, out for 6, no pause. Or leave breathing alone; shorten or stop the count. A wider view is optional too. You can skip either.",
          "Stop: If more overwhelmed, dizzy, short of air, distant or unreal: stop the exercise and any breath count. Open your eyes if helpful; use a familiar sense and remind yourself where you are. Reduce demands or seek support. No need to restart."
        ]
      },
      "insight": "The wave is weather, not a verdict. Reduce what you can, choose what helps, and stop what adds strain. The harbour belongs to the practice too.",
      "reflection": "What signs did I notice, if any? Which change in the surroundings or kind of support would I like available next time?"
    },
    {
      "num": 9,
      "title": "Presence Worksheet",
      "sub": "The Practice of Presence",
      "tag": "Application",
      "color": "var(--teal-dark)",
      "hex": "#1A5F6E",
      "icon": "📋",
      "summary": "A one-page sheet you can fill in. It is the short version of the practice, for inside the day. The longer, step-by-step version is Chapter 10; the version for inside the wave is the Pocket Card (Ch. 8).",
      "tldr": "The short version of the practice, for inside the day: four centres, four questions. You do not need to do them all; one, done well, is enough.",
      "theorySections": [
        {
          "title": "How to Use It",
          "paragraphs": [
            "<strong>Goal:</strong> to come back to \"now\" within a few seconds. Do them in order or choose the one you need."
          ]
        },
        {
          "title": "1. Body / Base",
          "paragraphs": [
            "• <strong>Observation:</strong> I stand or sit. I feel my weight. I notice tensions (e.g. the jaw).\n• <strong>Tool:</strong> I feel the axis: from the soles, up through the spine, to the crown of the head. I soften my jaw and shoulders{{grounding}}.",
            "<strong>What did I feel in my body just now?</strong>"
          ]
        },
        {
          "title": "2. Breath / Rhythm",
          "paragraphs": [
            "• <strong>Observation:</strong> How is my breath? Fast, shallow, tight?\n• <strong>Choice:</strong> I notice an ordinary breath without changing it; then, if comfortable, I regulate it gently, as in Chapter 2. Or I leave it alone. No strained pause, forced belly movement or count to finish.",
            "<strong>Was breath a useful anchor, or did I choose another?</strong>"
          ]
        },
        {
          "title": "3. Attention / Steadying",
          "paragraphs": [
            "• <strong>Observation:</strong> Where is my attention? Is it racing? Is it stuck somewhere?\n• <strong>Tool:</strong> I return to a steady point. I label the thought{{labeling}} and return.",
            "<strong>Where was my attention?</strong>"
          ]
        },
        {
          "title": "4. Space / Widening",
          "paragraphs": [
            "• <strong>Observation:</strong> Do I feel trapped? Is my attention like a tunnel?\n• <strong>Choice:</strong> I stay with one anchor, reduce input, or notice a little more of the room if comfortable. I stop if widening adds overwhelm or disconnection.",
            "<strong>Did one anchor or a wider view suit me today?</strong>"
          ]
        }
      ],
      "exercise": {
        "title": "The Four Steps of Presence",
        "steps": [
          "Body: Feel your weight. Soften your jaw and shoulders.",
          "Breath: Notice one ordinary breath; then, if comfortable, regulate it gently.",
          "Attention: Come back to one steady point. If a thought pulls you, give it a label.",
          "Space: Stay with one anchor, or notice a little more of the room if comfortable."
        ]
      },
      "insight": "Four centres, four questions. You do not need to do them all. One, done well, is enough.",
      "reflection": "Which of the four centres helped me today?"
    },
    {
      "num": 10,
      "title": "The Four Stages",
      "sub": "Step-by-Step Guide",
      "tag": "Steps",
      "color": "var(--gold)",
      "hex": "#C8922A",
      "icon": "👣",
      "summary": "A sequence for an ordinary practice moment: Body, Breath, Attention, Space. Try the order, but do not turn it into a demand. You can repeat a stage, skip one, or finish with the first point of contact. For anxiety or overload, begin with Chapter 8 instead; you do not need to work through this chapter inside the wave.",
      "tldr": "Earth, breath, point, space: an order to explore, not a ladder to climb. Each stage has its \"enough\", and stopping is always a choice.",
      "theorySections": [
        {
          "title": "The Stance Behind the Steps",
          "paragraphs": [
            "Gentleness is not an extra; it is the method itself{{kindness}}. When you notice distraction and return without criticism{{gentle_return}}, you are already practising. Relaxation may come, or it may not. You do not have to become calm before you can notice what is here.",
            "Choose a position that suits you: seated, lying down, standing with support, or moving gently. Eyes may remain open. Adjust sound, light or other demands where possible. There is no minimum time and no need to hold all four anchors at once."
          ],
          "interactive": "journey",
          "actionLink": {
            "url": "/program",
            "label": "The structured step-by-step programme"
          }
        },
        {
          "title": "Stage 1 — Feel the Earth: Body and Support",
          "paragraphs": [
            "Begin with one place where you meet support. It might be your back against a chair, your body on a bed, or your feet on the floor. Notice contact without trying to make it stronger.",
            "If the image of an axis helps, notice the line of your posture. It is a pointer, not a shape you must make. You do not need to stand upright or feel your soles. If softening the jaw or shoulders is comfortable, allow it; if tension remains, let that be what you notice.",
            "If looking inward makes things harder, choose a familiar object, a tolerable sound, or fabric against the skin instead. That is another door into the present, not a lesser version of the exercise.",
            "<strong>Enough for this stage:</strong> one point of contact, or a decision that another anchor suits you better. You may finish here."
          ]
        },
        {
          "title": "Stage 2 — Meet the Breath: Observe, Then Gently Regulate",
          "paragraphs": [
            "Observe first; then, if it is comfortable, regulate gently. You can stop after either, or skip breath practice.",
            "<strong>Option A — Observe without changing.</strong> Let the breath continue on its own. Notice air at the nostrils, movement at the ribs, or the belly moving with the breath. Air enters the lungs; the belly moves as you breathe. There is no need to draw the belly in, deepen the inhale, pause the breath or lengthen the exhale. One ordinary breath is enough.",
            "<strong>Option B — Gentle regulation.</strong> After observing, if it feels comfortable, choose one of the three from Chapter 2: 5-5 for an ordinary moment, 4-6 when tension rises, or 4-2-7 in a quiet moment, with its pause soft and optional, never strained. There is no need to fill or empty the lungs completely; on the long exhale the belly draws in gently, without strain. Breathe through the nose or mouth as comfortable. The count is a suggestion, not a target: shorten it or return to your ordinary rhythm whenever you need to. There is no set number of rounds.",
            "Regulation gently changes the breath; observation does not. You can stop after either. If counting adds pressure, or breathing feels strained, dizzying or short of air, stop the count and leave the breath to itself. You can return to an external anchor or end the practice.",
            "<strong>Enough for this stage:</strong> noticing what breath practice is like today, including choosing not to use it. Calm is not the pass mark."
          ]
        },
        {
          "title": "Stage 3 — Choose a Point: Attention and the Gentle Return",
          "paragraphs": [
            "Choose something undemanding: an object, a sound, or a point of contact. You do not need a fixed gaze. Movement and stimming can remain part of the moment.",
            "Rest attention there for a little while. When you notice it elsewhere, return. If a word helps, use one: \"Planning\", \"Worry\", \"Remembering\". If naming becomes another task, leave it out.",
            "You do not need to monitor body, breath and thoughts at the same time. Thoughts may continue while you come back to the point you chose.",
            "<strong>Enough for this stage:</strong> noticing one movement of attention. The return is practice, not a correction of a failed attempt."
          ]
        },
        {
          "title": "Stage 4 — A Little More Room: Space, If Useful",
          "paragraphs": [
            "Keep your chosen point of contact. If it feels comfortable, notice a little beside it: the area around an object, or one nearby sound while contact with the chair remains in the background. You do not need to widen in every direction or use vision.",
            "Let thoughts be present without having to follow each one. Here you no longer do; you let go. There is no special feeling to produce. If widening brings in too much, stay with one anchor. You have not stopped short of the \"real\" practice.",
            "<strong>Enough for this stage:</strong> finding whether a little more room suits you today. Staying narrow, changing the surroundings or stopping are equally available choices."
          ]
        },
        {
          "title": "Stop, Reorient, Finish",
          "paragraphs": [
            "If you feel more overwhelmed, distant, unreal or disconnected, stop widening and end the exercise if needed. Let go of any breath count. Open your eyes if that helps, or use another familiar sense. Notice something near you and remind yourself where you are. Body contact is an option, not an obligation. Reduce input or seek support rather than pushing through.",
            "Finish by choosing what comes next: rest, movement, a practical task or help from someone else. You do not need to carry a special state into the day."
          ]
        }
      ],
      "exercise": {
        "title": "The Complete Exercise",
        "steps": [
          "Stage 1 — Earth: One place where you meet support. One point of contact is enough; you may finish here.",
          "Stage 2 — Breath: First notice one ordinary breath without changing it; then, if comfortable, regulate it gently (5-5, 4-6, or 4-2-7 with a soft pause). You can stop at either.",
          "Stage 3 — A point: Choose something undemanding. When attention goes elsewhere, come back; a word only if it helps.",
          "Stage 4 — A little more room: Keep your anchor and notice a little beside it, if useful. Staying narrow is just as valid.",
          "Stop, reorient: If you feel more overwhelmed, distant or unreal, stop. Notice something near you and remind yourself where you are."
        ]
      },
      "insight": "Earth, breath, point, space: an order to explore, not a ladder to climb. First the earth, then the sky — and no obligation to open the sky today.",
      "reflection": "Which anchor asked least of me today? Was there anything I wanted to change or leave out?"
    },
    {
      "num": 11,
      "title": "The Background",
      "sub": "Science and Wisdom",
      "tag": "Roots",
      "color": "var(--lav)",
      "hex": "#B5A7D0",
      "icon": "🔬",
      "summary": "The \"how\" (neuroscience) and the \"why\" (contemplative tradition) behind the \"what\" of the exercises. Optional for the practice, useful for trust.",
      "tldr": "The \"how\" from neuroscience and the \"why\" from contemplative tradition. The method does not ask you to believe anything; it asks you to try and to observe.",
      "theorySections": [
        {
          "title": "The Philosophy of the Research",
          "paragraphs": [
            "This guide is not just a book of exercises. For the neurodivergent mind, which is not satisfied with \"do it because I say so\", it tries to show the how, the what and the why. It does not ask for trust; it builds it through understanding.",
            "<strong>The philosophy of the research.</strong> Classic mindfulness techniques can bring anxiety or \"freezing\" to neurodivergent people, because they often ask for immediate stillness and passive observation. This method starts from the other end: from the body upwards{{movement_vs_breathwork}} (somatic, bottom-up). First the nervous system is regulated, then observation comes. Research on contemplative traditions describes the same order: stable, focused attention is cultivated first, and open observation comes after.\nSource: Lutz et al. (2008). Trends in Cognitive Sciences. DOI: 10.1016/j.tics.2008.01.005"
          ]
        },
        {
          "title": "The Four Centres in Research",
          "paragraphs": [
            "<strong>Body — Grounding & Gravity.</strong> The brain continually computes gravity and the body's relationship to the ground, with the cerebellum playing a central role in this computation{{mackrous_2019}}. In practice, turning attention to gravity and the points of support gives the nervous system a steady, familiar reference: a sense of \"here\" that needs no thinking.\nSource: Mackrous et al. (2019). Current Biology. DOI: 10.1016/j.cub.2019.07.006",
            "<strong>Breath — The Vagus Nerve.</strong> The slow, prolonged exhale is linked with the activity of the vagus nerve{{vagus_nerve}}, which helps the body calm down. In a randomised study, five minutes a day of breathing with a long exhale improved mood and slowed breathing more than meditation did. Porges's Polyvagal Theory offers a framework for this, the \"ventral\" side of the vagus nerve associated with states of calm and safety, but it is still debated. You do not need to \"convince\" yourself that you are safe; in experience, the exhale sends the signal by itself.\nSources: Balban et al. (2023). Cell Reports Medicine. DOI: 10.1016/j.xcrm.2022.100895 · Porges, S. W. (1995). Psychophysiology. DOI: 10.1111/j.1469-8986.1995.tb01213.x",
            "<strong>Attention — A Quiet DMN.</strong> The Default Mode Network (DMN) is associated with mind-wandering, rumination and self-criticism. For ADHD, a well-known hypothesis is that the DMN does not quieten easily when attention is needed, and interrupts it. Farb and colleagues showed that shifting from \"narrative\" to direct, experiential attention (what am I feeling now) is linked with reduced DMN activity{{farb_2007}}. Labelling and returning to sensation are exactly this shift.\nSources: Sonuga-Barke & Castellanos (2007). Neuroscience & Biobehavioral Reviews. DOI: 10.1016/j.neubiorev.2007.02.005 · Farb et al. (2007). Social Cognitive and Affective Neuroscience. DOI: 10.1093/scan/nsm030",
            "<strong>Space — Open Awareness.</strong> In monks with tens of thousands of hours of practice, unusually strong synchronisation of <strong>gamma</strong> brainwaves has been observed during objectless compassion meditation{{davidson_2004}}. The study did not test open awareness or short practice; it shows that long-term practice changes how the brain works. Les Fehmi, from his clinical work with Open Focus, describes the widening of attention as accompanied by a stronger <strong>alpha</strong> rhythm. Brainwaves do not correspond to any particular experience. In experience, the widening feels like \"unsticking\" from narrow hyperfocus: less exhaustion, more spaciousness.\nSources: Lutz et al. (2004). PNAS. DOI: 10.1073/pnas.0407401101 · Fehmi, L. & Robbins, J. (2007). The Open-Focus Brain. Trumpeter Books.",
            "That these change with repetition rests on <strong>neuroplasticity</strong>{{neuroplasticity}}, the brain's ability to reorganise itself through practice."
          ]
        },
        {
          "title": "Further Studies",
          "paragraphs": [
            "• Effectiveness in adult ADHD — Kim & Jung (2025). Medicine. DOI: 10.1097/MD.0000000000044308\n• Neurobiology & neuroplasticity of mindfulness — Calderone et al. (2024). Biomedicines. DOI: 10.3390/biomedicines12112613\n• DMN connectivity & meditation — Brewer et al. (2011). PNAS. DOI: 10.1073/pnas.1112029108\n• An 8-week programme specifically for ADHD — Zylowska et al. (2008). Journal of Attention Disorders. DOI: 10.1177/1087054707308502\n• Mindfulness in autism: a systematic review, with encouraging results from studies still of low to moderate quality — Simione et al. (2024). Brain Sciences. DOI: 10.3390/brainsci14101001\n• Hyperfocus as \"all or nothing\" regulation — Ashinoff & Abu-Akel (2019). Psychological Research. DOI: 10.1007/s00426-019-01245-8\n• Peripheral vision & soft gaze — Vater et al. (2022). Psychonomic Bulletin & Review. DOI: 10.3758/s13423-022-02117-w\n• Ecological perception & the ground — Gibson, J. J. (1979/2014). The Ecological Approach to Visual Perception. Psychology Press. DOI: 10.4324/9781315740218\n• Binaural beats: a small study; findings are still mixed — Lane et al. (1998). Physiology & Behavior. DOI: 10.1016/S0031-9384(97)00436-8"
          ]
        },
        {
          "title": "For Chapters 2–5",
          "paragraphs": [
            "• Breathing changes with emotion, and emotion with breathing — Homma & Masaoka (2008). Experimental Physiology. DOI: 10.1113/expphysiol.2008.042424\n• Difficulty recognising and naming what you feel (alexithymia) is common in autism — Kinnaird, Stewart & Tchanturia (2019). European Psychiatry. DOI: 10.1016/j.eurpsy.2018.09.004\n• Naming a feeling reduces the amygdala's response (labelling) — Lieberman et al. (2007). Psychological Science. DOI: 10.1111/j.1467-9280.2007.01916.x\n• Rumination sustains and deepens low mood — Nolen-Hoeksema, Wisco & Lyubomirsky (2008). Perspectives on Psychological Science. DOI: 10.1111/j.1745-6924.2008.00088.x\n• Meta-awareness: the mind only notices from time to time that it has wandered — Schooler et al. (2011). Trends in Cognitive Sciences. DOI: 10.1016/j.tics.2011.05.006\n• With anxiety, attention goes more easily to threat — Bar-Haim et al. (2007). Psychological Bulletin. DOI: 10.1037/0033-2909.133.1.1\n• Camouflaging is linked with anxiety and depression — Hull et al. (2021). Molecular Autism. DOI: 10.1186/s13229-021-00421-1\n• Self-criticism and self-reassurance: different networks in the brain — Longe et al. (2010). NeuroImage. DOI: 10.1016/j.neuroimage.2009.09.019"
          ]
        },
        {
          "title": "For Chapter 7: Avoidance and Procrastination",
          "paragraphs": [
            "• Procrastination as short-term mood regulation — Sirois & Pychyl (2013). Social and Personality Psychology Compass. DOI: 10.1111/spc3.12011\n• Self-forgiveness for procrastinating reduces future procrastination — Wohl, Pychyl & Bennett (2010). Personality and Individual Differences. DOI: 10.1016/j.paid.2010.01.029\n• Stress impairs prefrontal cortex function — Arnsten (2009). Nature Reviews Neuroscience. DOI: 10.1038/nrn2648\n• New learning that changes the link between act and threat (inhibitory learning) — Craske et al. (2014). Behaviour Research and Therapy. DOI: 10.1016/j.brat.2014.04.006\n• The pressure to appear \"normal\" (camouflaging) — Hull et al. (2017). Journal of Autism and Developmental Disorders. DOI: 10.1007/s10803-017-3166-5\n• Autistic burnout — Raymaker et al. (2020). Autism in Adulthood. DOI: 10.1089/aut.2019.0079"
          ]
        },
        {
          "title": "The Spiritual Background",
          "paragraphs": [
            "<strong>Mahāsatipaṭṭhāna Sutta.</strong> The Four Foundations of Mindfulness (body — with the breath within it —, feelings, mind, mental phenomena) hold practices this method draws on; Body, Breath, Attention and Space are my own arrangement, not a one-to-one match.",
            "<strong>Dzogchen.</strong> Traditions such as Dzogchen speak of recognising the \"open space\" of consciousness, in which thoughts and emotions appear and disappear without confining us.",
            "<strong>Sufism.</strong> Sufism reminds us of the importance of grounding and of the heart as centre: the connection of spirit and body."
          ]
        },
        {
          "title": "The Transmission Lineage",
          "paragraphs": [
            "The practices this method rests on were not learned from books. They were given in person, by teachers, in this order. The list contains two different things: transmissions of practice, and religious commitments (refuge). They are marked separately, because they are not the same.",
            "• <strong>Tai Chi / Qi Gong</strong> (training) — The Great Form, from Petros Kouropoulos.\n• <strong>Sufism, Inayatiyya</strong> (initiation) — Initiation and naming from Dimitris Magriotis, the tradition's appointed teacher in Greece; participation over years.\n• <strong>Dzogchen</strong> (transmission) — First transmission from Chögyal Namkhai Norbu.\n• <strong>Karma Kagyu</strong> (refuge) — At the Karma Kunkhyabling Centre, Athens, with a bond to the 17th Karmapa, Ogyen Trinley Dorje.\n• <strong>Nyingma / Palyul</strong> (refuge) — From Khenpo Efstathios I. Liakopoulos (Kunzang Trinley Dorje Tsal, †2023), founder of the Buddhist Studies Centre \"King Menander\".\n• <strong>Dzogchen, continued</strong> (transmissions) — From Keith Dowman; and over the last two years, two transmissions from Yeshi Namkhai, who continues his father's lineage.",
            "None of these lineages has endorsed this book, and none bears responsibility for its form. The method is my own distillation of what was given to me.",
            "<strong>Conclusion:</strong> science and spirituality converge. Balance begins in the body, is regulated by the breath, is steadied by attention and expands into a sense of vastness."
          ]
        },
        {
          "title": "Resources & Further Reading",
          "paragraphs": [
            "• Open Focus — https://openfocus.com/home/\n• Short Moments of Open Intelligence — https://www.holybooks.com/wp-content/uploads/Short-Moments-of-Open-Intelligence.pdf\n• Lama Lena — Dzogchen — https://lamalenateachings.com/\n• Merigar — International Dzogchen Community (Chögyal Namkhai Norbu) — https://www.merigar.it/en/dzogchen-community/\n• Sufism — https://sufi.gr/"
          ]
        }
      ],
      "exercise": {
        "title": "My Journey",
        "steps": [
          "Which of the four centres comes most naturally to me?",
          "Where do I struggle most?",
          "What has changed since I began?"
        ]
      },
      "insight": "The method asks you to try and observe, not to believe. Research on related practices offers background, not proof of this particular synthesis. The contemplative sources explain where its practices and images came from.",
      "reflection": "What do I carry with me from this practice?"
    }
  ],
  "el": [
    {
      "num": 1,
      "title": "Σώμα",
      "sub": "Η Σταθερότητα του «Εδώ»",
      "tag": "Εδώ",
      "color": "var(--color-axis-body)",
      "hex": "#7A9E7E",
      "icon": "⚓",
      "summary": "Το σώμα είναι η αναμφίβολη βάση της παρούσας στιγμής. Μαθαίνεις να αντιλαμβάνεσαι τη βαρύτητα, τη στάση σου και την επαφή με τον χώρο, ως αφετηρία κάθε πρακτικής.",
      "tldr": "Το σώμα είναι το μοναδικό σημείο που είναι πάντα στο «Εδώ». Η βαρύτητα είναι η άμεση απόδειξη της παρουσίας σου. Νιώσε το βάρος σου, και ο νους βρίσκει πού να σταθεί.",
      "theorySections": [
        {
          "title": "Η Αρχή: Χαλάρωση και Γείωση",
          "paragraphs": [
            "Συνήθως ξεκινάμε τον Τετραπλό Άξονα από ένα σημείο στήριξης: μια καρέκλα, ένα κρεβάτι, το πάτωμα. Το σώμα μπορεί να σου ανοίξει δρόμο προς το «Εδώ», αλλά δεν χρειάζεται να νιώθει πρώτα σταθερό ή χαλαρό. Αν η εστίαση στο σώμα δεν βοηθά, ξεκίνα από ένα οικείο αντικείμενο, έναν ήχο ή μια υφή. Πρώτα η γη, μετά ο ουρανός — ένα διαθέσιμο σημείο, πριν από κάθε πρόσκληση για άνοιγμα.",
            "Το σώμα σου δεν είναι απλώς ένα όχημα. Είναι ένα ζωντανό αρχείο των εμπειριών σου. Η στάση που έχεις διαμορφώσει κουβαλά συχνά την απόρριψη, την απογοήτευση και την ένταση που βίωσες επειδή ένιωθες διαφορετικός/ή. Αυτές οι εμπειρίες «κλειδώνονται» ως χρόνιο σφίξιμο στους ώμους, την πλάτη, τη λεκάνη και το σαγόνι."
          ]
        },
        {
          "title": "Η Βαρύτητα: Το Αναμφίβολο «Εδώ»",
          "paragraphs": [
            "Η βαρύτητα{{gravity}} δεν είναι απλώς μια δύναμη. Είναι η απόδειξη του «Εδώ». Σου δείχνει, χωρίς καμία αμφιβολία, ακριβώς το σημείο στο οποίο μπορείς να υπάρξεις στον χώρο, αυτή τη συγκεκριμένη στιγμή. Η γείωση{{grounding}} είναι η πρώτη πράξη χαλάρωσης."
          ],
          "interactive": "gravity_thoughts"
        },
        {
          "title": "Ο Στόχος σου",
          "paragraphs": [
            "• <strong>Όχι:</strong> να πετύχεις μια συγκεκριμένη, τέλεια στάση.\n• <strong>Όχι:</strong> να σταματήσεις τις σκέψεις.\n• <strong>Ναι:</strong> να εξερευνήσεις ένα σημείο επαφής, χωρίς να απαιτείς μια συγκεκριμένη στάση ή αίσθηση."
          ]
        },
        {
          "title": "Το Σώμα, ο Χώρος και η Αίσθηση Ασφάλειας",
          "paragraphs": [
            "Η βαθιά χαλαρότητα μέσα στο σώμα δεν είναι ποτέ μια απομονωμένη πράξη. Προϋποθέτει πάντα την επίγνωση του χώρου. Το σώμα σου, μέσω των αισθητηρίων οργάνων, σε πληροφορεί συνεχώς για τη θέση σου μέσα στον χώρο{{proprioception}}.",
            "Όταν ο χώρος γίνεται αντιληπτός ως ανοιχτός και δεκτικός, το σώμα λαμβάνει την άδεια να αφήσει το σφίξιμο και να χαλαρώσει. Η αληθινή γείωση επιτυγχάνεται μόνο μέσα σε έναν χώρο που νιώθεις ότι σε χωρά. Το σώμα και ο χώρος συνεργάζονται{{gibson_1979}}."
          ]
        },
        {
          "title": "Απόδραση από τις Έννοιες",
          "paragraphs": [
            "Μέσα στο σώμα δεν υπάρχουν έννοιες, μόνο αισθήσεις{{interoception}}: βάρος, ζεστασιά, πίεση, παλμός. Όταν στρέφεσαι στο σώμα, βγαίνεις από τη σκέψη χωρίς να πολεμήσεις τη σκέψη.",
            "Όταν ο νους δεν έχει μια σταθερή, αναμφίβολη βάση στο παρόν, συχνά πέφτει στην παγίδα της εσωτερικής ανάλυσης και των σεναρίων. Η εστίαση στη βαρύτητα σού δίνει τη δυνατότητα να βγεις από αυτά τα νοητικά σενάρια.",
            "Η ανάλυση και η παρατήρηση γίνονται με την ησυχία τους, αφού πρώτα υπάρξει η σταθερότητα.",
            "Εδώ αξίζει να ονομάσουμε δύο λειτουργίες που θα συναντάς σε όλο τον οδηγό. Ο <strong>Μηχανικός Νους</strong>{{mechanical_mind}} είναι το μέρος του νου που αναλύει το παρελθόν και σχεδιάζει το μέλλον· χρήσιμο εργαλείο, αλλά χωρίς αίσθηση του τώρα. Ο <strong>Ανοιχτός Νους</strong> είναι η συμπληρωματική του λειτουργία: παρατηρεί χωρίς να αναλύει, αγκαλιάζει χωρίς να κρίνει, βλέπει πέρα από τα σενάρια. Το περιεχόμενο του Μηχανικού Νου αναγνωρίζεται και αφήνεται, αν δεν είναι χρήσιμο ή αν είναι βλαβερό, χωρίς την ανάγκη για ανάλυση. Θα τους ξανασυναντήσεις αναλυτικά στο Κεφάλαιο 5.",
            "<strong>Αναμφίβολο «Εδώ» και αδιάκοπη ροή.</strong> Ενώ η βαρύτητα σού δίνει ένα ακλόνητο «Εδώ», σε μεγαλύτερη κλίμακα υπάρχει μόνο κίνηση και ροή (όπως η Γη γύρω από τον Ήλιο). Η ενσυνειδητότητα σε διδάσκει να αγκαλιάζεις και τους δύο πόλους: τη σταθερότητα της βαρύτητας και την αδιάκοπη ροή της ζωής.",
            "<strong>Σημαντική σημείωση για τον χρόνο.</strong> Η αλλαγή της στάσης και της έντασης παίρνει αρκετό χρόνο. Η συνήθεια έχει χτιστεί επί χρόνια και το σώμα έχει καλουπωθεί. Μη βιαστείς και μην πιέζεις τον εαυτό σου. Η επιμονή στην ηπιότητα είναι η μεγαλύτερη πράξη αυτορρύθμισης."
          ]
        },
        {
          "title": "Τέσσερις Ασκήσεις για τη Γη",
          "paragraphs": [
            "Από τη μία στιγμή ως τα λίγα λεπτά. Ξεκίνα από όποια σε βολεύει.",
            "1. <strong>Η πτώση του βάρους</strong> (1 δευτερόλεπτο) — Όπου κι αν βρίσκεσαι, σταμάτα για μία στιγμή και άσε το βάρος σου να «πέσει» προς τη γη. Αυτό είναι όλο.\n2. <strong>Τα πέλματα</strong> (20 δευτερόλεπτα) — Φέρε την προσοχή στα πέλματα. Νιώσε την επαφή με το έδαφος, το βάρος να μοιράζεται, τη γη να σε κρατά.\n3. <strong>Ο άξονας</strong> (1 λεπτό) — Νιώσε τη νοητή κατακόρυφη γραμμή από την κορυφή του κεφαλιού ως τα πέλματα. Με κάθε εκπνοή, χαλάρωσε σαγόνι και ώμους γύρω της.\n4. <strong>Αργό περπάτημα</strong> (2–3 λεπτά) — Περπάτα πιο αργά απ' το συνηθισμένο, νιώθοντας κάθε πέλμα να ακουμπά και να σπρώχνει. Η γη σε κρατά σε κάθε βήμα."
          ],
          "actionLink": {
            "url": "/practice/grounding",
            "label": "Άσκηση γείωσης με καθοδήγηση"
          }
        }
      ],
      "exercise": {
        "title": "Το Βιβλίο / Κουτί",
        "steps": [
          "Θέση: Στάσου όρθιος/η με άνεση.",
          "Εργαλείο (προαιρετικό): Πάρε ένα βιβλίο ή κουτί και τοποθέτησέ το στο κεφάλι σου.",
          "Εστίαση: Παρατήρησε πώς χρειάζεται να σταθείς για να μην πέσει. Νιώσε πώς το βάρος κατεβαίνει ομαλά μέσα από τον λαιμό, τη σπονδυλική στήλη και τη λεκάνη.",
          "Αίσθηση: Νιώσε το βάρος, την αφή των πελμάτων στο έδαφος και την αίσθηση του άξονα που σε κρατά όρθιο/η."
        ]
      },
      "insight": "Η βαρύτητα είναι πάντα εδώ. Το σώμα είναι πάντα εδώ. Αυτό είναι αρκετό για να ξεκινήσουμε.",
      "reflection": "Μετά την άσκηση, τι παρατήρησα στο σώμα μου;"
    },
    {
      "num": 2,
      "title": "Αναπνοή",
      "sub": "Ο Ρυθμός της Ζωής",
      "tag": "Ενέργεια",
      "color": "var(--color-axis-breath)",
      "hex": "#7FA9E4",
      "icon": "🫁",
      "summary": "Η αναπνοή σε συνδέει με τον ρυθμό της ζωής και διδάσκει την αποδοχή της παροδικότητας. Κάθε εισπνοή και εκπνοή είναι μια μικρή πρόβα αρχής και τέλους.",
      "tldr": "Η αναπνοή είναι ο ρυθμός που σε συνοδεύει πάντα. Πρώτα την παρατηρείς· μετά τη ρυθμίζεις απαλά, και ο ρυθμός καλλιεργείται με τον καιρό.",
      "theorySections": [
        {
          "title": "Ο Ρυθμός της Ύπαρξης",
          "paragraphs": [
            "Αν το σώμα σε ενώνει με τη γη, η αναπνοή σε συνδέει με τον αέρα και την αδιάκοπη ροή του κόσμου. Είναι ο ρυθμός που σε συνοδεύει από τη γέννηση μέχρι το τέλος.",
            "Η παρατήρηση της αναπνοής σού διδάσκει τον φυσικό ρυθμό της ύπαρξης και την αποδοχή της παροδικότητας. Κάθε εισπνοή συγκρατείται για μια στιγμή και στη συνέχεια αφήνεται με την εκπνοή.",
            "• <strong>ΕΙΣΠΝΟΗ — Η Αρχή:</strong> η γέννηση, η λήψη.\n• <strong>ΠΑΥΣΗ — Η Στιγμή:</strong> η ύπαρξη στο τώρα.\n• <strong>ΕΚΠΝΟΗ — Το Τέλος:</strong> η απελευθέρωση, η αποδοχή.",
            "Αυτές είναι εικόνες της λήψης και της απελευθέρωσης, όχι οδηγίες να σταματήσεις την ανάσα. Στην παρατήρηση, άφησε την αναπνοή να ακολουθεί τον δικό της δρόμο.",
            "Αυτό είναι κρίσιμο για τον νευροδιαφορετικό νου: όταν νιώθεις ένα έντονο συναίσθημα, μπορεί να μοιάζει μόνιμο. Παρατηρώντας τον ρυθμό της αναπνοής, μαθαίνεις ότι κάθε κατάσταση είναι παροδική."
          ],
          "image": "/breathchapter.svg"
        },
        {
          "title": "Η Πράξη της Παρατήρησης — Εσωτερική Αφή",
          "paragraphs": [
            "Το πρώτο βήμα είναι η αποδοχή. Δεν χρειάζεται να ελέγξεις την αναπνοή σου. Για αρχή, αρκεί να την παρατηρήσεις όπως είναι: βαθιά ή ρηχή, αργή ή γρήγορη, ελεύθερη ή σφιγμένη. Παρατήρησε:",
            "• Την αίσθηση του αέρα που αγγίζει τα ρουθούνια{{interoception}}.\n• Τη διαστολή και συστολή του θώρακα.\n• Την κίνηση της κοιλιάς.\n• Τη μικρή αλλαγή στη στάση του σώματος με κάθε εισπνοή και εκπνοή.",
            "<strong>Η αναπνοή ως δείκτης.</strong> Αν είναι σφιγμένη ή ρηχή, δείχνει ένταση. Αν είναι αργή και βαθιά, δείχνει χαλάρωση. Η αναπνοή είναι ο δείκτης της ψυχικής σου κατάστασης."
          ],
          "interactive": "eswterikhafh"
        },
        {
          "title": "Παρατήρηση, μετά Απαλή Ρύθμιση",
          "paragraphs": [
            "Πρώτα παρατηρείς: αφήνεις την αναπνοή όπως είναι και τη βλέπεις. Μετά, απαλά, τη ρυθμίζεις: της δίνεις έναν ρυθμό, λίγο πιο αργό και πιο σταθερό. Αυτό καλλιεργείται με τον καιρό. Πολλοί από εμάς μάθαμε να ανασαίνουμε ρηχά ή γρήγορα· ένας απαλός ρυθμός γίνεται οικείος με την εξάσκηση, όχι με το ζόρι.",
            "Το βιβλίο και η εφαρμογή χρησιμοποιούν τρεις ρυθμούς. Ο καθένας ταιριάζει σε άλλη στιγμή· είναι μέρος της ίδιας καλλιέργειας, όχι σκάλα να ανέβεις:",
            "• <strong>5-5</strong> (εισπνοή 5, εκπνοή 5): καθημερινά, σε ουδέτερη κατάσταση· ισορροπία και σταθεροποίηση· ο άστατος αέρας γίνεται ρεύμα\n• <strong>4-6</strong> (εισπνοή 4, εκπνοή 6): όταν ο άνεμος δυναμώνει· λίγο μακρύτερη εκπνοή{{slow_exhale}}, που μπορεί να πει στο νευρικό σύστημα «είμαστε ασφαλείς»{{vagus_nerve}}\n• <strong>4-2-7</strong> (εισπνοή 4, παύση 2, εκπνοή 7): σε ήσυχη στιγμή, για βαθιά χαλάρωση· μια απαλή παύση και μια μακριά, αβίαστη εκπνοή",
            "Στην εφαρμογή θα βρεις και την παραλλαγή 4-7-8, το γνωστό μοτίβο που διδάσκει ο Andrew Weil· δεν είναι το ίδιο με το 4-2-7, αν και φέρνει κι αυτό μακριά εκπνοή μετά από παύση.",
            "Ξεκίνα από αυτόν που σε βολεύει. Δεν υπάρχει αριθμός γύρων να ολοκληρώσεις. Ανάπνεε από τη μύτη ή από το στόμα, όπως σε βολεύει. Μη γεμίζεις ούτε αδειάζεις τους πνεύμονες με το ζόρι· στη μακριά εκπνοή η κοιλιά μαζεύεται απαλά, χωρίς ζόρισμα. Η παύση του 4-2-7 είναι μια απαλή στιγμή ανάπαυσης, ποτέ σφιγμένη· αν σφίγγει κάτι, παράλειψέ την. Μίκρυνε το μέτρημα ή γύρνα στη συνηθισμένη αναπνοή όποτε θέλεις. Δεν χρειάζεται ποτέ να πιέσεις τον αέρα μέσα."
          ]
        },
        {
          "title": "Πότε Αφήνεις το Μέτρημα",
          "paragraphs": [
            "Αν ο ρυθμός φέρει ζάλη, αίσθηση ότι σου λείπει αέρας, σφίξιμο ή περισσότερο άγχος, άφησε το μέτρημα και την αναπνοή στον εαυτό της. Πήγαινε σε μια εξωτερική άγκυρα (ένα αντικείμενο, έναν ήχο, ένα σημείο στήριξης) ή τελείωσε. Για το άγχος και την υπερφόρτωση, το Κεφάλαιο 8 ξεκινά από τη μείωση των απαιτήσεων· η αναπνοή είναι μόνο μία από τις επιλογές."
          ]
        },
        {
          "title": "Οι Άνεμοι του Συναισθήματος",
          "paragraphs": [
            "Είδαμε την αναπνοή ως δείκτη. Υπάρχει όμως και μια δεύτερη, παλιά ανάγνωση: τα συναισθήματα είναι άνεμοι. Δεν είναι ιδέες στο κεφάλι, είναι καιρικά φαινόμενα στο σώμα και στην αναπνοή. Εκεί μπορείς να τα διαβάσεις, πριν βρεις λέξεις γι' αυτά.",
            "• <strong>Θυμός</strong> — δυνατός, ανοδικός άνεμος: φουσκώνει το στήθος, ανεβάζει και ρηχαίνει την αναπνοή.\n• <strong>Άγχος</strong> — άνεμος που αλλάζει διαρκώς κατεύθυνση: αναπνοή άστατη, κοντή, χωρίς ρυθμό.\n• <strong>Λύπη</strong> — άπνοια και υγρασία: ο αέρας βαραίνει, η αναπνοή αραιώνει, με αναστεναγμούς που έρχονται μόνοι τους.\n• <strong>Μούδιασμα</strong> — πυκνή ομίχλη σε ακίνητο αέρα: αναπνοή τόσο αχνή που σχεδόν ξεχνιέται.\n• <strong>Γαλήνη και χαρά</strong> — ελαφρύ, σταθερό αεράκι: αναπνοή βαθιά και αβίαστη. Ο χάρτης δεν έχει μόνο κακοκαιρία.",
            "Αν η ερώτηση «τι νιώθεις;» σού φέρνει κενό, δεν σου λείπει κάτι. Απλώς σου ζητούσαν να μεταφράσεις τον καιρό σε λόγια, χωρίς να σου μάθουν πρώτα να τον παρατηρείς.",
            "<strong>Πρώτα διαβάζεις τον καιρό.</strong> Τι άνεμος είναι; Πού τον νιώθω στο σώμα; Πόση ώρα φυσάει; Χωρίς «γιατί», χωρίς ιστορίες. Μόνο ο καιρός, τώρα. Η αναγνώριση είναι ήδη ρύθμιση{{corrigan_2010}}: ένας άνεμος που τον έχεις δει δεν σε κυβερνά όπως ένας άνεμος που αρνείσαι ότι φυσάει.",
            "<strong>Μετά διαλέγεις πώς θα συνοδεύσεις τον καιρό.</strong> Πρώτα παρατηρείς την αναπνοή· μετά, αν σου ταιριάζει, της δίνεις έναν από τους ρυθμούς παραπάνω. Μπορείς και να πας σε μια εντελώς άλλη άγκυρα. Ένα οικείο βουητό (humming) είναι κι αυτό επιλογή, αν σου αρέσει· κανένας ήχος και κανένας ρυθμός δεν υπόσχεται να σταματήσει τον καιρό."
          ],
          "actionLink": {
            "url": "/practice?category=vocal",
            "label": "Ψάλσιμο & Αντήχηση"
          }
        },
        {
          "title": "Ριπές, Συστήματα, Κλίμα",
          "paragraphs": [
            "Μια τίμια κουβέντα: δεν υπακούν όλοι οι άνεμοι στα ίδια εργαλεία.",
            "• <strong>Ριπές (λεπτά):</strong> ένας ξαφνικός εκνευρισμός, ένα κύμα άγχους. Μπορεί να βοηθήσει μια πρακτική αναπνοής, ή μπορεί να σου ταιριάζει καλύτερα άλλου είδους στήριξη.\n• <strong>Συστήματα καιρού (μέρες):</strong> ο θυμός ή ο πόνος μετά από μια απόρριψη μπορεί να φυσάει και αύριο. Αν οι αναπνοές δεν τον σβήσουν, δεν απέτυχες: αυτός ο άνεμος έχει τη δική του διάρκεια. Εδώ ο στόχος αλλάζει. Όχι να αλλάξεις τον καιρό, αλλά να κρατήσεις το σκάφος πλεύσιμο. Φαγητό, ύπνος, ένας άνθρωπος να μιλήσεις, ξανά ανάγνωση του καιρού. Αυτό είναι επιτυχία.\n• <strong>Κλίμα (χρόνια):</strong> τα μακριά μοτίβα που έρχονται από παλιά. Δεν λύνονται σε μια μέρα, και για τα βαθύτερα αξίζει συνοδεία από επαγγελματία. Όμως το να ξέρεις το κλίμα σου αλλάζει το ενδιάμεσο: όταν ο άνεμος σηκώνεται δυσανάλογα με την αφορμή, δεν συμπεραίνεις «κάτι δεν πάει καλά με μένα», αναγνωρίζεις «αυτό το μοτίβο το ξέρω». Ο πόνος μένει· φεύγει ο δεύτερος πόνος, η σύγχυση και η αυτοκατηγορία.",
            "Τίποτα από αυτά δεν σημαίνει ότι είσαι χαλασμένος/η. Σημαίνει ότι έχεις καιρό, όπως όλοι. Τώρα έχεις και χάρτη."
          ],
          "actionLink": {
            "url": "/rabbithole/riding-the-wind",
            "label": "Στην Κουνελότρυπα: Μαθαίνοντας να ιππεύεις τον άνεμο"
          }
        },
        {
          "title": "Ο Άξονας της Παρουσίας",
          "paragraphs": [
            "Με την κίνησή της, η αναπνοή δυναμώνει τον άξονα της παρουσίας που στηρίζεται στη βαρύτητα. Λειτουργεί σαν αντίβαρο απέναντι στη ροή των σκέψεων: ενώ το μυαλό μπορεί να τρέχει, η αναπνοή στηρίζει το σώμα στο τώρα.",
            "Το εργαλείο εδώ είναι διπλό: να αναγνωρίζεις τον ρυθμό και την ποιότητα της αναπνοής σου, και να νιώθεις πώς η κίνησή της στηρίζει τον άξονα σώμα–βαρύτητα, επαναφέροντάς σε απέναντι στη ροή των σκέψεων.",
            "Η αναπνοή σε διδάσκει να παρατηρείς πρώτα, και να επεμβαίνεις μόνο απαλά. Αυτή η ικανότητα είναι η γέφυρα για το επόμενο βήμα: την Προσοχή."
          ]
        },
        {
          "title": "Τέσσερις Ασκήσεις για τον Αέρα",
          "paragraphs": [
            "1. <strong>Μία αναπνοή</strong> (1 αναπνοή) — Παρατήρησε μία μόνο εισπνοή και εκπνοή, χωρίς να αλλάξεις τίποτα. Απλώς δες την όπως είναι.\n2. <strong>Ο αέρας στα ρουθούνια</strong> (30 δευτερόλεπτα) — Νιώσε το δροσερό ρεύμα στην εισπνοή, το πιο ζεστό στην εκπνοή. Μόνο το σημείο όπου ο αέρας αγγίζει.\n3. <strong>Απαλός ρυθμός</strong> (1 λεπτό) — Αφού παρατηρήσεις, αν σε βολεύει, ένα άνετο μέτρημα: τέσσερα μέσα, έξι έξω, χωρίς παύση· στη μακριά εκπνοή η κοιλιά μαζεύεται απαλά, χωρίς ζόρισμα. Μίκρυνε το μέτρημα ή σταμάτα όποτε θέλεις. Αυτή είναι η απαλή ρύθμιση· οι ασκήσεις 1 και 2 μόνο παρατηρούν.\n4. <strong>Βουητό στην εκπνοή</strong> (1–2 λεπτά) — Πάρε μια ήσυχη εισπνοή και, στην εκπνοή, βγάλε ένα απαλό «μμμ». Νιώσε τη δόνηση. Σταμάτα αν ο ήχος, η δόνηση ή το να ακολουθείς την εκπνοή σού προσθέτει δυσφορία."
          ],
          "actionLink": {
            "url": "/practice",
            "label": "Καθοδηγούμενη αναπνοή"
          }
        }
      ],
      "exercise": {
        "title": "Η Ενεργή Επιστροφή",
        "steps": [
          "Σώμα ή άλλη άγκυρα: Κάθισε, ξάπλωσε, στάσου ή κινήσου όπως σε βολεύει. Πρόσεξε τη στήριξη, ή διάλεξε ένα οικείο εξωτερικό σημείο.",
          "Παρατήρηση: Πρόσεξε μία συνηθισμένη εισπνοή ή εκπνοή χωρίς να την αλλάξεις. Δεν χρειάζεται να προσθέσεις κίνηση στην κοιλιά.",
          "Μετά, απαλή ρύθμιση: Αν σε βολεύει, άφησε την αναπνοή να πάρει απαλά έναν από τους ρυθμούς παραπάνω. Αν το μέτρημα σε σφίγγει, άφησέ το.",
          "Τέλος: Μείνε με την άγκυρά σου, άλλαξέ την ή σταμάτα. Αν η δυσφορία μεγαλώνει, άφησε την άσκηση και στρέψου σε κάτι οικείο."
        ]
      },
      "insight": "Πρώτα παρατηρώ, μετά ρυθμίζω απαλά· ο ρυθμός καλλιεργείται με την εξάσκηση. Μπορώ να μικρύνω το μέτρημα, να σταματήσω ή να πάω σε άλλη άγκυρα όποτε θέλω.",
      "reflection": "Πώς ήταν η αναπνοή μου στην άσκηση; (γρήγορη/αργή, ρηχή/βαθιά, σφιγμένη/ελεύθερη)"
    },
    {
      "num": 3,
      "title": "Προσοχή",
      "sub": "Ο Φακός της Συνείδησης",
      "tag": "Κατεύθυνση",
      "color": "var(--color-axis-focus)",
      "hex": "#C8922A",
      "icon": "🔦",
      "summary": "Η προσοχή είναι ο φακός του νου: μπορεί να εστιάζει, να ανοίγει, να διασπάται ή να αγκυλώνεται. Μαθαίνεις να αναγνωρίζεις πού βρίσκεται και να την επιστρέφεις απαλά, χωρίς αυτοκριτική.",
      "tldr": "Η προσοχή είναι ο φακός: εστιάζει, ανοίγει, διασπάται, αγκυλώνεται. Δεν τη μαλώνεις· τη βλέπεις και την επιστρέφεις απαλά.",
      "theorySections": [
        {
          "title": "Οι Τέσσερις Μορφές Προσοχής",
          "paragraphs": [
            "Η προσοχή είναι ο τρίτος άξονας και το εργαλείο που καθορίζει πού θα σταθεί ο νους. Το σώμα είναι η βάση, η αναπνοή ο ρυθμός, και η προσοχή είναι ο φακός που φωτίζει την παρούσα στιγμή.",
            "<strong>Κλειστή Προσοχή.</strong> Η δέσμη μαζεύεται σε ένα σημείο. Χρήσιμη για συγκέντρωση. Π.χ. κοιτάς σταθερά ένα αντικείμενο.",
            "<strong>Ανοιχτή Προσοχή.</strong> Η δέσμη ανοίγει και φωτίζει πολλά μαζί. Ακούς τους ήχους, νιώθεις το σώμα, αναπνέεις. Όλα χωράνε στην ίδια επίγνωση.",
            "<strong>Διασπασμένη Προσοχή.</strong> Η προσοχή μοιάζει με μαϊμού που πηδά από κλαδί σε κλαδί. Ο στόχος δεν είναι να τη «σκοτώσεις» αλλά να τη φέρνεις πίσω απαλά.",
            "<strong>Αγκυλωμένη Προσοχή.</strong> Η δέσμη κολλάει{{hyperfocus}} σε εξωτερικό αντικείμενο ή σε ψυχικό περιεχόμενο: μια σκέψη, μια ανησυχία. Η υπερβολική αυτοαναφορικότητα («γιατί νιώθω έτσι; τι σημαίνει αυτό;») είναι η χαρακτηριστική της μορφή. Είναι η κατάσταση που αξίζει τη μεγαλύτερη προσοχή, και σε αυτήν αφιερώνεται η επόμενη ενότητα."
          ],
          "interactive": "three_attention"
        },
        {
          "title": "Οι Φαύλοι Κύκλοι: «Αλλιώς» και «Έπρεπε»",
          "paragraphs": [
            "Πού ακριβώς αγκυλώνεται η δέσμη; Τις περισσότερες φορές, σε δύο μοτίβα:",
            "• <strong>«Πώς θα μπορούσαν να ήταν τα πράγματα»</strong> — ο νους ξαναπαίζει το παρελθόν με άλλο σενάριο: αν είχα πει, αν είχα κάνει, αν είχε γίνει αλλιώς.\n• <strong>«Πώς θα έπρεπε να είναι τα πράγματα»</strong> — ο νους συγκρίνει το πραγματικό με ένα ιδεατό: έτσι έπρεπε να είναι η μέρα, η δουλειά, οι άλλοι, εγώ.",
            "Αυτά τα μοτίβα είναι κύκλοι που δεν οδηγούν πουθενά. Όχι από αδυναμία, αλλά από κατασκευή: συγκρίνουν το πραγματικό με κάτι που δεν υπάρχει, και το ανύπαρκτο δεν απαντά ποτέ. Η δέσμη μπορεί να γυρίζει στην ίδια τροχιά για ώρες χωρίς να φτάνει κάπου.",
            "Και κάνουν κάτι ακόμη: <strong>συντηρούν και μεγαλώνουν τα συναισθήματα.</strong> Θυμήσου τους ανέμους του προηγούμενου κεφαλαίου. Ένας άνεμος που θα κόπαζε μόνος του σε λίγα λεπτά, με τον κύκλο ξαναφουσκώνει κάθε φορά που πάει να πέσει. Ο κύκλος είναι το φυσερό του ανέμου. Γι' αυτό κάποια συναισθήματα κρατούν μέρες: δεν φυσάει ο καιρός, φυσάμε εμείς — και αυτό δεν είναι φταίξιμο: είναι το σημείο όπου έχεις επιλογή.",
            "Η έξοδος δεν είναι να αναλύσεις τον κύκλο· το «γιατί το σκέφτομαι αυτό;» είναι κι αυτό κύκλος. Η έξοδος είναι η αναγνώριση της τροχιάς: βλέπεις ότι η δέσμη μπήκε στη γνωστή στροφή, της βάζεις ταμπέλα, «Αλλιώς» ή «Έπρεπε», και επιστρέφεις απαλά στο σταθερό σημείο{{gentle_return}}. Δεν χρειάζεται να κερδίσεις τη συζήτηση με το ανύπαρκτο. Αρκεί να δεις ότι είναι συζήτηση με το ανύπαρκτο.",
            "Αν αυτοί οι κύκλοι σού είναι πολύ οικείοι, δεν είναι ελάττωμα λογικής. Είναι υπερλειτουργία μιας ικανότητας. Ο νους που τρέχει σενάρια είναι ο ίδιος νους που προβλέπει, σχεδιάζει, δημιουργεί. Και το «έπρεπε» συχνά δεν είναι καν δικό σου: είναι χρόνια προσδοκιών των άλλων που μιλούν με τη φωνή σου. Δεν πολεμάμε τη μηχανή των σεναρίων· μαθαίνουμε να βλέπουμε πότε γυρίζει στο κενό."
          ]
        },
        {
          "title": "Η Επίγνωση της Προσοχής",
          "paragraphs": [
            "Στην πρακτική, η προσοχή δεν ξεκινά μόνη της. Εδώ συναντάς τους ίδιους τέσσερις άξονες μέσα από την προσοχή· δεν είναι ένα δεύτερο σύστημα.",
            "• <strong>Πρώτα το σώμα.</strong> Νιώσε για μια στιγμή τι σε κρατά: τη βαρύτητα, το κάθισμα, το πάτωμα. Η προσοχή έχει πού να πατήσει.\n• <strong>Μετά η αναπνοή.</strong> Πρόσεξε τον ρυθμό της όπως είναι και, αν σου ταιριάζει, άφησέ τον να ησυχάσει λίγο. Δίνει στην προσοχή έναν ρυθμό να γυρίζει.\n• <strong>Μετά η ίδια η προσοχή.</strong> Βλέπεις πού πηγαίνει· την κρατάς σε ένα σημείο για λίγο· την ανοίγεις ή τη στενεύεις· κι όταν έχει φύγει, τη φέρνεις πίσω. Προσέχεις, κρατάς, ανοίγεις και στενεύεις, επιστρέφεις: αυτές είναι οι λειτουργίες της, και τις καλλιεργείς εδώ και μέσα στη μέρα.\n• <strong>Τέλος, η επίγνωση.</strong> Χωρίς κρίση, στο τώρα: σκέψεις, ήχοι και αισθήσεις έρχονται και φεύγουν, και δεν χρειάζεται να ακολουθείς την καθεμία. Εδώ δεν κάνεις πια· αφήνεσαι.",
            "Οι σκέψεις είναι μέρος αυτού που συναντά η προσοχή· δεν είναι πέμπτος άξονας, ούτε παίρνουν τη θέση του Χώρου. Δεν χρειάζεται να τα κρατάς όλα μαζί: ένα σημείο αρκεί, και τα υπόλοιπα μπορούν να μένουν στο βάθος."
          ],
          "interactive": "samatha_attention"
        },
        {
          "title": "Η Δύναμη της Ταμπέλας (thought labelling)",
          "paragraphs": [
            "Όταν μια σκέψη σε τραβάει, το να επιστρέψεις απλώς στην αναπνοή μπορεί να είναι δύσκολο. Η <strong>ετικετοποίηση</strong>{{labeling}} σού δίνει ένα ενδιάμεσο βήμα: αντί να εμπλακείς στο περιεχόμενο της σκέψης, βάλε της μια απλή, μονολεκτική ταμπέλα και μετά επέστρεψε στο σταθερό σημείο.",
            "• Σκέφτεσαι τι πρέπει να κάνεις αύριο → «Σχεδιασμός»\n• Σκέφτεσαι κάτι που είπες και ήταν λάθος → «Κριτική» ή «Παρελθόν»\n• Ανησυχείς για κάτι μελλοντικό → «Ανησυχία» ή «Σενάριο»"
          ],
          "actionLink": {
            "url": "/practice/microdoses",
            "label": "Μικρο-δόσεις προσοχής"
          }
        },
        {
          "title": "Υπερφόρτωση Αισθήσεων",
          "paragraphs": [
            "Μια μικρή προσομοίωση της διασπασμένης προσοχής (αισθητηριακή υπερφόρτωση, sensory overload), για να νιώσεις γιατί χρειάζεται η επιστροφή στον άξονα."
          ],
          "interactive": "attention_dispersion"
        },
        {
          "title": "Τέσσερις Ασκήσεις για τη Φωτιά",
          "paragraphs": [
            "1. <strong>Η οπτική άγκυρα</strong> (10 δευτερόλεπτα) — Διάλεξε ένα ήσυχο σημείο μπροστά σου και κοίταξέ το με απαλό, σταθερό βλέμμα. Όταν φύγεις, γύρνα απαλά.\n2. <strong>Ετικέτα και επιστροφή</strong> (30 δευτερόλεπτα) — Όταν μια σκέψη σε τραβήξει, δώσ' της μια λέξη («Σχεδιασμός», «Ανησυχία») και γύρνα στο σημείο σου.\n3. <strong>Τριπλή εστίαση</strong> (1 λεπτό) — Κράτα ταυτόχρονα τρία πράγματα: τα πέλματα, την αναπνοή, και το σημείο μπροστά σου. Αν χαθεί ένα, ξαναφέρ' το.\n4. <strong>Εναλλαγή φακού</strong> (1–2 λεπτά) — Εστίασε στενά σε ένα σημείο· μετά άνοιξε το βλέμμα να χωρέσει όλο το δωμάτιο· μετά ξανά στενά. Ζουμ μέσα, ζουμ έξω."
          ],
          "actionLink": {
            "url": "/rabbithole/soft-gaze",
            "label": "Στην Κουνελότρυπα: Το Μαλακό Βλέμμα"
          }
        }
      ],
      "exercise": {
        "title": "Σταθεροποίηση του Φακού",
        "steps": [
          "Σώμα: Νιώσε για μια στιγμή τι σε στηρίζει, αν βοηθά. Τα μάτια μπορούν να μείνουν ανοιχτά· η κίνηση μπορεί να συνεχίζει.",
          "Αναπνοή: Πρόσεξε μία δυο ανάσες όπως είναι· άφησε τον ρυθμό να ησυχάσει λίγο, αν σου ταιριάζει.",
          "Σημείο: Διάλεξε ένα αντικείμενο, έναν ήχο ή ένα σημείο επαφής, και άφησε την προσοχή να ακουμπήσει εκεί, χωρίς να απαιτείς να μείνει.",
          "Επιστροφή: Όταν την πιάσεις αλλού, γύρνα πίσω. Η ταμπέλα στη σκέψη είναι προαιρετική. Το σώμα και η αναπνοή μπορούν να μένουν στο βάθος· δεν χρειάζεται να τα παρακολουθείς.",
          "Τέλος, άφεση: Αν η άγκυρα σού προσθέτει ένταση, διάλεξε άλλη ή σταμάτα. Αν σου ταιριάζει, τελείωσε αφήνοντας το σημείο για λίγα δευτερόλεπτα, απλώς εδώ."
        ]
      },
      "insight": "Η επιστροφή της προσοχής δεν είναι αποτυχία, είναι η ίδια η άσκηση. Κάθε «απαλή επιστροφή» είναι εξάσκηση, και με την επανάληψη η επιστροφή γίνεται πιο εύκολη.",
      "reflection": "Το ταξίδι της προσοχής μου — πού τείνει να «κολλάει» ή να «τρέχει»;"
    },
    {
      "num": 4,
      "title": "Χώρος",
      "sub": "Η Ανοιχτή Επίγνωση",
      "tag": "Άνοιγμα",
      "color": "var(--color-axis-space)",
      "hex": "#B5A7D0",
      "icon": "🌌",
      "summary": "Τα τρία πρώτα κέντρα ήταν κάτι που κάνεις. Ο Χώρος είναι κάτι που ήδη υπάρχει. Εδώ γνωρίζεις την επίγνωση, το ανοιχτό πεδίο μέσα στο οποίο συμβαίνει η εμπειρία, και μαθαίνεις να αναπαύεσαι σε αυτό.",
      "tldr": "Τα τρία πρώτα κέντρα είναι κάτι που κάνεις· ο Χώρος είναι κάτι που ήδη υπάρχει. Η προσοχή είναι το σημείο, η επίγνωση το πεδίο. Σύντομες στιγμές, πολλές φορές, από μια οικεία άγκυρα· η διεύρυνση είναι πάντα προαιρετική.",
      "theorySections": [
        {
          "title": "Πώς Οδηγείς",
          "paragraphs": [
            "Το Σώμα σού έδωσε σταθερότητα, η Αναπνοή ρυθμό, η Προσοχή την επιστροφή. Και τα τρία είναι πράξεις, κάτι που κατευθύνεις. Το τέταρτο είναι διαφορετικής φύσης: όχι μια ακόμα τεχνική, αλλά η ανακάλυψη του πεδίου μέσα στο οποίο δούλευαν οι τρεις πρώτες.",
            "Σκέψου πώς οδηγείς. Η προσοχή σου είναι κλειστή στον δρόμο μπροστά· εκεί κρατάς την ακρίβεια. Μαζί, μια ανοιχτή, περιφερειακή προσοχή{{peripheral_vision}} βλέπει πιο μακριά, δεξιά, αριστερά· και ανά διαστήματα, οι καθρέφτες, πίσω. Μπροστά, γύρω, πίσω, όλα μαζί. Δεν είναι δύο δεξιότητες που εναλλάσσεις· είναι μία επαφή με τον κόσμο, όπου η κλειστή προσοχή δίνει το σημείο και η ανοιχτή τον χώρο μέσα στον οποίο το σημείο έχει νόημα.",
            "Αν δεν οδηγείς, το ίδιο κάνεις όταν περπατάς σε πολυσύχναστο μέρος, στο μετρό ή σε μια γεμάτη πλατεία: κοιτάς πού πατάς, αλλά ταυτόχρονα υπολογίζεις πανοραμικά όλη την κίνηση γύρω σου για να βρεις πώς θα περάσεις. Σημείο και χώρος, μαζί.",
            "Πρόσεξε τι γίνεται όταν «φεύγεις» σε μια σκέψη. Η περιφέρεια σβήνει, οι καθρέφτες ξεχνιούνται, και το πιο ύπουλο: ακόμα κι εκείνο το μπροστά θολώνει. Δεν αντάλλαξες πλάτος για ακρίβεια· τα έχασες και τα δύο. Την ανοιχτή επίγνωση την ξέρεις ήδη· απλώς την ξεχνάς όταν κλείνεσαι."
          ]
        },
        {
          "title": "Το Σημείο και το Πεδίο",
          "paragraphs": [
            "Η <strong>προσοχή</strong> είναι το σημείο. Παίρνει πάντα ένα τοπικό, οριοθετημένο κομμάτι (ένα δωμάτιο, μια περιοχή, μια σκέψη), του δίνει όνομα και σύνορο, και κουράζεται, γιατί δουλεύει. Η <strong>επίγνωση</strong>{{open_awareness}} είναι το πεδίο μέσα στο οποίο κινείται το σημείο: ο συμπαντικός χώρος, χωρίς σύνορο, χωρίς όνομα, χωρίς σαφές όριο. Δεν διαλέγει, δεν κρατά τίποτα· απλώς γνωρίζει, γι' αυτό δεν κουράζει. Η διαφορά δεν είναι το μέγεθος: μια χώρα είναι τεράστια, αλλά παραμένει οριοθετημένη. Η επίγνωση δεν είναι μεγαλύτερο κομμάτι· είναι το άνευ ορίου μέσα στο οποίο χωρούν όλα τα κομμάτια.",
            "Η συνηθισμένη μας κατάσταση είναι η απορρόφηση στα περιεχόμενα: μια σκέψη έρχεται και γινόμαστε η σκέψη. Το τέταρτο βήμα είναι μια μετατόπιση του κέντρου: από το σημείο, στο πεδίο. Ως τώρα ήσουν ο φακός που κινείται από αντικείμενο σε αντικείμενο· τώρα, ανοίγοντας την περιφέρεια με κέντρο τον άξονα της βαρύτητας, γίνεσαι ο χώρος όπου ο φακός δουλεύει. Στην εμπειρία, δεν προσθέτεις τίποτα· σταματάς να το σκεπάζεις.",
            "Είναι μια μετατόπιση από το <strong>εγωκεντρικό</strong> στο <strong>χωροκεντρικό</strong>. Εγωκεντρικά, όλα περιστρέφονται γύρω μου. Χωροκεντρικά, εγώ κινούμαι μέσα σε κάτι απέραντο, και το καθένα υπάρχει με τον δικό του ρυθμό, ανεξάρτητα από μένα. Όπως, στην αλήθεια, δεν «ανατέλλει ο ήλιος»· η γη γυρίζει και με φέρνει στο φως.",
            "Γι' αυτό χρειάστηκαν πρώτα τα τρία βήματα: η άσκηση σταθεροποιεί το έδαφος, και πάνω σε σταθερό έδαφος η επίγνωση αναγνωρίζεται από μόνη της. Πρώτα η γη, μετά ο ουρανός."
          ]
        },
        {
          "title": "Την Έχεις Ήδη Συναντήσει",
          "paragraphs": [
            "Θυμήσου την «απαλή επιστροφή»{{gentle_return}} του Κεφαλαίου 3. Ο νους παρασύρεται, και κάποια στιγμή έρχεται εκείνο το «α, είχα χαθεί». Την επιστροφή την έκανες εσύ. Αλλά τη στιγμή της αναγνώρισης δεν την έκανε κανείς· αν μπορούσες να την αποφασίσεις, δεν θα είχες χαθεί. Αναδύθηκε μόνη της.",
            "Οι ερευνητές της περιπλάνησης του νου την ονομάζουν <strong>μετα-επίγνωση</strong>: τη στιγμή που ο νους αντιλαμβάνεται μόνος του πού βρίσκεται. Κανείς δεν την παράγει· εμφανίζεται. Το τέταρτο στάδιο δεν σου ζητά να αποκτήσεις κάτι νέο· σου ζητά να προσέξεις αυτό που σε ειδοποιούσε από την αρχή."
          ]
        },
        {
          "title": "Το Τούνελ: Πηγή που Θέλει Φροντίδα",
          "paragraphs": [
            "Αυτή η κλειστή, έντονη εστίαση, το τούνελ,{{hyperfocus}} δεν είναι εχθρός. Για πολλούς από εμάς είναι το ισχυρότερο εργαλείο που έχουμε: ο τόπος όπου συγκεντρωνόμαστε, δουλεύουμε, δημιουργούμε. Το ζήτημα δεν είναι να το εγκαταλείψεις, αλλά αν σε φροντίζει όσο είσαι μέσα του: αν πατάει σε γειωμένο σώμα και ξεκούραση, ή αν σε καίει.",
            "Όταν μένει αφρόντιστο, χωρίς σώμα και ανάσα, η περιφέρεια σβήνει και το κέντρο θολώνει· εκεί σταματά να είναι πηγή και γίνεται παγίδα. (Το ίδιο και στο έντονο άγχος: ο νους στενεύει και μεγεθύνει την απειλή — Κεφάλαιο 8.) Το τέταρτο βήμα δεν σβήνει το τούνελ· το φροντίζει. Ανοίγεις την περιφέρεια, γειώνεσαι, ξεκουράζεσαι, και ξαναμπαίνεις καθαρός, όχι καμένος. Η ανοιχτή επίγνωση δεν αντικαθιστά την εστίαση· είναι ο τόπος όπου η εστίαση ξαναγεμίζει."
          ]
        },
        {
          "title": "Ο Χώρος που Κατοικεί στην Αλήθεια",
          "paragraphs": [
            "Αυτό το πεδίο δεν το φαντάζεσαι. Οι τέσσερις άγκυρες δεν είναι κατασκευές του νου: η γη σε κρατά με τη βαρύτητά της είτε τη θυμάσαι είτε όχι, ο αέρας μπαινοβγαίνει μόνος του, το φως και ο χώρος υπάρχουν πριν από σένα. Είναι αλήθειες, όχι εικόνες, γι' αυτό έχουν σταθερότητα και ρυθμό. Μια εικόνα που φτιάχνεις τρεμοπαίζει και θέλει προσπάθεια· μια αλήθεια απλώς είναι εκεί. Δεν την κρατάς εσύ, σε κρατά εκείνη.",
            "Εδώ κρύβεται η πιο συνηθισμένη παρανόηση. Άλλο ο χώρος που φτιάχνει ο νους, μια όμορφη γαλάζια απεραντοσύνη που ζωγραφίζεις, που είναι απλώς ένα ακόμα περιεχόμενο. Κι άλλο ο χώρος που κατοικεί στην αλήθεια: ο πραγματικός χώρος που σε περιβάλλει τώρα. Τον πρώτο τον φαντάζεσαι· τον δεύτερο τον κατοικείς. Ο ουρανός εδώ είναι δείκτης, όχι προορισμός, σαν το δάχτυλο που δείχνει το φεγγάρι.",
            "Έτσι ολοκληρώνεται η περισυλλογή. Δεν μάζευες σκέψεις για το σώμα, την αναπνοή, την προσοχή· ερχόσουν σε επαφή μαζί τους, ένα προς ένα. Επαφή, όχι ενθύμηση. Και τώρα η ίδια επαφή ανοίγει στον χώρο που τα περιέχει όλα."
          ]
        },
        {
          "title": "Ο Ρυθμός της Ανοιχτής Προσοχής",
          "paragraphs": [
            "Η στροφή από το στενό στο ανοιχτό περιγράφεται και στο έργο του Les Fehmi για την Ανοιχτή Εστίαση (Open Focus). Ο Fehmi περιγράφει ότι, όταν η προσοχή απλώνεται και γίνεται περιφερειακή, μεγάλες περιοχές του εγκεφάλου τείνουν να συγχρονίζονται σε έναν πιο αργό ρυθμό: τη ζώνη άλφα, που έχει συσχετιστεί με τη χαλαρή εγρήγορση. Είναι παρατήρηση από την κλινική του δουλειά, όχι εύρημα ελεγχόμενης μελέτης.",
            "Και ο πιο γρήγορος δρόμος προς τα εκεί δεν είναι η προσπάθεια, αλλά μια ερώτηση χωρίς αντικείμενο:",
            "<strong>Μπορείς να νιώσεις τον χώρο ανάμεσα στα δύο σου μάτια;</strong>",
            "Η προσοχή κινήθηκε, αλλά δεν βρήκε τίποτα να πιάσει. Ο χώρος δεν έχει άκρη, δεν έχει βάρος. Και χωρίς κάπου να γαντζωθεί, η λαβή λύθηκε μόνη της κι άνοιξε. Αυτό είναι όλο: όταν δίνεις στην προσοχή τον χώρο ως «αντικείμενο», γίνεται επίγνωση.",
            "Πολλές ασκήσεις αναπνοής εδώ, στον χώρο ήχου, συνοδεύονται από binaural beats στη ζώνη άλφα, ως υποστήριξη γι' αυτή τη χαλαρή, ανοιχτή προσοχή."
          ],
          "interactive": "openawareness"
        },
        {
          "title": "Σύντομες Στιγμές, Πολλές Φορές",
          "paragraphs": [
            "Η επίγνωση δεν χρειάζεται διάρκεια. Δεν χρειάζεται να «μείνεις» στο ανοιχτό πεδίο επί ώρα, ούτε επί λεπτά. Μία στιγμή αναγνώρισης είναι πλήρης, όσο σύντομη κι αν είναι· δύο δευτερόλεπτα ανοιχτού πεδίου είναι δύο δευτερόλεπτα ολόκληρα, όχι μια αποτυχημένη εκδοχή των δέκα λεπτών.",
            "Αυτό που φαίνεται να μετράει δεν είναι η διάρκεια αλλά η επανάληψη: πολλές σύντομες στιγμές, σκόρπιες μέσα στη μέρα, χτίζουν την οικειότητα με το ανοιχτό πιο σταθερά από μία μεγάλη, επίπονη συνεδρία. Πάνω σε αυτό είναι χτισμένες οι μικρο-δόσεις και οι τελευταίες εβδομάδες του προγράμματος εδώ, στην εφαρμογή.",
            "<strong>Πριν ανοίξεις, ο χρυσός κανόνας:</strong> Διάλεξε μια οικεία άγκυρα. Η γείωση είναι πρόσκληση, όχι εγγύηση ασφάλειας, και η διεύρυνση είναι προαιρετική.",
            "Αν νιώσεις πιο απόμακρος/η, σαν να μην είναι αληθινά τα πράγματα, αποσυνδεδεμένος/η ή υπερφορτωμένος/η, σταμάτα τη διεύρυνση. Άνοιξε τα μάτια, αν βοηθά, ή πήγαινε σε μια άλλη οικεία αίσθηση. Πρόσεξε κάτι κοντά σου και θύμισε στον εαυτό σου πού βρίσκεσαι. Μείωσε τις απαιτήσεις, ξεκουράσου ή ζήτησε στήριξη. Δεν χρειάζεται να ξαναγυρίσεις στην άσκηση."
          ]
        },
        {
          "title": "Το Ίδιο Νερό",
          "paragraphs": [
            "Τα τρία πρώτα κέντρα δεν ήταν «προθάλαμος» που ξεπερνάμε. Στενή εστίαση και ανοιχτή επίγνωση είναι συμπληρωματικές, όπως το ζουμ και ο ευρύς φακός είναι η ίδια κάμερα. Το τούνελ δεν ήταν ποτέ ο εχθρός· είναι ο φακός του ζουμ. Θα χρησιμοποιείς και τα δύο σε όλη σου τη ζωή· η ελευθερία είναι να μην κολλάς σε κανένα.",
            "Με τον καιρό η διάκριση μαλακώνει: η επιστροφή γίνεται αβίαστη, η εστίαση παύει να είναι σφίξιμο, και ενσυνειδητότητα και επίγνωση παύουν να είναι δύο πράγματα. Το κύμα δεν σταματά να είναι κύμα όταν θυμηθεί ότι είναι νερό. Απλώς παύει να παλεύει με τη θάλασσα."
          ]
        },
        {
          "title": "Η Σταγόνα και ο Ωκεανός",
          "paragraphs": [
            "Το πιο απλό παράδειγμα είναι το νερό. Μια σταγόνα δεν είναι λιγότερο νερό από τον ωκεανό· είναι ακριβώς το ίδιο πράγμα, σε άλλη κλίμακα. Έτσι και μια στιγμή παρουσίας, εδώ, δύο δευτερολέπτων, δεν είναι μικρότερη επίγνωση. Είναι ολόκληρη. Γι' αυτό οι σύντομες στιγμές αρκούν, και γι' αυτό δεν υπάρχει «λίγη» παρουσία.",
            "Και γι' αυτό ο δρόμος περνά πάντα από το σώμα, ποτέ από τη φαντασία. Το «εδώ» της σταγόνας δεν είναι ιδέα· είναι το βάρος στα πέλματα. Αν κάποια στιγμή το άνοιγμα σε τραβήξει προς τα έξω, δεν πήγες πιο βαθιά· έχασες τη σταγόνα. Γύρνα στο βάρος, κι ο ωκεανός είναι πάλι εκεί, γιατί δεν έφυγε ποτέ."
          ]
        },
        {
          "title": "∞",
          "paragraphs": [
            "Κάθε άξονας έχει το σχήμα του: μια γραμμή για τη γη, έναν κύκλο για την αναπνοή, ένα τρίγωνο για την προσοχή. Ο τέταρτος έχει το ∞.",
            "«Άπειρο» εδώ δεν σημαίνει κάτι μακρινό. Σημαίνει <strong>χωρίς πέρας</strong>, χωρίς όριο. Και το ∞ δεν έχει αρχή ούτε τέλος, μα περνά από ένα σημείο στο κέντρο. Αυτό το κέντρο δεν βρίσκεται ψηλά· βρίσκεται στην καρδιά: ο ανοιχτός χώρος με κέντρο εδώ, γειωμένο, στο ύψος της καρδιάς."
          ],
          "actionLink": {
            "url": "/rabbithole",
            "label": "Στην Κουνελότρυπα: Το Κύμα Δεν Είναι η Θάλασσα · Είσαι ο Δρόμος · Το Κοχλάζον Κενό"
          }
        },
        {
          "title": "Τέσσερις Ασκήσεις για το Νερό",
          "paragraphs": [
            "Διάλεξε πρώτα μια οικεία άγκυρα. Δοκίμασε όποιο άνοιγμα μόνο αν σου ταιριάζει, και θυμήσου πότε σταματάς, από την άσκηση παραπάνω. Πρώτα η γη, μετά ο ουρανός — χωρίς καμία ανάγκη να ανοίξεις σήμερα.",
            "1. <strong>Ο χώρος ανάμεσα στα μάτια</strong> (10 δευτερόλεπτα) — Ρώτησε: «Μπορώ να νιώσω τον χώρο ανάμεσα στα μάτια μου;» Μην ψάξεις απάντηση. Άσε τη λαβή να λυθεί.\n2. <strong>Κοίταγμα του ουρανού</strong> (30 δευτερόλεπτα) — Σήκωσε το βλέμμα στον ουρανό ή στον ορίζοντα — ποτέ στον ήλιο — και μαλάκωσέ το. Άσε το πεδίο να ανοίξει προς όλες τις μεριές.\n3. <strong>Στιγμιαία παύση</strong> (2–5 δευτερόλεπτα, πολλές φορές) — Για λίγα δευτερόλεπτα, άσε τα πάντα ακριβώς όπως είναι. Τίποτα να φτιάξεις, τίποτα να διορθώσεις.\n4. <strong>Σκέψεις σαν σύννεφα</strong> (1–2 λεπτά) — Άφησε τις σκέψεις να περνούν σαν σύννεφα. Έρχονται, μένουν λίγο, φεύγουν. Εσύ είσαι ο χώρος που τις χωρά."
          ],
          "actionLink": {
            "url": "/practice/microdoses",
            "label": "Μικρο-δόσεις Χώρου"
          }
        }
      ],
      "exercise": {
        "title": "Λίγο Περισσότερος Χώρος",
        "steps": [
          "Άγκυρα: Ξεκίνα από ένα αντικείμενο, έναν ήχο που αντέχεις ή ένα σημείο στήριξης.",
          "Λίγο δίπλα: Αν σου ταιριάζει, πρόσεξε λίγο δίπλα σε αυτή την άγκυρα. Κράτησέ το μικρό· δεν χρειάζεται να ανοίξεις προς όλες τις κατευθύνσεις.",
          "Ή μείνε: Μπορείς, αντί γι' αυτό, να μείνεις σε ένα πράγμα."
        ]
      },
      "insight": "Η προσοχή είναι το σημείο· η επίγνωση το πεδίο μέσα στο οποίο κινείται. Το τέταρτο βήμα μετατοπίζει το κέντρο από το σημείο στο πεδίο, από το εγωκεντρικό στο χωροκεντρικό, με το σώμα γειωμένο και παρόν. Σύντομες στιγμές, πολλές φορές.",
      "reflection": "Μου ταίριαξε σήμερα ένα σημείο, ή λίγος χώρος γύρω του;"
    },
    {
      "num": 5,
      "title": "Ο Νευροδιαφορετικός Νους",
      "sub": "Άμυνα, Τρέξιμο, Μάσκα",
      "tag": "Μοτίβα",
      "color": "var(--gold-dark)",
      "hex": "#B07B1E",
      "icon": "🧠",
      "summary": "Ο νευροδιαφορετικός νους δεν είναι σπασμένος· έχει διαφορετική λειτουργία. Κατανοείς τις δύο κύριες καταστάσεις (τρέξιμο και κλείδωμα), τη ρύθμιση που βρίσκεται από κάτω τους, και το κόστος της μάσκας.",
      "tldr": "Ο νευροδιαφορετικός νους τρέχει ή κλειδώνει, και από κάτω υπάρχει μια ρύθμιση: η άμυνα. Δεν χαμηλώνει με επιχειρήματα, αλλά με σήματα ασφάλειας και με χρόνο. Η μάσκα ήταν πάντα λειτουργία, ποτέ ταυτότητα.",
      "theorySections": [
        {
          "title": "Ο Νους που Τρέχει, ο Νους που Κλειδώνει",
          "paragraphs": [
            "Ο νους ενός νευροδιαφορετικού ανθρώπου σπάνια είναι στατικός. Συνήθως κινείται ανάμεσα σε δύο ακραίες καταστάσεις: «τρέχει» ή «κλειδώνει».",
            "<strong>ΝΟΥΣ ΠΟΥ ΤΡΕΧΕΙ</strong> — Διασπασμένη Προσοχή / Υπερφόρτωση. Ο κόσμος γίνεται αλυσίδα από μικρά άγκιστρα. Πολλά ερεθίσματα φτάνουν ταυτόχρονα χωρίς φίλτρο. Εργαλείο: Σώμα (Γείωση) + Αναπνοή (Ρυθμός).",
            "<strong>ΝΟΥΣ ΠΟΥ ΚΛΕΙΔΩΝΕΙ</strong> — Αγκυλωμένη Προσοχή / υπερεστίαση (hyperfocus). Σαν τούνελ έντονης εστίασης. Μπορεί να γίνει παγίδα αν το αντικείμενο είναι αγχώδης σκέψη ή εμμονή. Εργαλείο: Σώμα (Γείωση) + Χώρος (Απελευθέρωση). Η προσοχή ελευθερώνεται μόνη της.",
            "<strong>Στρατηγική για εμμονή:</strong> Χρησιμοποίησε την Ανοιχτή Επίγνωση (Χώρος). Θυμήσου ότι οι σκέψεις σου συμβαίνουν μέσα σε έναν ευρύτερο χώρο. Μπορείς να αναγνωρίσεις τις πραγματικές τους διαστάσεις και να αποκτήσεις ελευθερία, χωρίς να σε καταπνίγουν."
          ],
          "interactive": "racing_mind"
        },
        {
          "title": "Η Άμυνα: Η Ρύθμιση από Κάτω",
          "paragraphs": [
            "Το τρέξιμο και το κλείδωμα δεν είναι δύο ανεξάρτητα καιρικά φαινόμενα. Αλλάζουν χαρακτήρα ανάλογα με μία ρύθμιση που βρίσκεται από κάτω τους: αν το σύστημα βρίσκεται σε άμυνα ή όχι.",
            "Η άμυνα δεν είναι επεισόδιο. Για πολλούς από εμάς είναι η κατάσταση ηρεμίας, το σημείο στο οποίο επιστρέφει το σύστημα όταν δεν συμβαίνει τίποτα. Υπάρχει λόγος γι' αυτό, και αξίζει σεβασμό. Χρόνια σε αισθητηριακά περιβάλλοντα που δεν μπορούσες να προβλέψεις. Χρόνια διορθώσεων για αντιδράσεις που σου φαίνονταν φυσιολογικές. Όταν δεν ξέρεις ποια από τις κινήσεις σου θα κριθεί λάθος, το σύστημα βγάζει το μόνο λογικό συμπέρασμα: ο κόσμος χρειάζεται συνεχή επιτήρηση.",
            "Έτσι, η άμυνα μένει ανοιχτή. Και επειδή μένει ανοιχτή, κοστίζει διαρκώς, ακόμη κι όταν δεν συμβαίνει τίποτα.",
            "Πώς μοιάζει από μέσα: τίποτα δεν πάει στραβά, κι όμως όλα είναι μια σκάλα πιο δυνατά. Ένα μικρό πράγμα προσγειώνεται μεγάλο. Ένα ουδέτερο πρόσωπο διαβάζεται ως ετυμηγορία. Είσαι κουρασμένος/η χωρίς να έχεις κάνει κάτι.",
            "Και εδώ είναι το κρίσιμο. <strong>Η άμυνα δεν παράγει τις σκέψεις σου· τις επιλέγει.</strong> Δεν τρέχει ο νους σου στον κίνδυνο επειδή είναι αρνητικός· τρέχει επειδή η αναζήτηση έχει πάρει την παράμετρο «βρες την απειλή». Είναι ο ίδιος νους που σχεδιάζει, προβλέπει και δημιουργεί. Άλλαξε η ρύθμιση, όχι ο νους. Γι' αυτό οι φαύλοι κύκλοι του Κεφαλαίου 3 πιάνουν ευκολότερα σε κάποιες μέρες: δεν εξασθένησες, το σύστημα ψάχνει.",
            "Αυτό αλλάζει το τι έχει νόημα να κάνεις. Δεν κερδίζεις τη διαφωνία με το περιεχόμενο, γιατί το περιεχόμενο δεν είναι η αιτία, είναι το αποτέλεσμα. Χαμηλώνει με σήματα, όχι με επιχειρήματα{{polyvagal}}: το βάρος στα πέλματα, μια μακριά εκπνοή, ο χώρος γύρω, ένα περιβάλλον που δεν σε χτυπάει. Και με χρόνο. Μια ρύθμιση που χτίστηκε σε χρόνια δεν αλλάζει σε ένα απόγευμα.",
            "Η άμυνα δεν είναι χαρακτήρας. Δεν είσαι «υπερβολικός/ή» ούτε «ευαίσθητος/η». Είσαι ένα σύστημα που έμαθε καλά ένα μάθημα, και μπορεί να μάθει, σιγά σιγά, ότι αυτή τη στιγμή δεν χρειάζεται."
          ]
        },
        {
          "title": "Ο Ρόλος του Μηχανικού Νου",
          "paragraphs": [
            "Το κλείδωμα (υπερεστίαση) συχνά τροφοδοτείται από τον <strong>Μηχανικό Νου</strong>{{mechanical_mind}}, εκείνο το μέρος του νου που συνεχώς αναλύει το παρελθόν και σχεδιάζει το μέλλον, χωρίς να έχει σταθερή βάση στο παρόν (τον συναντήσαμε στο Κεφάλαιο 1). Ο Μηχανικός Νους δεν είναι εχθρός· είναι ένα εργαλείο που έχει «υπερθερμανθεί» χωρίς τη σταθεροποιητική επίδραση της παρουσίας.",
            "Η πρακτική δεν προσπαθεί να σταματήσει τον Μηχανικό Νου, αλλά να τον συμπληρώσει με έναν <strong>Ανοιχτό Νου</strong>: έναν νου που παρατηρεί χωρίς να αναλύει, που αγκαλιάζει χωρίς να κρίνει, που βλέπει πέρα από τα σενάρια και αντιλαμβάνεται τις αιτίες."
          ]
        },
        {
          "title": "Η Μάσκα: Το Μπουκάλι",
          "paragraphs": [
            "Η άμυνα έχει και κοινωνική μορφή. Λέγεται <strong>μάσκα</strong> ή <strong>μασκάρισμα</strong> (masking): η καθημερινή παράσταση του να είσαι κάποιος άλλος, ώστε οι γύρω σου να νιώθουν άνετα.",
            "Είναι δουλειά, και μάλιστα βαριά. Ελέγχεις κάθε λέξη πριν βγει. Υπολογίζεις αν η αντίδρασή σου είναι «υπερβολική» ή «ανεπαρκής». Προσποιείσαι ότι ο θόρυβος δεν σε ενοχλεί. Χαμογελάς ενώ το νευρικό σου σύστημα ουρλιάζει. Η χρόνια μάσκα συνδέεται στην έρευνα με εξουθένωση, άγχος και κατάθλιψη. Όχι από αδυναμία, αλλά επειδή καμία λειτουργία δεν αντέχει να τρέχει συνέχεια.",
            "Το Ζεν έχει μια εικόνα γι' αυτό, 1.200 χρόνια παλιά. Ένας αξιωματούχος ρωτά τον δάσκαλο: αν βάλεις ένα χηνόπουλο σε ένα γυάλινο μπουκάλι και το ταΐσεις μέχρι να μεγαλώσει, πώς το βγάζεις χωρίς να σπάσεις το γυαλί και χωρίς να σκοτώσεις τη χήνα; Ο δάσκαλος δεν λύνει το πρόβλημα. Χτυπά τα χέρια του και φωνάζει το όνομά του. Ο άλλος γυρίζει αντανακλαστικά, και ακούει: «Δες, η χήνα είναι ήδη έξω.»",
            "Το μπουκάλι είναι η μορφή: το σώμα, ο κατασκευασμένος νους, οι ρόλοι, οι ταυτίσεις. Η χήνα είναι η επίγνωση, ο ανοιχτός χώρος του Κεφαλαίου 4. Και η απάντηση του δασκάλου λέει κάτι πολύ συγκεκριμένο: <strong>δεν έγινες ποτέ το μπουκάλι. Η μάσκα ήταν λειτουργία, ποτέ ταυτότητα.</strong>",
            "Μια σαφής διάκριση. Τίποτε εδώ δεν σου λέει να βγάλεις τη μάσκα εκεί έξω. Το πού και το πότε είναι δική σου απόφαση, και εξαρτάται από την ασφάλειά σου, τη δουλειά σου, τους ανθρώπους γύρω σου, πράγματα που ξέρεις μόνο εσύ. Αυτό που προτείνει η πρακτική είναι εσωτερικό: να πάψεις να πιστεύεις ότι είσαι το μπουκάλι, και να βρεις τους χώρους όπου μπορείς να το χαλαρώσεις με ασφάλεια.",
            "Και υπάρχει ένας οδηγός, σωματικός. Η μάσκα δεν φοριέται στο πρόσωπο μόνο· φοριέται στο σαγόνι, στους ώμους, στην αναπνοή που κρατιέται λίγο ψηλά. Αυτό το κόστος το μετράς. Είναι το ίδιο βαρόμετρο του Κεφαλαίου 8: πότε άρχισε να σφίγγει το σαγόνι, πότε ανέβηκε η αναπνοή. Δεν χρειάζεται να αποφασίσεις τίποτα για την ταυτότητά σου για να το προσέξεις.",
            "Δεν σπάμε το γυαλί. Χαλαρώνουμε το μπουκάλι: φτιάχνουμε τις συνθήκες ασφάλειας ώστε το σύστημα να μπορέσει να κατέβει από την άμυνα. Και εκεί, χωρίς να έχει προστεθεί τίποτα, φαίνεται αυτό που ήταν πάντα ελεύθερο."
          ],
          "actionLink": {
            "url": "/rabbithole/the-goose-is-out",
            "label": "Στην Κουνελότρυπα: Η Χήνα Είναι Έξω"
          }
        },
        {
          "title": "Η Καλοσύνη ως Έξοδος από τον Αυτόματο Πιλότο",
          "paragraphs": [
            "Η αυτοκριτική{{self_criticism}} δεν είναι η δική σου αλήθεια· είναι ένας απόηχος από λόγια, βλέμματα και προσδοκίες που δεν εκπληρώθηκαν. Η έρευνα δείχνει ότι η αυτοκριτική και η καθησύχαση του εαυτού ενεργοποιούν διαφορετικά δίκτυα στον εγκέφαλο. Η αυτοκριτική ενεργοποιεί περιοχές που σχετίζονται με τον εντοπισμό λάθους και το φρενάρισμα της συμπεριφοράς. Η καθησύχαση ενεργοποιεί περιοχές παρόμοιες με εκείνες που ενεργοποιούνται όταν δείχνουμε συμπόνια σε κάποιον άλλον: όταν μιλάς στον εαυτό σου με καλοσύνη{{kindness}}, του μιλάς όπως θα μιλούσες σε έναν φίλο.",
            "Η απαλότητα αυτής της μεθόδου είναι η στάση που χρειάζεται να κρατάς απέναντι στον εαυτό σου. Η ανάπτυξη εδώ δεν σημαίνει παραγωγικότητα, αλλά την άνθιση του μοναδικού σου δυναμικού.",
            "Θυμήσου: οι σκέψεις και οι εμπειρίες σου συμβαίνουν μέσα σε έναν ευρύτερο χώρο επίγνωσης. Μέσα σε αυτόν τον ανοιχτό χώρο, μπορείς να αναγνωρίσεις τις πραγματικές τους διαστάσεις. <strong>Μεταχειρίσου τον εαυτό σου όπως θα μεταχειριζόσουν έναν φίλο που δυσκολεύεται.{{kindness}}</strong>"
          ]
        }
      ],
      "exercise": {
        "title": "Η Μάσκα στο Σώμα",
        "steps": [
          "Πού νιώθω τη μάσκα στο σώμα: στο σαγόνι, στους ώμους, στην αναπνοή που κρατιέται λίγο ψηλά;",
          "Πότε άρχισε να σφίγγει το σαγόνι; Πότε ανέβηκε η αναπνοή;",
          "Δεν χρειάζεται να αποφασίσεις τίποτα για την ταυτότητά σου για να το προσέξεις."
        ]
      },
      "insight": "Η άμυνα δεν φτιάχνει τις σκέψεις σου, τις επιλέγει. Δεν χαμηλώνει με επιχειρήματα, αλλά με σήματα ασφάλειας και με χρόνο. Και η μάσκα ήταν πάντα λειτουργία, ποτέ ταυτότητα.",
      "reflection": "Τα δικά μου μοτίβα — πότε τείνει να «τρέχει» ο νους μου; Πότε «κλειδώνει»; Ποιες καταστάσεις το προκαλούν;"
    },
    {
      "num": 6,
      "title": "Στην Καθημερινή Ζωή",
      "sub": "Αυτορρύθμιση",
      "tag": "Ρύθμιση",
      "color": "var(--teal-dark)",
      "hex": "#1A5F6E",
      "icon": "☀",
      "summary": "Γιατί η καθημερινή πρακτική λέγεται επαφή, και πού πατάει ένας νους όταν πάψει να πατάει στις κατασκευές του. Μαζί με πρακτικά εργαλεία για θορυβώδεις χώρους, κοινωνικές στιγμές, μεταβάσεις, καταστάσεις χαμηλής ενέργειας και τους χώρους όπου ζεις.",
      "tldr": "Η καθημερινή πρακτική λέγεται επαφή: ένα λεπτό νήμα προς τα πέλματα, την ανάσα και τον χώρο, κάτω από ό,τι κάνεις. Η σκέψη συνεχίζει, αλλά παύει να είναι το πάτωμα.",
      "theorySections": [
        {
          "title": "Πού Πατάς;",
          "paragraphs": [
            "Κάθε νους χρειάζεται ένα σημείο για να πατήσει, μια βάση από την οποία αντιλαμβάνεται τον κόσμο και τον εαυτό του. Και εδώ αξίζει να ειπωθεί καθαρά: σε πολλούς νευροδιαφορετικούς ανθρώπους, αυτή η βάση έχει γίνει η ίδια η σκέψη. Τα σενάρια, οι αναλύσεις, οι εσωτερικές κατασκευές δεν είναι απλώς συνήθειες. Είναι το έδαφος όπου στέκεσαι.",
            "Υπάρχει λόγος γι' αυτό, και του αξίζει τιμή. Όταν το σώμα ζει σε συνεχή συναγερμό και ο αισθητηριακός κόσμος μοιάζει αναξιόπιστος, ο νους γίνεται το μόνο δωμάτιο που είναι ολόκληρο δικό σου, το μόνο έδαφος που μπορείς να ελέγξεις. Το να κάνεις τη σκέψη βάση σου δεν ήταν βλάβη. Ήταν η καλύτερη διαθέσιμη λύση, και για χρόνια, ίσως η μόνη.",
            "Μια βάση όμως φτιαγμένη από σκέψη έχει ένα κόστος: δεν κρατιέται μόνη της. Πρέπει να τη χτίζεις ξανά, στιγμή τη στιγμή, για να συνεχίσει να υπάρχει. Ιδού ένας λόγος που ο νους δεν σταματά ποτέ. Αν σταματήσει, το πάτωμα χάνεται. Οι φαύλοι κύκλοι του Κεφαλαίου 3, το «Αλλιώς» και το «Έπρεπε», φαίνονται τώρα από άλλη γωνία: δεν είναι απλώς κύκλοι. Είναι εργασίες θεμελίωσης σε έδαφος που δεν υπάρχει.",
            "Κάποτε αυτή η βάση στενεύει σε αυτό που ονομάζεται <strong>τούνελ πραγματικότητας</strong>{{hyperfocus}}: μια υπερεστίαση που έχει στραφεί εναντίον σου. Το τούνελ δεν είναι από μόνο του ο εχθρός· είναι η ίδια ικανότητα που σε αφήνει να βουτάς βαθιά σε ό,τι αγαπάς. Όταν όμως το αντικείμενό του είναι ένας φόβος, μια πληγή, μια εμμονή, το τούνελ γίνεται ολόκληρος ο κόσμος, και ο κόσμος γίνεται τούνελ.",
            "Και εδώ είναι το κρίσιμο: <strong>δεν μπορείς να χρησιμοποιήσεις την προσοχή για να βγεις από παγίδα φτιαγμένη από προσοχή.</strong> Η λειτουργία που κόλλησε δεν μπορεί να είναι και το σωστικό συνεργείο. Μέσα στο τούνελ, η προσοχή ήδη υπερλειτουργεί· αν της ζητήσεις να σχεδιάσει και την έξοδο, τροφοδοτείς την υπερδιέγερση. Η έξοδος περνά από τα άλλα δύο κέντρα:",
            "• <strong>Κάτω — η βαρύτητα.</strong> Η γη είναι η μόνη βάση{{gravity}} που δεν χρειάζεται ούτε κατασκευή ούτε προσοχή για να υπάρχει. Σε κρατά είτε τη σκέφτεσαι είτε όχι. Όλη η διαφορά είναι εδώ: η σκέψη είναι βάση που την κρατάς εσύ· η γη είναι βάση που σε κρατά.\n• <strong>Γύρω — η επίγνωση.</strong> Το τούνελ δεν έχει πόρτα στο βάθος, αλλά δεν έχει και τοίχους ολόγυρα. Ο χώρος δεν διακόπηκε ποτέ (Κεφάλαιο 4)· το τούνελ υπάρχει μέσα του. Μια στιγμή χωρίς αντικείμενο, ο χώρος ανάμεσα στα μάτια, το δωμάτιο γύρω από τους ήχους, και οι τοίχοι αποκαλύπτονται σύννεφα.",
            "Τίποτα εδώ δεν σου ζητά να σταματήσεις να σκέφτεσαι· είναι αδύνατο, και περιττό. Αυτό που αλλάζει είναι πού ακουμπά το βάρος. Η σκέψη συνεχίζει, αλλά παύει να είναι το πάτωμα: γίνεται καιρός πάνω από έδαφος που δεν χρειάζεται να το χτίζεις εσύ. Και ο νους, ανακουφισμένος από τη δουλειά να σε κρατά όρθιο, ελευθερώνεται να κάνει αυτό που ξέρει καλύτερα: να δημιουργεί, να προβλέπει, να παίζει."
          ]
        },
        {
          "title": "Επαφή, όχι Ενθύμηση",
          "paragraphs": [
            "Γι' αυτό η καθημερινή μορφή της πρακτικής δεν είναι «να θυμάμαι να ασκούμαι». Είναι η <strong>επαφή</strong>{{grounding}}: ένα λεπτό, ζωντανό νήμα προς τα σημεία αγκύρωσης (τα πέλματα, την ανάσα, τον χώρο ολόγυρα) που τρέχει κάτω από οτιδήποτε κάνεις. Όχι αντί για τη ζωή σου· μέσα της.",
            "Η επαφή δεν είναι κατάσταση που κατασκευάζεις, ούτε συγκέντρωση. Δεν κοστίζει τίποτα (Κεφάλαιο 4: η επίγνωση δεν κουράζεται). Μοιάζει περισσότερο με τον τρόπο που ξέρεις, χωρίς να ελέγξεις, ότι το πάτωμα βρίσκεται κάτω από τα πόδια σου.",
            "Το νήμα θα κόβεται. Δεν είναι αποτυχία, έτσι είναι σχεδιασμένο. Η στιγμή που το προσέχεις, η μικρή λάμψη «α, είχα φύγει», είναι η γέφυρα: την περνάς (πέλματα, μία εκπνοή, χώρος) και είσαι ξανά σε επαφή. Η ενθύμηση είναι μόνο η στιγμή της γέφυρας. Η επαφή είναι η χώρα όπου οδηγεί η γέφυρα, το μέρος από όπου ζεις.",
            "<strong>Δύο δευτερόλεπτα αληθινής επαφής, πολλές φορές τη μέρα.</strong> Αυτή είναι ολόκληρη η πρακτική αυτού του κεφαλαίου.",
            "Η αυτορρύθμιση είναι η ικανότητα να επαναφέρεις το νευρικό σου σύστημα από την υπερδιέγερση ή την υπολειτουργία σε κατάσταση ισορροπίας. Ξεκινά με επαφή σε τέσσερα επίπεδα:",
            "1. <strong>Επαφή με το Σώμα</strong> — Νιώθεις τη γη, το βάρος, τον άξονα.\n2. <strong>Επαφή με την Αναπνοή</strong> — Βλέπεις αν ο ρυθμός είναι γρήγορος, ρηχός ή ήρεμος.\n3. <strong>Επαφή με την Προσοχή</strong> — Βλέπεις πού έχει κολλήσει ο νους (διάσπαση ή αγκύλωση).\n4. <strong>Επαφή με τον Χώρο</strong> — Νιώθεις αν υπάρχει ανοιχτότητα και ασφάλεια."
          ]
        },
        {
          "title": "Σε θορυβώδεις χώρους (αισθητηριακή υπερφόρτωση)",
          "paragraphs": [
            "• Μείωσε τον ήχο ή άλλα ερεθίσματα, χρησιμοποίησε ένα οικείο αισθητηριακό βοήθημα (ακουστικά, ένα αντικείμενο αποφόρτισης — fidget toy), ή πήγαινε κάπου πιο ήσυχα, αν μπορείς.\n• Αν βοηθά, διάλεξε ένα αντικείμενο, μια υφή, έναν ήχο ή ένα σημείο στήριξης που αντέχεις. Η εστίαση στο σώμα είναι προαιρετική.\n• Άσε την αναπνοή χωρίς πίεση. Η διεύρυνση της επίγνωσης δεν είναι υποχρεωτική· για τις πιο πλήρεις επιλογές και για το πότε σταματάς, δες τη διαδρομή της υπερφόρτωσης στο Κεφάλαιο 8."
          ]
        },
        {
          "title": "Σε κοινωνικές στιγμές (υπερδιέγερση και κόπωση)",
          "paragraphs": [
            "• Επίλεξε ένα ουδέτερο σημείο (π.χ. ένα φυτό) ως οπτική αναφορά.\n• Νιώσε τα πόδια σταθερά. Αν νιώθεις ένταση στο σαγόνι, άφησέ την με μια εκπνοή.\n• Χρησιμοποίησε περιφερειακή όραση για να κρατήσεις την παρουσία σου."
          ]
        },
        {
          "title": "Με άγχος ή ένταση (άμεση ρύθμιση)",
          "paragraphs": [
            "• Μείωσε μια απαίτηση όπου μπορείς, και διάλεξε μια οικεία άγκυρα, αν βοηθά.\n• Πρόσεξε μία συνηθισμένη ανάσα· μετά, αν σε βολεύει, ρύθμισέ την απαλά{{slow_exhale}}, όπως στο Κεφάλαιο 2. Ή άσε την αναπνοή ήσυχη. Δεν υπάρχει στόχος δέκα αναπνοών.\n• Κινήσου, αν σου ταιριάζει, ή ξεκουράσου. Αν η πρακτική σού προσθέτει ένταση ή αποσύνδεση, σταμάτα και χρησιμοποίησε τις επιλογές του Κεφαλαίου 8 για να ξαναβρείς πού βρίσκεσαι."
          ]
        },
        {
          "title": "Όταν το σύστημα σβήνει (ήπια ενεργοποίηση)",
          "paragraphs": [
            "Ως εδώ τα εργαλεία έδειχναν προς μία κατεύθυνση: προς τα κάτω, προς την ηρεμία. Η ρύθμιση όμως είναι ροοστάτης, όχι φρένο. Το «σβήσιμο», η επίπεδη, ομιχλώδης, αποσυνδεδεμένη κατάσταση, είναι κι αυτό απορρύθμιση, και χρειάζεται την αντίθετη κίνηση: ήπια ενεργοποίηση. Όταν η φωτιά έχει σβήσει, δεν τη φυσάς δυνατά. Βάζεις προσάναμμα:",
            "• Λικνίσου απαλά. Ο ρυθμός ξυπνά το σύστημα χωρίς να το τρομάζει.\n• Βούισε στην εκπνοή. Η δόνηση είναι κίνηση από μέσα.\n• Σήκωσε το βλέμμα στον ορίζοντα ή στον ουρανό — ποτέ στον ήλιο. Το σώμα διαβάζει την απόσταση ως πρόσκληση.\n• Περπάτα αργά, νιώθοντας το σπρώξιμο κάθε πέλματος, και άφησε τον ρυθμό να ανέβει μόνος του.\n• Ζεστασιά, φως, ένα αγαπημένο τραγούδι. Μικρό, ζεστό, ρυθμικό: αυτή είναι η συνταγή.",
            "Στόχος δεν είναι να πιέσεις ενέργεια, αλλά να αφήσεις τον άνεμο να ξανασηκωθεί μόνος του."
          ],
          "interactive": "metronomos",
          "actionLink": {
            "url": "/practice/microdoses",
            "label": "Μικρο-δόσεις για κάθε άξονα"
          }
        },
        {
          "title": "Μεταβάσεις: Η Πρακτική του Κατωφλιού",
          "paragraphs": [
            "Για πολλούς νευροδιαφορετικούς, οι δυσκολότερες στιγμές της μέρας δεν είναι οι δραστηριότητες, είναι οι ραφές ανάμεσά τους: να σταματήσεις κάτι, να ξεκινήσεις κάτι άλλο. Ζητείται από το νευρικό σύστημα να αλλάξει ταχύτητα χωρίς συμπλέκτη.",
            "Κάθε πόρτα, κυριολεκτική ή όχι, μπορεί να γίνει <strong>κατώφλι</strong>. Πριν περάσεις: νιώσε τα πέλματα, μία μακρύτερη εκπνοή, πρόσεξε τον χώρο του δωματίου όπου μπαίνεις. Τρία δευτερόλεπτα. Το σύστημα παίρνει αυτό που σπάνια παίρνει, ένα όριο σημαδεμένο, όχι μουτζουρωμένο. Το κλείσιμο του φορητού υπολογιστή, το τέλος μιας κλήσης, η εξώπορτα που κλείνει πίσω σου: όλα κατώφλια, όλα προσκλήσεις σε επαφή."
          ]
        },
        {
          "title": "Χτίζοντας το Λιμάνι",
          "paragraphs": [
            "Η αυτορρύθμιση δεν είναι μόνο ό,τι κάνεις τη στιγμή· είναι και οι συνθήκες που στήνεις πριν από αυτήν. Ένα σκάφος κρατιέται πλεύσιμο ευκολότερα σε λιμάνι παρά σε ανοιχτή θάλασσα.",
            "Το φως, ο ήχος και οι υφές μετράνε περισσότερο απ' όσο σου έμαθαν να παραδέχεσαι. Το να τα ρυθμίζεις είναι ρύθμιση, όχι ιδιοτροπία. Και μετά από κάθε κοινωνικό πέλαγος, σχεδίασε <strong>λιμάνι αποσυμπίεσης</strong>: μισή ώρα γνωστή, ήσυχη, χωρίς απαιτήσεις. Δεν είναι αποφυγή, ούτε πολυτέλεια. Είναι συντήρηση του σκάφους."
          ]
        }
      ],
      "exercise": {
        "title": "Το Κατώφλι",
        "steps": [
          "Πριν περάσεις μια πόρτα, κυριολεκτική ή όχι, νιώσε τα πέλματα.",
          "Άφησε μία μακρύτερη εκπνοή.",
          "Πρόσεξε τον χώρο του δωματίου όπου μπαίνεις.",
          "Τρία δευτερόλεπτα. Μετά περνάς."
        ]
      },
      "insight": "Η επαφή είναι η βάση. Η γη σε κρατά χωρίς προσπάθειά σου, ο ουρανός ανοίγει χωρίς κατασκευή σου. Μπορείς να πατήσεις στο αληθινό, και να αφήσεις τη σκέψη να είναι καιρός, όχι πάτωμα.",
      "reflection": "Ποια είναι τα δικά μου κατώφλια μέσα στη μέρα; Πού θα μπορούσα να προσθέσω τρία δευτερόλεπτα;"
    },
    {
      "num": 7,
      "title": "Ο Νέος Οδηγός",
      "sub": "Αποφυγή και Αναβολή",
      "tag": "Εκκίνηση",
      "color": "var(--teal-med)",
      "hex": "#2E8B9A",
      "icon": "🧭",
      "summary": "Όταν η απόσταση ανάμεσα στην απόφαση και στην πράξη γίνεται άβυσσος: πώς κινείσαι με το σώμα, χωρίς να περιμένεις να το θες.",
      "tldr": "Δεν περιμένεις το «θέλω». Νιώθεις τη βαρύτητα, αφήνεις μια ήσυχη εκπνοή, βλέπεις τον χώρο και κάνεις ένα βήμα. Κρατάς την πράξη, αφήνεις την έκβαση.",
      "theorySections": [
        {
          "title": "Αν Έχεις Κολλήσει Τώρα",
          "paragraphs": [
            "Ξεκίνα από εδώ· η εξήγηση μπορεί να περιμένει. Η Κάρτα της Τσέπης του Κεφαλαίου 8 είναι για μέσα στο κύμα. Αυτή είναι για όταν δεν μπορείς να ξεκινήσεις:\n<strong>ΒΑΡΥΤΗΤΑ — ΑΝΑΠΝΟΗ — ΧΩΡΟΣ — ΕΝΑ ΒΗΜΑ</strong>",
            "1. Βαρύτητα: νιώσε το βάρος σου, τον άξονα, το έδαφος{{gravity}}. Άφησε την ένταση. Μείνε στο τώρα, χωρίς να του προσθέτεις ή να του αφαιρείς τίποτα — αυτό είναι το σημείο μηδέν.\n2. Αναπνοή: μία ήσυχη ανάσα, με αργή εκπνοή{{slow_exhale}}.\n3. Χώρος: δες τον χώρο μέσα στον οποίο θα κινηθείς.\n4. Ένα βήμα: η κίνηση ξεκινά απαλά από την κοιλιά και τη λεκάνη, και τα άκρα ακολουθούν. Μία κίνηση τη φορά· αυτό που θες να κάνεις μένει στην άκρη του μυαλού.",
            "Αν νιώσεις να φεύγεις ή να μουδιάζεις, σταμάτα και γύρνα στο βάρος σου και στο έδαφος. Κι αυτό είναι μέρος της άσκησης, όχι αποτυχία."
          ]
        },
        {
          "title": "Αν Δεν Νιώθεις το Σώμα",
          "paragraphs": [
            "Με δυσκολία στην αίσθηση του σώματος, με αποσύνδεση, πόνο ή κόπωση, το «νιώσε το βάρος» μπορεί να μη βρει πού να πατήσει. Δεν σου λείπει κάτι· άλλαξε πόρτα:\n• Το ύφασμα στο δέρμα, ο αέρας στα χέρια.\n• Ο πιο μακρινός ήχος και ο πιο κοντινός.\n• Το βλέμμα από το μακρινό σημείο του δωματίου στο κοντινό.",
            "Αρκεί ένα σημείο επαφής. Κι αν ούτε αυτό έρχεται, το ίδιο το «δεν νιώθω τίποτα» είναι παρατήρηση, και φτάνει για να σταθείς."
          ]
        },
        {
          "title": "Ο Παλιός Οδηγός",
          "paragraphs": [
            "Κάθε πράξη χρειάζεται κάποιον να πει «τώρα». Για πολλούς από εμάς αυτός ο οδηγός ήταν η <strong>πίεση και η αγωνία</strong>. Αν είναι ο μόνος που γνωρίζεις, ξεκινάς μόνο όταν εμφανιστεί, και εμφανίζεται την τελευταία στιγμή, με την προθεσμία πάνω στο κεφάλι. Η αναβολή δεν είναι τεμπελιά: είναι αναμονή του μόνου οδηγού που ξέρεις.",
            "Και δεν φέρνει μόνο πίεση. Φέρνει το παρελθόν: παλιές απορρίψεις, παλιούς φόβους, την πίεση να λειτουργήσεις «φυσιολογικά». Δούλευε όμως, γι' αυτό δεν τον διώχνεις με μια απόφαση· τον αντικαθιστάς σιγά σιγά."
          ]
        },
        {
          "title": "Το Βουνό",
          "paragraphs": [
            "Συχνά η ίδια η πράξη είναι λιγότερο δύσκολη απ' όσο φαίνεται: να σηκωθείς, να ανοίξεις τη βρύση, να πάρεις ένα τηλέφωνο. Δύσκολο γίνεται το βάρος που της προσθέτει ο μηχανικός νους{{mechanical_mind}}: «θα πάρει ώρα», «κι αν δεν βγει όπως πρέπει». Κάθε τέτοια σκέψη προσπαθεί να ελέγξει την έκβαση πριν από την πράξη, ώσπου το πράγμα γίνεται βουνό. Η αναβολή ανακουφίζει για λίγο, και γι' αυτό επαναλαμβάνεται.",
            "Δεν παλεύεις την άρνηση· απλώς δεν της δίνεις υλικό, κρατώντας την προσοχή σε αυτό που κάνεις τώρα."
          ]
        },
        {
          "title": "Επιθυμία, Πρόθεση, Θέληση",
          "paragraphs": [
            "• <strong>Επιθυμία</strong>: στραμμένη στο αποτέλεσμα, ζει στη διάθεση, και εκείνη τη στιγμή μπορεί να λείπει. Τη νιώθεις ψηλά, στο στήθος και στο κεφάλι.\n• <strong>Πρόθεση</strong>: η κατεύθυνση που διάλεξες. Μένει στην άκρη του μυαλού και σε προσανατολίζει, χωρίς να σε παραλύει.\n• <strong>Θέληση της πράξης</strong>: όχι ζόρι. Η δύναμη είναι του σώματος, η ζωτική του ενέργεια, και την κατευθύνεις απαλά με την πρόθεση. Τη νιώθεις χαμηλά, στην κοιλιά.",
            "Τη διάθεση και τις σκέψεις μπορεί να μην τις ελέγχεις. Το σώμα, τις περισσότερες φορές, το κινείς· κι όταν ούτε αυτό κινείται, μένει σημείο επαφής. Κρατάς την πράξη και αφήνεις την έκβαση — την έκβαση, όχι την πράξη."
          ]
        },
        {
          "title": "Ο Νέος Οδηγός",
          "paragraphs": [
            "Ο νέος οδηγός είναι η <strong>ενσυνειδητότητα</strong>. Δεν σε σπρώχνει και δεν σε τρομάζει· είναι διαθέσιμη τώρα, χωρίς να σε κάψει. Ζει στο σημείο μηδέν, γι' αυτό η πράξη δεν κουβαλά την ετυμηγορία των προηγούμενων φορών: τη συναντάς καινούργια.",
            "Η παρουσία μοιράζεται σε σώμα, αναπνοή, σκέψεις και χώρο, και κανένα δεν παίρνει το τιμόνι. Ο νέος οδηγός σού φέρεται όπως θα στεκόσουν δίπλα σε ένα παιδί νευροδιαφορετικό που μαθαίνει: χωρίς πίεση, χωρίς κατάκριση, χωρίς βιασύνη{{kindness}}."
          ]
        },
        {
          "title": "Παιχνίδι και Εξάσκηση",
          "paragraphs": [
            "Η αποφυγή τρέφεται από το διακύβευμα: κάθε πράξη μοιάζει με εξέταση. Το παιχνίδι το αφαιρεί· δεν δοκιμάζεσαι, δοκιμάζεις. Η εξάσκηση προσθέτει το άλλο μισό: καμία προσπάθεια δεν είναι ετυμηγορία. Χωρίς βιασύνη σημαίνει χωρίς ψυχική αγωνία, όχι αργά.",
            "Τα φρένα μένουν. Η αποφυγή ενός χώρου που σε κατακλύζει αισθητηριακά, ή κάποιου πράγματος που ξυπνά τραύμα{{trauma}}, είναι προστασία. Όταν αυτό που αναβάλλεις αγγίζει κάτι βαρύ, πας λίγο λίγο, όσο αντέχεις άνετα."
          ]
        },
        {
          "title": "Πότε Δεν Είναι Αποφυγή",
          "paragraphs": [
            "Για πολλούς νευροδιαφορετικούς η δυσκολία της εκκίνησης έχει και νευρολογική βάση:\n• <strong>Αποφυγή</strong>: το σκέφτεσαι και νιώθεις βάρος, φόβο, ντροπή.\n• <strong>Εκτελεστική δυσλειτουργία</strong>: το θέλεις, δεν νιώθεις αντίσταση, και απλώς δεν κινείσαι. Η απαλότητα βοηθά, αλλά χρειάζεται και κάτι από έξω.\n• Συχνά και τα δύο: δουλεύεις τις δύο στρώσεις μαζί.",
            "Εξωτερικά στηρίγματα, το Λιμάνι του Κεφαλαίου 6 εφαρμοσμένο στην εκκίνηση: χρονόμετρο πέντε λεπτών, λίστα με τρία μόνο βήματα, κάποιος δίπλα σου που κάνει κι αυτός τη δουλειά του (body doubling), υπενθύμιση στο τηλέφωνο, ησυχότερο περιβάλλον.",
            "Αν η αναβολή σού κοστίζει δουλειά, σχέσεις ή υγεία, ή συνυπάρχει με κατάθλιψη, ενεργό τραύμα ή ουσίες, μίλησε με έναν θεραπευτή ή κάποιον εξειδικευμένο στη νευροδιαφορετικότητα. Δεν είναι αποτυχία της πρακτικής."
          ]
        },
        {
          "title": "Γιατί Αλλάζει με τον Καιρό",
          "paragraphs": [
            "Όταν κάθε ξεκίνημα συνοδεύεται από πίεση και αυτοκριτική{{self_criticism}}, η πράξη συνδέεται με απειλή και ο νους μαθαίνει να την αποφεύγει. Η έρευνα για το στρες δείχνει επίσης ότι η πίεση δυσκολεύει τη λειτουργία του προμετωπιαίου φλοιού, εκεί όπου γίνεται ο σχεδιασμός και η εκκίνηση. Όταν κάνεις τα πράγματα σωματικά, με την προσοχή στη στιγμή και όχι στο αποτέλεσμα, η πράξη σταματά σιγά σιγά να συνδέεται με απειλή, αυτό που έχει καταγραφεί αλλάζει, και η άρνηση χαλαρώνει. Και η έρευνα δείχνει ότι η αυτοσυγχώρεση για μια αναβολή μειώνει την επόμενη: η απαλότητα δεν είναι πολυτέλεια.",
            "Η παράδοση της śamatha περιγράφει κάτι παρόμοιο στα εννέα στάδιά της: η προσπάθεια μικραίνει, όχι επειδή πιέζεις περισσότερο, αλλά επειδή η αντίσταση λιγοστεύει. Είναι παράλληλο, όχι απόδειξη, και πορεία χρόνων. Αρχίζει όμως από το ίδιο σημείο: το σώμα, τώρα.",
            "Τίποτα από αυτά δεν αλλάζει το πώς είναι φτιαγμένος ο εγκέφαλός σου. Η μέθοδος δεν θεραπεύει την αποφυγή· την αγκαλιάζει και τη στηρίζει. Γιατί δουλεύει από κάτω προς τα πάνω, το εξηγεί το Κεφάλαιο 11."
          ]
        }
      ],
      "exercise": {
        "title": "Μεγάλος Στόχος: Πληροφορίες, όχι Σενάρια",
        "steps": [
          "Μία φορά, κατέγραψε τι περιλαμβάνει: τι χρειάζεται, με ποια σειρά, ποιον ρωτάς.",
          "Πληροφορίες, όχι σενάρια: όχι «πώς θα νιώσω», αλλά «τι υπάρχει».",
          "Βάλε τον χάρτη στην άκρη του μυαλού.",
          "Κάνε μόνο το επόμενο βήμα, με την κάρτα: βαρύτητα, αναπνοή, χώρος, ένα βήμα. Για ένα δίπλωμα: πρώτα πας στον δάσκαλο."
        ]
      },
      "insight": "Στη θέση του επείγοντος και του πανικού βάζεις το σώμα και την ενέργειά του, την αναπνοή και την πρόθεσή σου. Κρατάς την πράξη, αφήνεις την έκβαση, και κινείσαι ένα βήμα τη φορά. Την αποφυγή τη δουλεύεις με απαλότητα· την εκτελεστική δυσλειτουργία τη στηρίζεις και με εργαλεία έξω από σένα.",
      "reflection": "Φέρε στον νου κάτι που αναβάλλεις. Δύσκολη είναι η ίδια η πράξη ή το βουνό που έχτισε γύρω της ο νους; Είναι αποφυγή ή εκτελεστική δυσλειτουργία, και πώς το καταλαβαίνεις από το σώμα; Ποιο θα ήταν το πρώτο μικρό βήμα του σώματος, χωρίς να περιμένεις να το θες;"
    },
    {
      "num": 8,
      "title": "Όταν το Κύμα Ανεβαίνει",
      "sub": "Άγχος, Υπερφόρτωση",
      "tag": "Στήριξη",
      "color": "var(--terra)",
      "hex": "#C07050",
      "icon": "🌊",
      "summary": "Δύο διαδρομές για να διαλέξεις, όταν ανεβαίνει το άγχος ή όταν τα ερεθίσματα γίνονται πάρα πολλά. Μπορεί να μπλέκονται· δεν χρειάζεται να αναγνωρίσεις την κατάσταση τέλεια. Ξεκίνα από ό,τι κάνει αυτή τη στιγμή πιο δύσκολη, και μείωσε όσες απαιτήσεις μπορείς. Η Κάρτα της Τσέπης στο τέλος είναι μια σύντομη υπενθύμιση, όχι σειρά βημάτων που πρέπει να ολοκληρώσεις.",
      "tldr": "Πρώτα, λιγότερο φορτίο. Μετά μία άγκυρα και μια επιλογή: παρατήρησε την αναπνοή και μετά ρύθμισέ την απαλά, ή άσε την ήσυχη· το άνοιγμα είναι προαιρετικό. Σταμάτα ό,τι προσθέτει ένταση.",
      "theorySections": [
        {
          "title": "Πρώτα: Λιγότερο Φορτίο",
          "paragraphs": [
            "Πριν στραφείς προς τα μέσα, ρώτα αν κάτι έξω από σένα χρειάζεται να αλλάξει. Μπορεί να χαμηλώσει ο ήχος; Μπορεί να σταματήσει για λίγο η οθόνη ή η κουβέντα; Θα μπορούσες να πας κάπου πιο ήσυχα, να χρησιμοποιήσεις ένα οικείο αισθητηριακό βοήθημα, ή να ζητήσεις από κάποιον να σου δώσει χώρο;",
            "Αν δεν μπορείς να φύγεις, διάλεξε όποια μικρή μείωση υπάρχει. Δεν χρωστάς στο δωμάτιο ακινησία, βλέμμα στα μάτια ή εξηγήσεις όσο δυσκολεύεσαι. Μπορείς να έχεις έτοιμο ένα μήνυμα, ή να ζητήσεις από κάποιον να σε βοηθήσει με το επόμενο πρακτικό βήμα.",
            "Η άσκηση δεν κάνει ακίνδυνη μια κατάσταση που σε βλάπτει. Αν κινδυνεύεις άμεσα, ή έχεις σοβαρά ή άγνωστα σωματικά συμπτώματα, ζήτησε επείγουσα βοήθεια αντί να υποθέσεις ότι είναι άγχος ή υπερφόρτωση."
          ]
        },
        {
          "title": "Το Βαρόμετρο: Πριν από την Καταιγίδα",
          "paragraphs": [
            "Μπορεί να προσέξεις ένα σαγόνι που σφίγγει, μια αλλαγή στην αναπνοή, ενόχληση από τους ήχους, ή την ίδια πρόταση διαβασμένη τρεις φορές. Τα δικά σου σημάδια μπορεί να είναι άλλα. Κάποιες φορές δεν υπάρχει προειδοποίηση που να την αναγνωρίζεις, παρά μόνο μετά.",
            "Αν πιάσεις ένα πρώτο σημάδι, άφησέ το να σου δώσει την άδεια να σταματήσεις ή να αλλάξεις κάτι. Δεν υπάρχει υπόσχεση ότι, αν το προσέξεις νωρίς, θα σταματήσει το κύμα, και αν σου ξεφύγει ένα σημάδι, δεν είναι αποτυχία. Μάθε το <strong>βαρόμετρό</strong>{{interoception}} σου με περιέργεια, όχι με επιτήρηση."
          ]
        },
        {
          "title": "Διαδρομή 1 — Όταν Ανεβαίνει το Άγχος",
          "paragraphs": [
            "1. <strong>Βρες μία άγκυρα, αν βοηθά.</strong> Πρόσεξε ένα σημείο στήριξης ή κάτι οικείο κοντά σου. Αν οι αισθήσεις του σώματος δυναμώνουν το άγχος, πήγαινε σε ένα εξωτερικό αντικείμενο ή σε έναν ήχο που αντέχεις. Δεν χρειάζεται να ψάξεις κάθε ένταση. 2. <strong>Διάλεξε τι θα κάνεις με την αναπνοή.</strong> Πρόσεξε μία συνηθισμένη ανάσα χωρίς να την αλλάξεις. Μετά, αν σε βολεύει, ρύθμισέ την απαλά: μια άνετη εισπνοή στα τέσσερα και εκπνοή στα έξι{{slow_exhale}}, χωρίς παύση. Μπορείς και να την αφήσεις εντελώς ήσυχη. Από τη μύτη ή από το στόμα, όπως διαλέξεις. Μίκρυνε το μέτρημα ή σταμάτα όποτε θέλεις· μην πιέζεις την αναπνοή· στη μακριά εκπνοή η κοιλιά μαζεύεται απαλά, χωρίς ζόρισμα. Δεν υπάρχει αριθμός αναπνοών να τελειώσεις. Αν νιώσεις ζάλη, ότι σου λείπει αέρας ή περισσότερο άγχος, άφησε την αναπνοή στον εαυτό της και άλλαξε άγκυρα ή σταμάτα. 3. <strong>Γύρνα χωρίς καβγά.</strong> Αν ένα σενάριο σε τραβά συνέχεια, μια λέξη όπως «Ανησυχία»{{labeling}} μπορεί να σε βοηθήσει να γυρίσεις στην άγκυρά σου. Η ταμπέλα είναι προαιρετική. Μπορείς να αφήσεις την εξήγηση για αργότερα, χωρίς να αρνείσαι ότι μπορεί να υπάρχει ένα πραγματικό πρόβλημα να το φροντίσεις. 4. <strong>Διάλεξε μία επόμενη στήριξη.</strong> Μείνε με την άγκυρα, κινήσου με έναν οικείο τρόπο, μείωσε μια ακόμα απαίτηση, ή μίλησε με κάποιον. Αν μια λίγο πιο ανοιχτή ματιά σε βοηθά, μπορείς να τη δοκιμάσεις για λίγο. Το άνοιγμα της επίγνωσης δεν είναι το υποχρεωτικό τέλος αυτής της διαδρομής.",
            "Μπορείς να σταματήσεις μετά από οποιοδήποτε βήμα. Αν το άγχος συνεχίζει, δεν σημαίνει ότι έκανες λάθος τα βήματα."
          ]
        },
        {
          "title": "Διαδρομή 2 — Όταν τα Ερεθίσματα Είναι Πάρα Πολλά",
          "paragraphs": [
            "1. <strong>Μείωσε τα ερεθίσματα πριν ζητήσεις από τον εαυτό σου να χωρέσει περισσότερα.</strong> Χαμήλωσε τον ήχο ή το φως όπου μπορείς, σταμάτα για λίγο τις απαιτήσεις που έρχονται, χρησιμοποίησε ένα οικείο αισθητηριακό βοήθημα, ή φύγε για κάπου με λιγότερες απαιτήσεις. Ζήτησε βοήθεια γι' αυτή την αλλαγή, αν τη θέλεις. 2. <strong>Κάνε την πρακτική μικρότερη.</strong> Διάλεξε ένα σημείο που αντέχεις: ένα αντικείμενο, την καρέκλα, μια οικεία υφή ή έναν ήχο που σηκώνεις. Αν καμία άγκυρα δεν βοηθά, σταμάτα να προσθέτεις οδηγίες. Η ξεκούραση ή η στήριξη από έναν άνθρωπο μπορεί να βοηθήσει περισσότερο από μια ακόμα άσκηση. 3. <strong>Άσε την αναπνοή χωρίς πίεση.</strong> Δεν χρειάζεσαι μέτρημα, μακριά εκπνοή ή προσοχή μέσα στο σώμα. Αν σε βοηθά να προσέξεις μία συνηθισμένη ανάσα, μπορείς να το κάνεις. Αλλιώς, μείνε στην εξωτερική άγκυρα ή στο πρακτικό έργο της μείωσης των ερεθισμάτων. 4. <strong>Άφησε το λιγότερο να είναι αρκετό.</strong> Κράτα το πεδίο στενό, αν αυτό σου ζητά λιγότερα. Δεν χρειάζεται να ανοίξεις την περιφερειακή όραση{{peripheral_vision}}, να δεχτείς κάθε ήχο ή να φανταστείς ότι χωράς όλο το δωμάτιο. Αν τα ερεθίσματα έχουν λιγοστέψει και ένα μικρό άνοιγμα σού ταιριάζει αληθινά, μένει επιλογή, όχι στόχος.",
            "Το άγχος και η υπερφόρτωση μπορεί να έρθουν μαζί. Μπορείς να περνάς από τη μία διαδρομή στην άλλη, ή να μη χρησιμοποιήσεις καμία. Η μείωση των ερεθισμάτων δεν είναι αποφυγή της πρακτικής· είναι απάντηση στις συνθήκες όπου βρίσκεσαι."
          ]
        },
        {
          "title": "Αν Όλα Μοιάζουν Μακρινά, Αναληθινά ή Γίνονται Πιο Πολλά",
          "paragraphs": [
            "Σταμάτα την άσκηση, μαζί με κάθε διεύρυνση και κάθε μέτρημα της αναπνοής. Αν τα μάτια είναι κλειστά, μπορείς να τα ανοίξεις. Αν το βλέμμα σε ενοχλεί ή δεν είναι διαθέσιμο, πήγαινε σε μια άλλη οικεία αίσθηση. Κοίτα ή άγγιξε κάτι κοντά σου, αν σου κάνει καλό, και θύμισε στον εαυτό σου πού βρίσκεσαι, από μέσα σου ή δυνατά.",
            "Δεν χρειάζεται να νιώσεις τα πέλματα ή να πιέσεις επαφή με ένα σώμα μουδιασμένο ή πονεμένο. Μείωσε τις απαιτήσεις, ξεκουράσου, ή ζήτησε από κάποιον που εμπιστεύεσαι τη στήριξη που διαλέγεις εσύ. Δεν χρειάζεται να ξαναρχίσεις. Αν η δυσφορία είναι έντονη, επιμένει ή ξαναγυρίζει, ζήτησε κατάλληλη επαγγελματική στήριξη αντί να παρατείνεις την άσκηση."
          ]
        },
        {
          "title": "Τι να Μην Απαιτείς από τον Εαυτό σου",
          "paragraphs": [
            "• <strong>Καμία τέλεια εξήγηση μέσα στο κύμα.</strong> Η χρήσιμη σκέψη και οι πρακτικές αποφάσεις είναι ευπρόσδεκτες· η ανάκριση του εαυτού σου μπορεί να περιμένει.\n• <strong>Καμία βεβιασμένη βαθιά εισπνοή, μακριά εκπνοή ή παύση, κανένα μέτρημα να ολοκληρώσεις.</strong> Η συνηθισμένη αναπνοή είναι πάντα επιλογή.\n• <strong>Καμία ακινησία ή καταπίεση των οικείων αυτορρυθμιστικών κινήσεων (stims).</strong>{{movement_vs_breathwork}} Κινήσου όπως ταιριάζει στο σώμα σου και στον χώρο, ή μείνε ακίνητος/η αν το προτιμάς.\n• <strong>Κανένα άνοιγμα της επίγνωσης ως απόδειξη προόδου.</strong> Μία άγκυρα, λιγότερες απαιτήσεις ή καμία άσκηση μπορεί να ταιριάζουν καλύτερα.\n• <strong>Καμία ηρεμία ως απόδειξη επιτυχίας.</strong> Το να διαλέξεις στήριξη μετράει, ακόμα κι όσο το κύμα είναι εδώ."
          ]
        },
        {
          "title": "Μετά το Κύμα",
          "paragraphs": [
            "Όταν οι απαιτήσεις χαλαρώσουν, ρώτα τι χρειάζεσαι τώρα. Νερό, φαγητό, ξεκούραση ή ησυχία μπορεί να βοηθήσουν. Το ίδιο και η συντροφιά, η απόσταση από μια δύσκολη κατάσταση, ή βοήθεια με ό,τι έμεινε μισό. Δεν υπάρχει σταθερό πρόγραμμα ανάκαμψης.",
            "Αν έρθει το «γιατί το άφησα να ξανασυμβεί;», αναγνώρισε το γνωστό «Έπρεπε». Δεν απέτυχες σε εξέταση{{kindness}}. Ο αναστοχασμός μπορεί να περιμένει ώσπου να τον θέλεις και να έχεις χώρο γι' αυτόν.",
            "Αν κάποιος πληγώθηκε, η επανόρθωση μπορεί να έρθει όταν μπορείς. Μπορεί να πεις: «Ήμουν υπερφορτωμένος/η. Συγγνώμη που μίλησα απότομα. Μπορούμε να το ξαναπιάσουμε αργότερα;» Η υπερφόρτωση μπορεί να εξηγεί μια αντίδραση, χωρίς να σβήνει το αποτύπωμά της. Εσύ διαλέγεις τι θα πεις για σένα.",
            "Όταν είσαι έτοιμος/η, σημείωσε ένα πράγμα που βοήθησε ή μία απαίτηση που θα ήθελες να αλλάξει την επόμενη φορά. Το λιμάνι μετράει όσο και το σκάφος."
          ]
        },
        {
          "title": "Η Κάρτα της Τσέπης",
          "paragraphs": [
            "Μέσα στο κύμα, οι παράγραφοι μπορεί να είναι πολλές. Κράτα αυτή την υπενθύμιση κοντά σου. Είναι επιλογές, όχι τέσσερα καθήκοντα να τελειώσεις.",
            "<strong>ΛΙΓΟΤΕΡΑ ΕΡΕΘΙΣΜΑΤΑ — ΜΙΑ ΑΓΚΥΡΑ — ΔΙΑΛΕΞΕ — ΣΤΑΜΑΤΑ</strong>",
            "<strong>ΛΙΓΟΤΕΡΑ ΕΡΕΘΙΣΜΑΤΑ</strong> · Χαμήλωσε ήχο ή φως, σταμάτα για λίγο τις απαιτήσεις, ή πήγαινε κάπου πιο ήσυχα, αν μπορείς. Ζήτησε βοήθεια, αν θέλεις.",
            "<strong>ΜΙΑ ΑΓΚΥΡΑ</strong> · Ένα οικείο αντικείμενο, μια υφή, ένας ήχος ή ένα σημείο στήριξης. Η εστίαση στο σώμα είναι προαιρετική. Η κίνηση και τα stims επιτρέπονται.",
            "<strong>ΔΙΑΛΕΞΕ</strong> · Μείνε σε ένα πράγμα. Πρόσεξε μία συνηθισμένη ανάσα· μετά, αν σε βολεύει, ρύθμισέ την απαλά: άνετα μέσα στα 4, έξω στα 6, χωρίς παύση. Ή άσε την αναπνοή ήσυχη· μίκρυνε ή άφησε το μέτρημα. Και μια πιο ανοιχτή ματιά είναι προαιρετική. Μπορείς να παραλείψεις και τα δύο.",
            "<strong>ΣΤΑΜΑΤΑ</strong> · Αν νιώσεις πιο υπερφορτωμένος/η, ζάλη, ότι σου λείπει αέρας, απόσταση ή ότι τίποτα δεν μοιάζει αληθινό: σταμάτα την άσκηση και κάθε μέτρημα. Άνοιξε τα μάτια, αν βοηθά· πήγαινε σε μια οικεία αίσθηση και θύμισε στον εαυτό σου πού βρίσκεσαι. Μείωσε τις απαιτήσεις ή ζήτησε στήριξη. Δεν χρειάζεται να ξαναρχίσεις.",
            "Κανένα καθήκον να τελειώσεις. Καμία ηρεμία να αποδείξεις. Άμεσος κίνδυνος ή σοβαρά ή άγνωστα συμπτώματα: ζήτησε επείγουσα βοήθεια, όχι άλλη άσκηση.",
            "Για μια στιγμή μέσα στη μέρα, υπάρχει το Φύλλο Εργασίας του Κεφαλαίου 9. Για μια συνηθισμένη στιγμή πρακτικής, τα Τέσσερα Στάδια του Κεφαλαίου 10. Κανένα από τα δύο δεν είναι υποχρέωση αμέσως μετά το κύμα."
          ],
          "actionLink": {
            "url": "/rabbithole/lute-string",
            "label": "Στην Κουνελότρυπα: Η Χορδή του Λαούτου"
          }
        }
      ],
      "exercise": {
        "title": "Η Κάρτα της Τσέπης",
        "steps": [
          "Λιγότερα ερεθίσματα: Χαμήλωσε ήχο ή φως, σταμάτα για λίγο τις απαιτήσεις, ή πήγαινε κάπου πιο ήσυχα, αν μπορείς. Ζήτησε βοήθεια, αν θέλεις.",
          "Μία άγκυρα: Ένα οικείο αντικείμενο, μια υφή, ένας ήχος ή ένα σημείο στήριξης. Η εστίαση στο σώμα είναι προαιρετική. Η κίνηση και τα stims επιτρέπονται.",
          "Διάλεξε: Μείνε σε ένα πράγμα. Πρόσεξε μία συνηθισμένη ανάσα· μετά, αν σε βολεύει, ρύθμισέ την απαλά: άνετα μέσα στα 4, έξω στα 6, χωρίς παύση. Ή άσε την αναπνοή ήσυχη· μίκρυνε ή άφησε το μέτρημα. Και μια πιο ανοιχτή ματιά είναι προαιρετική. Μπορείς να παραλείψεις και τα δύο.",
          "Σταμάτα: Αν νιώσεις πιο υπερφορτωμένος/η, ζάλη, ότι σου λείπει αέρας, απόσταση ή ότι τίποτα δεν μοιάζει αληθινό: σταμάτα την άσκηση και κάθε μέτρημα. Άνοιξε τα μάτια, αν βοηθά· πήγαινε σε μια οικεία αίσθηση και θύμισε στον εαυτό σου πού βρίσκεσαι. Μείωσε τις απαιτήσεις ή ζήτησε στήριξη. Δεν χρειάζεται να ξαναρχίσεις."
        ]
      },
      "insight": "Το κύμα είναι καιρός, όχι ετυμηγορία. Μείωσε ό,τι μπορείς, διάλεξε ό,τι βοηθά, και σταμάτα ό,τι προσθέτει ένταση. Και το λιμάνι ανήκει στην πρακτική.",
      "reflection": "Τι σημάδια πρόσεξα, αν πρόσεξα κάποια; Ποια αλλαγή στο περιβάλλον ή ποιο είδος στήριξης θα ήθελα να έχω διαθέσιμο την επόμενη φορά;"
    },
    {
      "num": 9,
      "title": "Φύλλο Εργασίας της Παρουσίας",
      "sub": "Η Πρακτική της Παρουσίας",
      "tag": "Εφαρμογή",
      "color": "var(--teal-dark)",
      "hex": "#1A5F6E",
      "icon": "📋",
      "summary": "Ένα φύλλο μιας σελίδας που μπορείς να συμπληρώνεις. Είναι η σύντομη εκδοχή της πρακτικής, για μέσα στη μέρα. Η πιο αναλυτική, βήμα-βήμα εκδοχή είναι το Κεφάλαιο 10· η εκδοχή για μέσα στο κύμα είναι η Κάρτα της Τσέπης (Κεφ. 8).",
      "tldr": "Η σύντομη εκδοχή της πρακτικής, για μέσα στη μέρα: τέσσερα κέντρα, τέσσερις ερωτήσεις. Δεν χρειάζεται να τα κάνεις όλα· ένα, καλά, αρκεί.",
      "theorySections": [
        {
          "title": "Πώς να το Χρησιμοποιήσεις",
          "paragraphs": [
            "<strong>Στόχος:</strong> να επιστρέφεις στο «τώρα» σε λίγα δευτερόλεπτα. Κάν' τα με σειρά ή διάλεξε αυτό που χρειάζεσαι."
          ]
        },
        {
          "title": "1. Σώμα / Βάση",
          "paragraphs": [
            "• <strong>Παρατήρηση:</strong> Στέκομαι ή κάθομαι. Νιώθω το βάρος μου. Παρατηρώ εντάσεις (π.χ. σαγόνι).\n• <strong>Εργαλείο:</strong> Νιώθω τον άξονα: από τα πέλματα, μέσα από τη σπονδυλική, ως την κορυφή του κεφαλιού. Χαλαρώνω σαγόνι και ώμους{{grounding}}.",
            "<strong>Τι ένιωσα στο σώμα μου τώρα;</strong>"
          ]
        },
        {
          "title": "2. Αναπνοή / Ρυθμός",
          "paragraphs": [
            "• <strong>Παρατήρηση:</strong> Πώς είναι η αναπνοή μου; Γρήγορη, ρηχή, σφιγμένη;\n• <strong>Επιλογή:</strong> Προσέχω μια συνηθισμένη ανάσα χωρίς να την αλλάξω· μετά, αν με βολεύει, τη ρυθμίζω απαλά, όπως στο Κεφάλαιο 2. Ή την αφήνω ήσυχη. Καμία σφιγμένη παύση, καμία βεβιασμένη κίνηση της κοιλιάς, κανένα μέτρημα να τελειώσω.",
            "<strong>Ήταν η αναπνοή χρήσιμη άγκυρα, ή διάλεξα άλλη;</strong>"
          ]
        },
        {
          "title": "3. Προσοχή / Σταθεροποίηση",
          "paragraphs": [
            "• <strong>Παρατήρηση:</strong> Πού είναι η προσοχή μου; Τρέχει; Κολλάει κάπου;\n• <strong>Εργαλείο:</strong> Επιστρέφω σε σταθερό σημείο. Ετικετοποιώ τη σκέψη{{labeling}} και επιστρέφω.",
            "<strong>Πού ήταν η προσοχή μου;</strong>"
          ]
        },
        {
          "title": "4. Χώρος / Επέκταση",
          "paragraphs": [
            "• <strong>Παρατήρηση:</strong> Νιώθω παγιδευμένος/η; Η προσοχή είναι σαν τούνελ;\n• <strong>Επιλογή:</strong> Μένω σε μία άγκυρα, μειώνω τα ερεθίσματα, ή προσέχω λίγο περισσότερο από το δωμάτιο, αν με βολεύει. Σταματώ αν η διεύρυνση μου φέρνει υπερφόρτωση ή αποσύνδεση.",
            "<strong>Μου ταίριαξε σήμερα μία άγκυρα ή μια πιο ανοιχτή ματιά;</strong>"
          ]
        }
      ],
      "exercise": {
        "title": "Τα Τέσσερα Βήματα Παρουσίας",
        "steps": [
          "Σώμα: Νιώσε το βάρος σου. Χαλάρωσε σαγόνι και ώμους.",
          "Αναπνοή: Πρόσεξε μία συνηθισμένη ανάσα· μετά, αν σε βολεύει, ρύθμισέ την απαλά.",
          "Προσοχή: Επίστρεψε σε ένα σταθερό σημείο. Αν σε τραβήξει μια σκέψη, δώσ' της μια ταμπέλα.",
          "Χώρος: Μείνε σε μία άγκυρα, ή πρόσεξε λίγο περισσότερο από το δωμάτιο, αν σε βολεύει."
        ]
      },
      "insight": "Τέσσερα κέντρα, τέσσερις ερωτήσεις. Δεν χρειάζεται να τα κάνεις όλα. Ένα, καλά, αρκεί.",
      "reflection": "Ποιο από τα τέσσερα κέντρα με βοήθησε σήμερα;"
    },
    {
      "num": 10,
      "title": "Τα Τέσσερα Στάδια",
      "sub": "Οδηγός Βήμα-Βήμα",
      "tag": "Βήματα",
      "color": "var(--gold)",
      "hex": "#C8922A",
      "icon": "👣",
      "summary": "Μια σειρά για μια συνηθισμένη στιγμή πρακτικής: Σώμα, Αναπνοή, Προσοχή, Χώρος. Δοκίμασε τη σειρά, αλλά μην την κάνεις απαίτηση. Μπορείς να επαναλάβεις ένα στάδιο, να παραλείψεις ένα, ή να τελειώσεις στο πρώτο σημείο επαφής. Για το άγχος ή την υπερφόρτωση, ξεκίνα καλύτερα από το Κεφάλαιο 8· δεν χρειάζεται να περάσεις αυτό το κεφάλαιο μέσα στο κύμα.",
      "tldr": "Γη, αναπνοή, σημείο, χώρος: μια σειρά να εξερευνήσεις, όχι σκάλα να ανέβεις. Κάθε στάδιο έχει το «αρκετό» του, και το σταμάτημα είναι πάντα επιλογή.",
      "theorySections": [
        {
          "title": "Η Στάση Πίσω από τα Βήματα",
          "paragraphs": [
            "Η απαλότητα δεν είναι κάτι επιπλέον· είναι η ίδια η μέθοδος{{kindness}}. Όταν προσέχεις ότι παρασύρθηκες και επιστρέφεις χωρίς κριτική{{gentle_return}}, ήδη εξασκείσαι. Η χαλάρωση μπορεί να έρθει, μπορεί και όχι. Δεν χρειάζεται να ηρεμήσεις πρώτα για να προσέξεις τι είναι εδώ.",
            "Διάλεξε μια θέση που σου ταιριάζει: καθιστή, ξαπλωτή, όρθια με στήριξη, ή με απαλή κίνηση. Τα μάτια μπορούν να μείνουν ανοιχτά. Ρύθμισε τον ήχο, το φως ή άλλες απαιτήσεις, όπου μπορείς. Δεν υπάρχει ελάχιστος χρόνος, ούτε ανάγκη να κρατάς και τις τέσσερις άγκυρες μαζί."
          ],
          "interactive": "journey",
          "actionLink": {
            "url": "/program",
            "label": "Το δομημένο πρόγραμμα βήμα-βήμα"
          }
        },
        {
          "title": "Στάδιο 1 — Νιώσε τη Γη: Σώμα και Στήριξη",
          "paragraphs": [
            "Ξεκίνα από ένα σημείο όπου συναντάς στήριξη. Μπορεί να είναι η πλάτη στην καρέκλα, το σώμα στο κρεβάτι, ή τα πέλματα στο πάτωμα. Πρόσεξε την επαφή χωρίς να προσπαθείς να τη δυναμώσεις.",
            "Αν σε βοηθά η εικόνα του άξονα, πρόσεξε τη γραμμή της στάσης σου. Είναι δείκτης, όχι σχήμα που πρέπει να πάρεις. Δεν χρειάζεται να σταθείς όρθιος/η ή να νιώσεις τα πέλματα. Αν σε βολεύει να μαλακώσουν το σαγόνι ή οι ώμοι, άφησέ τα· αν η ένταση μένει, άφησε αυτήν να είναι αυτό που προσέχεις.",
            "Αν το να κοιτάς προς τα μέσα κάνει τα πράγματα πιο δύσκολα, διάλεξε αντί γι' αυτό ένα οικείο αντικείμενο, έναν ήχο που αντέχεις, ή το ύφασμα στο δέρμα. Είναι μια άλλη πόρτα στο παρόν, όχι μια κατώτερη εκδοχή της άσκησης.",
            "<strong>Αρκετό για αυτό το στάδιο:</strong> ένα σημείο επαφής, ή η απόφαση ότι σου ταιριάζει καλύτερα μια άλλη άγκυρα. Μπορείς να τελειώσεις εδώ."
          ]
        },
        {
          "title": "Στάδιο 2 — Συνάντησε την Αναπνοή: Παρατήρηση, μετά Απαλή Ρύθμιση",
          "paragraphs": [
            "Πρώτα παρατηρείς· μετά, αν σε βολεύει, ρυθμίζεις απαλά. Μπορείς να σταματήσεις μετά από οποιαδήποτε από τις δύο, ή να αφήσεις την αναπνοή έξω.",
            "<strong>Επιλογή Α — Παρατήρηση χωρίς αλλαγή.</strong> Άφησε την αναπνοή να συνεχίζει μόνη της. Πρόσεξε τον αέρα στα ρουθούνια, την κίνηση στα πλευρά, ή την κοιλιά να κινείται με την αναπνοή. Ο αέρας μπαίνει στους πνεύμονες· η κοιλιά κινείται καθώς ανασαίνεις. Δεν χρειάζεται να μαζέψεις την κοιλιά, να βαθύνεις την εισπνοή, να σταματήσεις την ανάσα ή να μακρύνεις την εκπνοή. Μία συνηθισμένη ανάσα αρκεί.",
            "<strong>Επιλογή Β — Απαλή ρύθμιση.</strong> Αφού παρατηρήσεις, αν σε βολεύει, διάλεξε έναν από τους τρεις του Κεφαλαίου 2: 5-5 για μια συνηθισμένη στιγμή, 4-6 όταν ανεβαίνει η ένταση, ή 4-2-7 σε ήσυχη στιγμή, με την παύση απαλή και προαιρετική, ποτέ σφιγμένη. Δεν χρειάζεται να γεμίσεις ή να αδειάσεις εντελώς τους πνεύμονες· στη μακριά εκπνοή η κοιλιά μαζεύεται απαλά, χωρίς ζόρισμα. Ανάπνεε από τη μύτη ή από το στόμα, όπως σε βολεύει. Το μέτρημα είναι πρόταση, όχι στόχος: μίκρυνέ το ή γύρνα στον συνηθισμένο σου ρυθμό όποτε χρειαστεί. Δεν υπάρχει ορισμένος αριθμός γύρων.",
            "Η ρύθμιση αλλάζει απαλά την αναπνοή· η παρατήρηση όχι. Μπορείς να σταματήσεις μετά από οποιαδήποτε από τις δύο. Αν το μέτρημα σού προσθέτει πίεση, ή η αναπνοή σφίγγεται, σε ζαλίζει ή νιώθεις ότι σου λείπει αέρας, άφησε τον ρυθμό και την αναπνοή στον εαυτό της. Μπορείς να γυρίσεις σε μια εξωτερική άγκυρα ή να τελειώσεις την πρακτική.",
            "<strong>Αρκετό για αυτό το στάδιο:</strong> να προσέξεις πώς είναι σήμερα η πρακτική της αναπνοής, ακόμα κι αν διαλέξεις να μην τη χρησιμοποιήσεις. Η ηρεμία δεν είναι ο βαθμός της επιτυχίας."
          ]
        },
        {
          "title": "Στάδιο 3 — Διάλεξε ένα Σημείο: Προσοχή και Απαλή Επιστροφή",
          "paragraphs": [
            "Διάλεξε κάτι που δεν σου ζητά πολλά: ένα αντικείμενο, έναν ήχο, ή ένα σημείο επαφής. Δεν χρειάζεσαι καρφωμένο βλέμμα. Η κίνηση και τα stims μπορούν να μείνουν μέρος της στιγμής.",
            "Άφησε την προσοχή να ακουμπήσει εκεί για λίγο. Όταν την πιάσεις αλλού, γύρνα. Αν σε βοηθά μια λέξη, χρησιμοποίησέ τη: «Σχεδιασμός», «Ανησυχία», «Ανάμνηση». Αν η ταμπέλα γίνεται κι αυτή καθήκον, άφησέ τη.",
            "Δεν χρειάζεται να παρακολουθείς σώμα, αναπνοή και σκέψεις ταυτόχρονα. Οι σκέψεις μπορεί να συνεχίζουν όσο εσύ γυρνάς στο σημείο που διάλεξες.",
            "<strong>Αρκετό για αυτό το στάδιο:</strong> να προσέξεις μία κίνηση της προσοχής. Η επιστροφή είναι εξάσκηση, όχι διόρθωση μιας αποτυχημένης προσπάθειας."
          ]
        },
        {
          "title": "Στάδιο 4 — Λίγο Περισσότερος Χώρος: ο Χώρος, αν Βοηθά",
          "paragraphs": [
            "Κράτα το σημείο επαφής που διάλεξες. Αν σε βολεύει, πρόσεξε λίγο δίπλα του: τον χώρο γύρω από ένα αντικείμενο, ή έναν κοντινό ήχο, ενώ η επαφή με την καρέκλα μένει στο βάθος. Δεν χρειάζεται να ανοίξεις προς όλες τις κατευθύνσεις ούτε να χρησιμοποιήσεις την όραση.",
            "Άφησε τις σκέψεις να είναι εδώ, χωρίς να χρειάζεται να ακολουθείς την καθεμία. Εδώ δεν κάνεις πια· αφήνεσαι. Δεν υπάρχει ιδιαίτερη αίσθηση να φτιάξεις. Αν το άνοιγμα φέρνει πάρα πολλά, μείνε σε μία άγκυρα. Δεν σταμάτησες πριν από την «αληθινή» πρακτική.",
            "<strong>Αρκετό για αυτό το στάδιο:</strong> να δεις αν σήμερα σού ταιριάζει λίγος περισσότερος χώρος. Το να μείνεις στενά, να αλλάξεις το περιβάλλον ή να σταματήσεις είναι εξίσου διαθέσιμες επιλογές."
          ]
        },
        {
          "title": "Σταμάτα, Προσανατολίσου, Τελείωσε",
          "paragraphs": [
            "Αν νιώσεις πιο υπερφορτωμένος/η, απόμακρος/η, σαν να μην είναι αληθινά τα πράγματα ή αποσυνδεδεμένος/η, σταμάτα τη διεύρυνση και τελείωσε την άσκηση, αν χρειαστεί. Άφησε κάθε μέτρημα της αναπνοής. Άνοιξε τα μάτια, αν βοηθά, ή πήγαινε σε μια άλλη οικεία αίσθηση. Πρόσεξε κάτι κοντά σου και θύμισε στον εαυτό σου πού βρίσκεσαι. Η επαφή με το σώμα είναι επιλογή, όχι υποχρέωση. Μείωσε τα ερεθίσματα ή ζήτησε στήριξη, αντί να πιέζεσαι.",
            "Τελείωσε διαλέγοντας τι έρχεται μετά: ξεκούραση, κίνηση, μια πρακτική δουλειά ή βοήθεια από κάποιον άλλον. Δεν χρειάζεται να κουβαλήσεις μια ιδιαίτερη κατάσταση μέσα στη μέρα."
          ]
        }
      ],
      "exercise": {
        "title": "Ολοκληρωμένη Άσκηση",
        "steps": [
          "Στάδιο 1 — Γη: Ένα σημείο όπου συναντάς στήριξη. Ένα σημείο επαφής αρκεί· μπορείς να τελειώσεις εδώ.",
          "Στάδιο 2 — Αναπνοή: Πρώτα πρόσεξε μία συνηθισμένη ανάσα χωρίς να την αλλάξεις· μετά, αν σε βολεύει, ρύθμισέ την απαλά (5-5, 4-6, ή 4-2-7 με απαλή παύση). Μπορείς να σταματήσεις σε οποιοδήποτε από τα δύο.",
          "Στάδιο 3 — Ένα σημείο: Διάλεξε κάτι που δεν σου ζητά πολλά. Όταν η προσοχή φύγει, γύρνα· μια λέξη μόνο αν βοηθά.",
          "Στάδιο 4 — Λίγος χώρος: Κράτα την άγκυρά σου και πρόσεξε λίγο δίπλα της, αν βοηθά. Το να μείνεις στενά είναι εξίσου σωστό.",
          "Σταμάτα, προσανατολίσου: Αν νιώσεις περισσότερη υπερφόρτωση, απόσταση ή ότι τίποτα δεν μοιάζει αληθινό, σταμάτα. Πρόσεξε κάτι κοντά σου και θύμισε στον εαυτό σου πού βρίσκεσαι."
        ]
      },
      "insight": "Γη, αναπνοή, σημείο, χώρος: μια σειρά να εξερευνήσεις, όχι σκάλα να ανέβεις. Πρώτα η γη, μετά ο ουρανός — και καμία υποχρέωση να ανοίξεις τον ουρανό σήμερα.",
      "reflection": "Ποια άγκυρα μού ζήτησε σήμερα το λιγότερο; Υπήρχε κάτι που ήθελα να αλλάξω ή να αφήσω έξω;"
    },
    {
      "num": 11,
      "title": "Το Υπόβαθρο",
      "sub": "Επιστήμη και Σοφία",
      "tag": "Βάθος",
      "color": "var(--lav)",
      "hex": "#B5A7D0",
      "icon": "🔭",
      "summary": "Το «πώς» (νευροεπιστήμη) και το «γιατί» (στοχαστική παράδοση) πίσω από το «τι» των ασκήσεων. Προαιρετικό για την πρακτική, χρήσιμο για την εμπιστοσύνη.",
      "tldr": "Το «πώς» από τη νευροεπιστήμη και το «γιατί» από τη στοχαστική παράδοση. Η μέθοδος δεν ζητά να πιστέψεις τίποτα· ζητά να δοκιμάσεις και να παρατηρήσεις.",
      "theorySections": [
        {
          "title": "Η Φιλοσοφία της Έρευνας",
          "paragraphs": [
            "Αυτός ο οδηγός δεν είναι απλώς ένα βιβλίο ασκήσεων. Για τον νευροδιαφορετικό νου, που δεν αρκείται στο «κάνε το γιατί το λέω εγώ», προσπαθεί να δείξει και το πώς, και το τι, και το γιατί. Δεν ζητά εμπιστοσύνη· την οικοδομεί μέσα από την κατανόηση.",
            "<strong>Η φιλοσοφία της έρευνας.</strong> Οι κλασικές τεχνικές ενσυνειδητότητας μπορεί να φέρουν άγχος ή «πάγωμα» σε νευροδιαφορετικά άτομα, επειδή συχνά ζητούν άμεση ακινησία και παθητική παρατήρηση. Αυτή η μέθοδος ξεκινά από την άλλη άκρη: από το σώμα προς τα πάνω{{movement_vs_breathwork}} (σωματική, «από κάτω προς τα πάνω» προσέγγιση — somatic, bottom-up). Πρώτα ρυθμίζεται το νευρικό σύστημα, μετά έρχεται η παρατήρηση. Την ίδια σειρά περιγράφει και η έρευνα για τις διαλογιστικές παραδόσεις: πρώτα καλλιεργείται η σταθερή, εστιασμένη προσοχή, και η ανοιχτή παρατήρηση έρχεται μετά.\nΠηγή: Lutz et al. (2008). Trends in Cognitive Sciences. DOI: 10.1016/j.tics.2008.01.005"
          ]
        },
        {
          "title": "Τα Τέσσερα Κέντρα στην Έρευνα",
          "paragraphs": [
            "<strong>Σώμα — Γείωση & Βαρύτητα.</strong> Ο εγκέφαλος υπολογίζει διαρκώς τη βαρύτητα και τη σχέση του σώματος με το έδαφος, με την παρεγκεφαλίδα να παίζει κεντρικό ρόλο σε αυτόν τον υπολογισμό{{mackrous_2019}}. Στην πρακτική, η στροφή της προσοχής στη βαρύτητα και στα σημεία στήριξης δίνει στο νευρικό σύστημα μια σταθερή, οικεία αναφορά: μια αίσθηση «εδώ» που δεν χρειάζεται σκέψη.\nΠηγή: Mackrous et al. (2019). Current Biology. DOI: 10.1016/j.cub.2019.07.006",
            "<strong>Αναπνοή — Το Πνευμονογαστρικό Νεύρο.</strong> Η αργή, παρατεταμένη εκπνοή συνδέεται με τη δραστηριότητα του πνευμονογαστρικού νεύρου{{vagus_nerve}}, που βοηθά το σώμα να ηρεμήσει. Σε μια τυχαιοποιημένη μελέτη, πέντε λεπτά τη μέρα αναπνοής με μακριά εκπνοή βελτίωσαν τη διάθεση και επιβράδυναν την αναπνοή περισσότερο από τον διαλογισμό. Η Πολυβαγική Θεωρία του Porges δίνει ένα πλαίσιο γι' αυτό, την «κοιλιακή» πλευρά του πνευμονογαστρικού που συνδέεται με καταστάσεις ηρεμίας και ασφάλειας, αλλά συζητείται ακόμα στην επιστήμη. Δεν χρειάζεται να «πείσεις» τον εαυτό σου ότι είναι ασφαλής· στην εμπειρία, η εκπνοή στέλνει το σήμα από μόνη της.\nΠηγές: Balban et al. (2023). Cell Reports Medicine. DOI: 10.1016/j.xcrm.2022.100895 · Porges, S. W. (1995). Psychophysiology. DOI: 10.1111/j.1469-8986.1995.tb01213.x",
            "<strong>Προσοχή — Ήσυχο DMN.</strong> Το Δίκτυο Προεπιλεγμένης Λειτουργίας (Default Mode Network, DMN) συνδέεται με τη νοητική περιπλάνηση, τον μηρυκασμό και την αυτοκριτική. Για τη ΔΕΠΥ, μια γνωστή υπόθεση είναι ότι το DMN δεν ησυχάζει εύκολα όταν χρειάζεται προσοχή, και τη διακόπτει. Ο Farb και οι συνεργάτες του έδειξαν ότι η στροφή από την «αφηγηματική» στην άμεση, βιωματική προσοχή (τι νιώθω τώρα) σχετίζεται με μειωμένη δραστηριότητα του DMN{{farb_2007}}. Η ετικετοποίηση και η επιστροφή στην αίσθηση είναι ακριβώς αυτή η στροφή.\nΠηγές: Sonuga-Barke & Castellanos (2007). Neuroscience & Biobehavioral Reviews. DOI: 10.1016/j.neubiorev.2007.02.005 · Farb et al. (2007). Social Cognitive and Affective Neuroscience. DOI: 10.1093/scan/nsm030",
            "<strong>Χώρος — Ανοιχτή Επίγνωση.</strong> Σε μοναχούς με δεκάδες χιλιάδες ώρες πρακτικής έχει παρατηρηθεί ασυνήθιστα δυνατός συγχρονισμός εγκεφαλικών κυμάτων <strong>γάμμα</strong> κατά τον διαλογισμό της συμπόνιας χωρίς αντικείμενο{{davidson_2004}}. Η μελέτη δεν εξέτασε την ανοιχτή επίγνωση ούτε σύντομη πρακτική· δείχνει ότι η μακρόχρονη πρακτική αλλάζει τη λειτουργία του εγκεφάλου. Ο Les Fehmi, από την κλινική του δουλειά με την Ανοιχτή Εστίαση (Open Focus), περιγράφει ότι η διεύρυνση της προσοχής συνοδεύεται από ενίσχυση του ρυθμού <strong>άλφα</strong>. Τα εγκεφαλικά κύματα δεν ταυτίζονται με κάποια εμπειρία. Στην εμπειρία, η διεύρυνση μοιάζει με «ξεκόλλημα» από τη στενή υπερεστίαση: λιγότερη εξάντληση, περισσότερη ευρυχωρία.\nΠηγές: Lutz et al. (2004). PNAS. DOI: 10.1073/pnas.0407401101 · Fehmi, L. & Robbins, J. (2007). The Open-Focus Brain. Trumpeter Books.",
            "Ότι αυτά αλλάζουν με την επανάληψη στηρίζεται στη <strong>νευροπλαστικότητα</strong>{{neuroplasticity}}, την ικανότητα του εγκεφάλου να αναδιοργανώνεται με την πρακτική."
          ]
        },
        {
          "title": "Περισσότερες Μελέτες",
          "paragraphs": [
            "• Αποτελεσματικότητα στη ΔΕΠΥ ενηλίκων — Kim & Jung (2025). Medicine. DOI: 10.1097/MD.0000000000044308\n• Νευροβιολογία & νευροπλαστικότητα της ενσυνειδητότητας — Calderone et al. (2024). Biomedicines. DOI: 10.3390/biomedicines12112613\n• Συνδεσιμότητα DMN & διαλογισμός — Brewer et al. (2011). PNAS. DOI: 10.1073/pnas.1112029108\n• 8-εβδομαδιαίο πρόγραμμα ειδικά για ΔΕΠΥ — Zylowska et al. (2008). Journal of Attention Disorders. DOI: 10.1177/1087054707308502\n• Ενσυνειδητότητα στον αυτισμό: συστηματική ανασκόπηση, με ενθαρρυντικά αποτελέσματα και μελέτες ακόμα χαμηλής έως μέτριας ποιότητας — Simione et al. (2024). Brain Sciences. DOI: 10.3390/brainsci14101001\n• Υπερεστίαση ως ρύθμιση «όλα ή τίποτα» — Ashinoff & Abu-Akel (2019). Psychological Research. DOI: 10.1007/s00426-019-01245-8\n• Περιφερειακή όραση & μαλακό βλέμμα — Vater et al. (2022). Psychonomic Bulletin & Review. DOI: 10.3758/s13423-022-02117-w\n• Οικολογική αντίληψη & έδαφος — Gibson, J. J. (1979/2014). The Ecological Approach to Visual Perception. Psychology Press. DOI: 10.4324/9781315740218\n• Διωτικά κύματα (binaural): μικρή μελέτη, τα ευρήματα είναι ακόμα ανάμεικτα — Lane et al. (1998). Physiology & Behavior. DOI: 10.1016/S0031-9384(97)00436-8"
          ]
        },
        {
          "title": "Για τα Κεφάλαια 2–5",
          "paragraphs": [
            "• Η αναπνοή αλλάζει με το συναίσθημα, και το συναίσθημα με την αναπνοή — Homma & Masaoka (2008). Experimental Physiology. DOI: 10.1113/expphysiol.2008.042424\n• Η δυσκολία να αναγνωρίσεις και να ονομάσεις τι νιώθεις (αλεξιθυμία) είναι συχνή στον αυτισμό — Kinnaird, Stewart & Tchanturia (2019). European Psychiatry. DOI: 10.1016/j.eurpsy.2018.09.004\n• Όταν δίνεις όνομα στο συναίσθημα, η αμυγδαλή αντιδρά λιγότερο (ταμπέλα) — Lieberman et al. (2007). Psychological Science. DOI: 10.1111/j.1467-9280.2007.01916.x\n• Ο μηρυκασμός κρατά και βαθαίνει την πεσμένη διάθεση — Nolen-Hoeksema, Wisco & Lyubomirsky (2008). Perspectives on Psychological Science. DOI: 10.1111/j.1745-6924.2008.00088.x\n• Μετα-επίγνωση: ο νους προσέχει μόνο κατά διαστήματα ότι περιπλανιέται — Schooler et al. (2011). Trends in Cognitive Sciences. DOI: 10.1016/j.tics.2011.05.006\n• Με το άγχος, η προσοχή πηγαίνει πιο εύκολα στην απειλή — Bar-Haim et al. (2007). Psychological Bulletin. DOI: 10.1037/0033-2909.133.1.1\n• Το μασκάρισμα συνδέεται με άγχος και κατάθλιψη — Hull et al. (2021). Molecular Autism. DOI: 10.1186/s13229-021-00421-1\n• Αυτοκριτική και καθησύχαση του εαυτού: διαφορετικά δίκτυα στον εγκέφαλο — Longe et al. (2010). NeuroImage. DOI: 10.1016/j.neuroimage.2009.09.019"
          ]
        },
        {
          "title": "Για το Κεφάλαιο 7: Αποφυγή και Αναβολή",
          "paragraphs": [
            "• Η αναβολή ως βραχυπρόθεσμη ρύθμιση της διάθεσης — Sirois & Pychyl (2013). Social and Personality Psychology Compass. DOI: 10.1111/spc3.12011\n• Η αυτοσυγχώρεση για μια αναβολή μειώνει την επόμενη — Wohl, Pychyl & Bennett (2010). Personality and Individual Differences. DOI: 10.1016/j.paid.2010.01.029\n• Το στρες δυσκολεύει τη λειτουργία του προμετωπιαίου φλοιού — Arnsten (2009). Nature Reviews Neuroscience. DOI: 10.1038/nrn2648\n• Νέα μάθηση που αλλάζει τη σύνδεση πράξης και απειλής (ανασταλτική μάθηση, inhibitory learning) — Craske et al. (2014). Behaviour Research and Therapy. DOI: 10.1016/j.brat.2014.04.006\n• Η πίεση να φαίνεσαι «φυσιολογικός/ή» (μασκάρισμα, camouflaging) — Hull et al. (2017). Journal of Autism and Developmental Disorders. DOI: 10.1007/s10803-017-3166-5\n• Αυτιστική εξουθένωση (autistic burnout) — Raymaker et al. (2020). Autism in Adulthood. DOI: 10.1089/aut.2019.0079"
          ]
        },
        {
          "title": "Το Πνευματικό Υπόβαθρο",
          "paragraphs": [
            "<strong>Mahāsatipaṭṭhāna Sutta.</strong> Τα Τέσσερα Θεμέλια της Ενσυνειδητότητας (σώμα — με την αναπνοή μέσα του —, αισθήματα, νους, ψυχικά φαινόμενα) περιέχουν πρακτικές από τις οποίες αντλεί αυτή η μέθοδος· το Σώμα, η Αναπνοή, η Προσοχή και ο Χώρος είναι δική μου διάταξη, όχι αντιστοιχία ένα προς ένα.",
            "<strong>Ντζόγκτσεν (Dzogchen).</strong> Παραδόσεις όπως το Ντζόγκτσεν μιλούν για την αναγνώριση του «ανοιχτού χώρου» της συνείδησης, στον οποίο σκέψεις και συναισθήματα εμφανίζονται και εξαφανίζονται χωρίς να μας περιορίζουν.",
            "<strong>Σουφισμός.</strong> Ο Σουφισμός υπενθυμίζει τη σημασία της γείωσης και της καρδιάς ως κέντρου: τη σύνδεση πνεύματος και σώματος."
          ]
        },
        {
          "title": "Η Γραμμή Μετάδοσης",
          "paragraphs": [
            "Οι πρακτικές στις οποίες πατά αυτή η μέθοδος δεν μαθεύτηκαν από βιβλία. Δόθηκαν ζωντανά, από δασκάλους, με αυτή τη σειρά. Η λίστα περιλαμβάνει δύο διαφορετικά πράγματα: μεταδόσεις πρακτικής και θρησκευτικούς δεσμούς (καταφύγιο). Σημειώνονται ξεχωριστά, γιατί δεν είναι το ίδιο.",
            "• <strong>Τάι Τσι / Τσι Γκονγκ</strong> (εκπαίδευση) — Η Μεγάλη Φόρμα, από τον Πέτρο Κουρόπουλο.\n• <strong>Σουφισμός, Inayatiyya</strong> (μύηση) — Μύηση και ονοματοδοσία από τον Δημήτρη Μαγκριώτη, επίσημο δάσκαλο της παράδοσης στην Ελλάδα· συμμετοχή για χρόνια.\n• <strong>Ντζόγκτσεν (Dzogchen)</strong> (μετάδοση) — Πρώτη μετάδοση από τον Chögyal Namkhai Norbu.\n• <strong>Κάρμα Κάγκιου</strong> (καταφύγιο) — Στο Κέντρο Karma Kunkhyabling Αθηνών, με δεσμό στον 17ο Κάρμαπα, Ogyen Trinley Dorje.\n• <strong>Νιίνγκμα / Παλγιούλ</strong> (καταφύγιο) — Από τον Khenpo Ευστάθιο Η. Λιακόπουλο (Kunzang Trinley Dorje Tsal, †2023), ιδρυτή του Κέντρου Βουδιστικών Μελετών «ο Βασιλεύς Μένανδρος».\n• <strong>Ντζόγκτσεν, συνέχεια</strong> (μεταδόσεις) — Από τον Keith Dowman· και τα δύο τελευταία χρόνια, δύο μεταδόσεις από τον Yeshi Namkhai, που συνεχίζει τη γραμμή του πατέρα του.",
            "Καμία από αυτές τις γραμμές δεν έχει εγκρίνει αυτό το βιβλίο και καμία δεν φέρει ευθύνη για τη μορφή του. Η μέθοδος είναι δική μου απόσταξη από ό,τι μου δόθηκε.",
            "<strong>Συμπέρασμα:</strong> η επιστήμη και η πνευματικότητα συγκλίνουν. Η ισορροπία ξεκινά από το σώμα, ρυθμίζεται από την αναπνοή, σταθεροποιείται από την προσοχή και επεκτείνεται σε αίσθηση απεραντοσύνης."
          ]
        },
        {
          "title": "Πόροι & Συνέχεια",
          "paragraphs": [
            "• Open Focus — https://openfocus.com/home/\n• Short Moments of Open Intelligence — https://www.holybooks.com/wp-content/uploads/Short-Moments-of-Open-Intelligence.pdf\n• Lama Lena — Ντζόγκτσεν — https://lamalenateachings.com/\n• Merigar — Παγκόσμια Κοινότητα Ντζόγκτσεν (Chögyal Namkhai Norbu) — https://www.merigar.it/en/dzogchen-community/\n• Σουφισμός — https://sufi.gr/"
          ]
        }
      ],
      "exercise": {
        "title": "Η Διαδρομή μου",
        "steps": [
          "Ποιο από τα τέσσερα κέντρα μού έρχεται πιο φυσικά;",
          "Πού δυσκολεύομαι περισσότερο;",
          "Τι έχει αλλάξει από τότε που ξεκίνησα;"
        ]
      },
      "insight": "Η μέθοδος σου ζητά να δοκιμάσεις και να παρατηρήσεις, όχι να πιστέψεις. Η έρευνα σε συγγενικές πρακτικές δίνει υπόβαθρο, όχι απόδειξη αυτής της συγκεκριμένης σύνθεσης. Οι στοχαστικές πηγές εξηγούν από πού ήρθαν οι πρακτικές και οι εικόνες της.",
      "reflection": "Τι κουβαλάω από αυτή την πρακτική;"
    }
  ]
};

export const CHAPTER_PRACTICES = {
  // Mapping can go here if needed
};
