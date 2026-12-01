import type { ProgramText } from './types';

export const programEn: ProgramText = {
  modules: {
    understand: { title: 'Understand', desc: 'How the habit works and what truly matters to you.' },
    observe: { title: 'Notice', desc: 'Noticing urges without obeying them.' },
    protect: { title: 'Protect', desc: 'Surroundings that work in your favor.' },
    build: { title: 'Build', desc: 'A life that doesn’t need an escape.' },
  },
  lessons: [
    // ——— Understand (1–7)
    {
      title: 'Start where you are',
      body: [
        'If you’re here, you’ve already done something hard: looked straight at something that weighs on you. That isn’t weakness; it’s the first step of any change.',
        'This program is 30 short lessons, one a day, a few minutes each. It isn’t about being perfect but about practicing. Each day you’ll learn one idea and try it in real life.',
        'There will be good days and hard days. Both count. All we ask is that you come back tomorrow.',
      ],
      key: 'You don’t need to win forever. Just today.',
      practice: ['Pick a fixed time of day for your lesson (for example, after dinner).', 'Turn on the daily reminder in Settings.', 'Put Aero somewhere visible on your home screen.'],
      prompt: 'What made you decide to start now?',
    },
    {
      title: 'The habit loop',
      body: [
        'Almost every habit follows the same loop: a cue (something you see, feel or think), an urge, a behavior and quick relief.',
        'Pornography offers instant relief, but the cost comes later: tiredness, guilt, distance from others. Because the relief is fast and the cost is slow, the brain learns to repeat.',
        'You don’t have to break the loop all at once. It’s enough to start seeing it. What you see clearly stops being automatic.',
      ],
      key: 'Every habit starts with a cue. If you see it, you can choose.',
      practice: ['Remember the last time you watched.', 'What happened just before? Where were you, what time was it?', 'What were you really looking for: relief, distraction, comfort, sleep?'],
      prompt: 'Describe your most common loop: the cue, what you did and what you were looking for.',
    },
    {
      title: 'Your vulnerable moments',
      body: [
        'There are states in which we’re all more fragile. An easy way to remember them: hungry, angry, lonely and tired.',
        'Add places and times (bed, night, home alone), emotions (boredom, stress, sadness) and digital triggers (social media, certain apps).',
        'Knowing your risky moments isn’t about fearing them, it’s about being ready. Nobody chooses well when they’re hungry, alone and it’s 2 a.m.',
      ],
      key: 'Knowing your risky moments lets you arrive prepared.',
      practice: ['Next time you feel an urge, log it in Aero even if you overcome it.', 'Mark what triggered it.', 'After a week, check your patterns in Progress.'],
      prompt: 'What do you think your three main triggers are?',
    },
    {
      title: 'Beyond willpower',
      body: [
        'Many people try to quit by holding on. It works for a while, until a tired or stressful day comes and holding on costs twice as much.',
        'People who make progress don’t rely only on resisting: they change their surroundings so they have to resist less. They add obstacles, make plans and protect their rest.',
        'That isn’t cheating. It’s designing your day so the easy option is the good one.',
      ],
      key: 'Design your day so you need less willpower.',
      practice: ['Think of one small change that makes relapsing harder.', 'Do it today, not tomorrow.', 'Examples: phone out of the bedroom, the system filter, logging out of certain apps.'],
      prompt: 'What small change in your surroundings would make relapsing harder?',
    },
    {
      title: 'What matters to you',
      body: [
        'Values are the qualities you want to live by: present, honest, caring, brave. They aren’t goals you tick off; they’re a direction, like a compass.',
        'When a habit pulls you away from your values, discomfort shows up. When you act in line with them, even when it’s hard, meaning shows up.',
        'In hard moments, remembering where you want to go gives more strength than remembering what you want to avoid.',
      ],
      key: 'Values are a compass: you don’t reach them, you follow them.',
      practice: ['Pick three areas: partner, family, friends, health, work, growth.', 'Write one word for each: how you want to be there.', 'Add the most important one to your reasons in Settings.'],
      prompt: 'What kind of person do you want to be in your relationships?',
    },
    {
      title: 'Shame doesn’t help',
      body: [
        'Guilt says: “I did something I don’t want to repeat.” Shame says: “There’s something wrong with me.” The first can drive change; the second tends to push you to hide and seek relief again.',
        'Treating yourself with compassion isn’t going easy on yourself. It’s talking to yourself the way you’d talk to a good friend: honest and kind at the same time.',
        'You can take responsibility for your actions without despising yourself for them.',
      ],
      key: 'You can be responsible for your actions without despising yourself.',
      practice: ['Think about how you talk to yourself after a relapse.', 'Imagine a friend told you the same thing. What would you say?', 'Write that to yourself.'],
      prompt: 'Write what you’d say to a good friend going through this.',
    },
    {
      title: 'Your first week',
      body: [
        'You’ve reached the end of the first stage. Before moving on, it’s worth looking back with curiosity, not judgment.',
        'Check your journal: what times do urges show up? What triggers them? What helped when you overcame them?',
        'Every data point is a clue. You’re not after a perfect week; you’re after understanding yourself a little better than seven days ago.',
      ],
      key: 'What you observe, you begin to understand.',
      practice: ['Open Progress and see when your urges appear.', 'Pick one specific risky moment for next week.', 'Decide what you’ll do differently then.'],
      prompt: 'What have you learned about yourself this week?',
    },
    // ——— Notice (8–14)
    {
      title: 'Notice without obeying',
      body: [
        'An urge is a mix of thoughts, body sensations and emotions. It feels urgent, but it isn’t an order.',
        'Mindfulness is the skill of noticing what’s going on inside you without reacting on autopilot. It isn’t about emptying your mind, but observing from a little distance.',
        'That distance, even a few seconds of it, is where choice appears.',
      ],
      key: 'An urge is a sensation, not an order.',
      practice: ['Stop for a minute and notice five things you can see.', 'Four things you can hear.', 'Three sensations in your body (feet on the floor, your breath, the temperature).'],
      prompt: 'What did you notice during the exercise?',
    },
    {
      title: 'Surf the wave',
      body: [
        'Urges behave like waves: they rise, peak and fall. If you don’t feed them, they usually lose strength within minutes.',
        '“Urge surfing” is a technique used in addiction treatment: instead of fighting the urge or giving in, you watch it with curiosity as it passes.',
        'Where you feel it in your body, how strong it is from 1 to 10, how it changes minute by minute. Every wave you let pass teaches your brain that it can.',
      ],
      key: 'You don’t have to fight the wave or ride it. Just watch it pass.',
      practice: ['Open “I have an urge” and choose “Surf the wave”.', 'Try it for a few minutes now, even without an urge, to get to know it.', 'That way you’ll know how to use it when you need it.'],
      prompt: 'Where in your body do you usually feel an urge?',
    },
    {
      title: 'Trap phrases',
      body: [
        'In bad moments very convincing phrases show up: “just once”, “I deserve it”, “today’s ruined anyway”, “nobody will know”.',
        'A thought showing up doesn’t make it true. A useful trick is to add in front: “I’m having the thought that…”. The phrase loses power when you see it for what it is: a thought.',
        'Some people even give that voice a name, like “the negotiator”. Recognizing it is half the work.',
      ],
      key: 'A thought showing up doesn’t make it true.',
      practice: ['Write down your three most frequent trap phrases.', 'Read them aloud starting with “I’m having the thought that…”.', 'Give that voice a name.'],
      prompt: 'Which phrase convinces you most in a bad moment?',
    },
    {
      title: 'Breathe to slow down',
      body: [
        'When an urge appears, your body speeds up. Breathing slowly, with the out-breath longer than the in-breath, is one of the most direct ways to slow it back down.',
        'It doesn’t make the urge disappear, but it gives you back a little calm to decide more clearly.',
        'Like any skill, it works better if you practice when you’re calm, not only in emergencies.',
      ],
      key: 'A long out-breath is a calming signal for your body.',
      practice: ['Rate how you feel right now from 1 to 10.', 'Use “Breathe” for two minutes (4 · 4 · 6).', 'Rate again. Did anything change?'],
      prompt: 'How did you feel before and after breathing?',
    },
    {
      title: 'What lies beneath the urge',
      body: [
        'Often an urge is the surface of another need: rest, company, less stress, not being bored, feeling worthwhile.',
        'Pornography promises to meet all those needs at once, but it only covers them up for a while. The need is still there afterwards.',
        'A powerful question in a bad moment is: “What do I really need right now?”',
      ],
      key: 'Behind almost every urge there’s a legitimate need.',
      practice: ['Tired → sleep or rest from screens.', 'Lonely → text or call someone.', 'Stressed → walk, shower, breathe. Write your own list.'],
      prompt: 'What need usually hides behind your urges?',
    },
    {
      title: 'After a slip',
      body: [
        'One of the most dangerous moments isn’t the urge, but right after a relapse. The thought “I’ve ruined it anyway” shows up, and one slip turns into several.',
        'Psychology calls it the abstinence violation effect. Knowing it exists helps you stop it.',
        'A slip doesn’t erase what you’ve built. It’s information: it shows you where to strengthen your plan.',
      ],
      key: 'A slip is data, not a verdict.',
      practice: ['Prepare your plan for after a slip:', '1) Stop there, no “might as well”.', '2) Log it without judgment. 3) Choose one concrete change for next time.'],
      prompt: 'What will you do next time, right after a slip?',
    },
    {
      title: 'Your second week',
      body: [
        'This week you practiced noticing: your thoughts, your body, your needs. It’s a skill you train like a muscle.',
        'Maybe one technique felt natural and another didn’t. That’s normal. You don’t need all of them; you need the ones that work for you.',
      ],
      key: 'Seeing clearly is already the start of change.',
      practice: ['Review this week’s journal.', 'Did you use any technique in a real moment?', 'Choose the tool you want to keep using.'],
      prompt: 'Which tool from this week do you want to keep using, and why?',
    },
    // ——— Protect (15–21)
    {
      title: 'Friction in your favor',
      body: [
        'The more steps between the urge and the behavior, the less likely it is to happen. That’s why filters work: not because they can’t be bypassed, but because they buy you time.',
        'That extra time is exactly what the wave needs to fall.',
        'A filter whose passcode someone else keeps is even more effective.',
      ],
      key: 'What’s hard to do gets done less.',
      practice: ['Go to Shield and set up the system filter if you haven’t yet.', 'If you can, ask your trusted person to keep the passcode.', 'Mark it as set up.'],
      prompt: 'Which barrier will you put in place today?',
    },
    {
      title: 'Your phone and the night',
      body: [
        'Bed, night and your phone are a high-risk combination for almost everyone: tiredness, loneliness and instant access at once.',
        'One of the most effective changes is also one of the simplest: let your phone sleep outside the bedroom.',
        'A cheap alarm clock and a book on the nightstand can do more for you than hours of willpower.',
      ],
      key: 'Bed is for sleeping. The phone stays out.',
      practice: ['Choose where your phone will charge tonight, outside the bedroom.', 'Prepare an alternative before sleep: read, stretch, write.', 'Try it three nights in a row.'],
      prompt: 'What will your routine before sleep look like?',
    },
    {
      title: '“If… then…” plans',
      body: [
        'Deciding in the hard moment is tough. Deciding beforehand, calmly, is much easier. “If… then…” plans do exactly that.',
        'For example: “If I’m home alone in the afternoon, then I go for a fifteen-minute walk.” “If I wake up at night, then I get up for a glass of water and don’t pick up my phone.”',
        'Research shows that concrete plans like these greatly increase the chance of following through.',
      ],
      key: 'Decide now what you’ll do later, when it’s hard.',
      practice: ['Take your three main triggers.', 'Write an “if… then…” plan for each.', 'Make the action concrete and easy to do.'],
      prompt: 'Write your most important “if… then…” plan.',
    },
    {
      title: 'Social media and borderline content',
      body: [
        'Many relapses don’t start by searching for pornography, but with borderline content on social media. It’s a gateway.',
        'What you see without looking for it also trains your brain. You’re allowed to curate your feed the way you curate what you eat.',
        'Unfollowing, muting keywords and limiting time on certain apps isn’t overdoing it: it’s protecting your attention.',
      ],
      key: 'What you see without looking also trains your brain.',
      practice: ['Spend ten minutes cleaning up your feeds.', 'Unfollow accounts that trigger you.', 'Set a time limit on the app that pulls you in most.'],
      prompt: 'Which apps or accounts tend to be your gateway?',
    },
    {
      title: 'Empty time',
      body: [
        'Boredom and unstructured time are among the most common triggers. When you don’t know what to do, the habit decides for you.',
        'Having a ready list of things you enjoy changes that. They don’t need to be big: a walk, cooking something, playing an instrument, calling someone, tidying a corner.',
      ],
      key: 'A plan for your free time is a shield.',
      practice: ['Write five activities for empty moments.', 'Mix types: something physical, creative, social and restful.', 'Keep the list where you’ll see it.'],
      prompt: 'What five things can you do when you’re bored?',
    },
    {
      title: 'Asking for support',
      body: [
        'Loneliness feeds the habit, and so does secrecy. Sharing it with someone you trust often takes a lot of weight off.',
        'You don’t need to tell everyone. One person who listens without judging and whom you can text in a bad moment is enough.',
        'If you feel you can’t do it alone or it causes you a lot of distress, a psychologist who specializes in compulsive behaviors can help a great deal.',
      ],
      key: 'You don’t have to do this alone.',
      practice: ['Think of one trusted person.', 'Save them in Shield so they’re one tap away on the help screen.', 'Message them today, even just to say you’re working on something.'],
      prompt: 'Who could support you, and what stops you from asking?',
    },
    {
      title: 'Your third week',
      body: [
        'This week you built safer surroundings. Every barrier you add is a decision you no longer have to make at the worst moment.',
        'Check which changes you kept and which are half-done. That’s fine: this is about adjusting, not doing everything perfectly.',
      ],
      key: 'Good surroundings do part of the work for you.',
      practice: ['Which barrier has worked best?', 'Which one is half-done?', 'Finish the pending one today.'],
      prompt: 'Which barrier has worked best for you, and why?',
    },
    // ——— Build (22–30)
    {
      title: 'Move your body',
      body: [
        'Exercise is one of the most reliable mood tools: it lowers stress, improves sleep and gives a sense of achievement.',
        'It’s also an immediate response to an urge: twenty squats or a brisk walk change your state faster than any argument.',
        'You don’t need a gym. The best movement is the one you’ll repeat.',
      ],
      key: 'Movement changes your mood faster than thinking.',
      practice: ['Do twenty squats right now.', 'Plan three sessions of movement this week.', 'Put them in your calendar.'],
      prompt: 'What kind of movement do you enjoy or want to try?',
    },
    {
      title: 'Sleep well',
      body: [
        'Sleeping too little makes everything harder: it raises stress, lowers your mood and weakens your ability to stop impulses.',
        'A regular bedtime, little screen time before sleep and a quiet bedroom are part of your recovery, not an extra.',
      ],
      key: 'Good rest is part of your recovery.',
      practice: ['Choose a bedtime and keep it for five nights.', 'Put screens away thirty minutes before.', 'Notice how your days change.'],
      prompt: 'What time do you want to go to bed this week, and what will help you keep it?',
    },
    {
      title: 'Stress without escaping',
      body: [
        'Stress asks for relief, and pornography is quick relief. The problem is that the stress comes back, often with guilt added.',
        'There are other ways to release it that don’t charge interest: talking to someone, writing down your worries, going for a walk, breathing, solving one small part of the problem.',
      ],
      key: 'Stress asks for relief. Choose one that won’t cost you tomorrow.',
      practice: ['Write down what’s stressing you right now.', 'Separate what you can change from what you can’t.', 'Take one small step on what you can change.'],
      prompt: 'What helps you release stress without screens?',
    },
    {
      title: 'Real connection',
      body: [
        'We’re social beings. When close relationships are missing, we look for substitutes, and screens are always available.',
        'Investing in real relationships is one of the best long-term protections: friends, family, a group, a team, a shared activity.',
      ],
      key: 'Real relationships fill what the screen only imitates.',
      practice: ['Think of someone you’d like to spend more time with.', 'Suggest a concrete plan this week.', 'Look for a group activity that appeals to you.'],
      prompt: 'Who would you like to spend more time with, and what could you do together?',
    },
    {
      title: 'Intimacy and expectations',
      body: [
        'Frequent pornography use can shape expectations about sex, bodies and desire that don’t fit real intimacy.',
        'Real intimacy is built with presence, communication and mutual care. It’s slower and less intense at first, but much deeper.',
        'If you have a partner, talking about this honestly, when you feel ready, can bring you closer. Couples therapy can also help.',
      ],
      key: 'Real intimacy is built with presence, not stimulation.',
      prompt: 'What do you value, or would you like to experience, in real intimacy?',
    },
    {
      title: 'Purpose',
      body: [
        'When your life has projects you care about, the habit loses ground. Not because you fight it, but because your time and energy have somewhere else to go.',
        'You don’t need a grand life purpose. Something that excites you is enough: learning something, making something, helping someone, finishing something you left halfway.',
      ],
      key: 'When you have a direction you care about, the urge loses ground.',
      practice: ['Choose a small project for the next month.', 'Define the first concrete step.', 'Do it this week.'],
      prompt: 'What project would you like to start or pick up again?',
    },
    {
      title: 'Your prevention plan',
      body: [
        'You’ve gathered many tools. Today you’ll put them together into a short plan, written calmly to use on hard days.',
        'A good plan has four parts: your warning signs, your risky moments, what you’ll do when an urge appears and who you’ll reach out to.',
      ],
      key: 'A good plan is written in the calm to use in the storm.',
      practice: ['Warning signs: how do you know you’re entering a risky zone?', 'Three concrete actions you’ll take.', 'One person you’ll message.'],
      prompt: 'Write your prevention plan in a few lines.',
    },
    {
      title: 'A letter for hard days',
      body: [
        'Today you’ll write a short letter to your future self, the one who’ll be in a bad moment. Nobody knows better than you what you need to hear.',
        'Remind him why you started, what you’ve already achieved and what you truly want for your life.',
        'Aero will show this letter on the help screen, so you have it at hand when you need it most.',
      ],
      key: 'Your own words can hold you up when you need it most.',
      prompt: 'Write a short letter to read in a hard moment.',
    },
    {
      title: 'What you’ve built',
      body: [
        'Thirty days. You’ve learned how your habit works, how to notice urges, how to protect yourself and how to build a life with more meaning.',
        'This isn’t an ending. You can repeat any lesson, keep your journal and return to your plan whenever you need. If you ever feel you can’t do it alone, asking for professional help is a sign of strength.',
        'Thank you for staying. Every day you come back is a day you choose to live the way you want.',
      ],
      key: 'This isn’t an ending: it’s the way you choose to live.',
      prompt: 'What has changed in you over these thirty days?',
    },
  ],
};
