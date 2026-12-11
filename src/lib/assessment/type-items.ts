// 16-type personality questions: 93 "this or that" pairs.
// Adapted, with the author's permission, from mbti-lab by OctopusGarage
// (https://github.com/OctopusGarage/mbti-lab): same items in meaning, same axes, same
// short-version selection and same scoring, reworded for Youbility.
// This is a Myers-Briggs-style self-assessment, not the official MBTI® instrument.

export type Axis = 'EI' | 'NS' | 'FT' | 'JP'
export type Letter = 'E' | 'I' | 'N' | 'S' | 'F' | 'T' | 'J' | 'P'

export interface TypeItem {
  id: string
  axis: Axis
  /** the letter option A counts towards; option B counts towards the opposite */
  direction: Letter
  /** part of the 60-item short version */
  short: boolean
  a: string
  b: string
}

export const OPPOSITE: Record<Letter, Letter> = { E: 'I', I: 'E', N: 'S', S: 'N', F: 'T', T: 'F', J: 'P', P: 'J' }

type Row = [n: number, axis: Axis, direction: Letter, short: boolean, a: string, b: string]

const ROWS: Row[] = [
  // Energy: Extraversion (E) / Introversion (I)
  [1, 'EI', 'E', true, 'The longer a party goes on, the more energised I get.', 'At parties I end up finding a quiet corner to recharge.'],
  [2, 'EI', 'I', true, 'A whole day on my own feels fine, even enjoyable.', 'A whole day on my own leaves me lonely and bored.'],
  [3, 'EI', 'E', true, 'I sort out my thoughts by talking them through with people.', 'I like to think things through on my own before I share them.'],
  [4, 'EI', 'I', true, 'Talking to strangers takes a conscious effort.', 'I find it easy and fun to chat with people I’ve just met.'],
  [5, 'EI', 'E', true, 'I’d choose a lively group activity over a one-to-one chat.', 'I’d choose a deep one-to-one conversation over a group activity.'],
  [6, 'EI', 'I', true, 'I usually wait for others to suggest plans.', 'I’m often the one who gets in touch or suggests meeting up.'],
  [7, 'EI', 'E', true, 'In meetings I’m often one of the first to speak.', 'In meetings I listen first, then decide whether to add something.'],
  [8, 'EI', 'I', true, 'I get more done somewhere quiet.', 'I get more done with plenty of people around.'],
  [9, 'EI', 'E', true, 'After socialising I feel full of energy.', 'After socialising I need some time to rest.'],
  [10, 'EI', 'I', true, 'I’d rather have a few close friends.', 'I tend to move in lots of different social circles.'],
  [11, 'EI', 'E', true, 'I’m happy to talk about my life, even with people I don’t know well.', 'I keep my private life for the people I’m close to.'],
  [12, 'EI', 'I', true, 'Noise and interruptions easily pull me off track.', 'I can usually stay focused even when it’s noisy.'],
  [13, 'EI', 'E', true, 'I enjoy speaking or presenting to a group.', 'Speaking in front of a group makes me nervous or uncomfortable.'],
  [14, 'EI', 'I', true, 'I’d generally call myself an introvert.', 'I’d generally call myself outgoing.'],
  [15, 'EI', 'E', true, 'Time with friends leaves me motivated.', 'After time with friends I need time alone to recharge.'],
  [16, 'EI', 'I', false, 'I prefer small, planned get-togethers.', 'I love spur-of-the-moment gatherings.'],
  [17, 'EI', 'E', false, 'Working alone in a quiet room soon bores me.', 'I focus best working alone in a quiet room.'],
  [18, 'EI', 'I', false, 'I’d rather send a message than make a call.', 'Phoning feels more natural to me than messaging.'],
  [19, 'EI', 'E', false, 'If I go a while without seeing people, I get restless.', 'I don’t get restless even after a long time without socialising.'],
  [20, 'EI', 'I', false, 'I’d rather work somewhere quiet, like a library.', 'I enjoy working in a busy café.'],
  [21, 'EI', 'E', false, 'I generally feel at ease in social situations.', 'In unfamiliar social settings I need time to relax.'],
  [22, 'EI', 'I', false, 'In a team I like to concentrate on my own part.', 'In a team I enjoy being the one who coordinates everyone.'],
  [23, 'EI', 'E', false, 'Unplanned chats and meetups feel fun and rewarding.', 'Unexpected social plans can feel stressful.'],

  // Information: Intuition (N) / Sensing (S)
  [24, 'NS', 'N', true, 'I enjoy exploring abstract ideas and possibilities.', 'I enjoy dealing with concrete, practical things.'],
  [25, 'NS', 'S', true, 'I base decisions on specific facts and data.', 'I trust my intuition more than hard evidence.'],
  [26, 'NS', 'N', true, 'I’d rather think about what could happen than what already has.', 'I focus more on what has happened than on what might.'],
  [27, 'NS', 'S', true, 'I pick up the details first, then build the bigger picture.', 'I start with the big picture, then fill in the details.'],
  [28, 'NS', 'N', true, 'I prefer open-ended tasks that need creativity.', 'I prefer tasks with set steps and a predictable result.'],
  [29, 'NS', 'S', true, 'I like plain, direct language.', 'Metaphors and symbolism come naturally to me.'],
  [30, 'NS', 'N', true, 'When learning a skill, I like to work it out myself and find a better way.', 'When learning a skill, I follow the instructions closely.'],
  [31, 'NS', 'S', true, 'I pay attention to what’s actually happening right now.', 'I often find myself imagining or daydreaming about the future.'],
  [32, 'NS', 'N', true, 'In discussions I like getting into theories and principles.', 'In discussions I prefer talking about real examples.'],
  [33, 'NS', 'S', true, 'I trust tried-and-tested solutions.', 'I enjoy trying new, unusual solutions.'],
  [34, 'NS', 'N', true, 'I tend to skip over details and focus on the overall direction.', 'I have a sharp eye for detail and rarely miss small mistakes.'],
  [35, 'NS', 'S', true, 'I’m practical: my ideas are usually grounded in the real world.', 'I have a vivid imagination and often come up with new ideas.'],
  [36, 'NS', 'N', true, 'I don’t mind long-term work where the result is uncertain.', 'I prefer work with quick, clear results.'],
  [37, 'NS', 'S', true, 'When I read, I notice the specific details and whether they’re accurate.', 'When I read, I focus on the overall story and themes.'],
  [38, 'NS', 'N', true, 'I think theories and principles can guide what we do in practice.', 'I think common sense and experience matter more than theory.'],
  [39, 'NS', 'S', false, 'I like to focus on the practical side of everyday life.', 'I enjoy thinking about deep philosophical questions.'],
  [40, 'NS', 'N', false, 'I make decisions mostly by judging what might happen next.', 'I make decisions mostly based on past experience.'],
  [41, 'NS', 'S', false, 'I prefer learning things I can use straight away.', 'I enjoy learning things that stretch my thinking, even if they’re not useful yet.'],
  [42, 'NS', 'N', false, 'At work I put new ideas and possibilities first.', 'At work I put practicality and efficiency first.'],
  [43, 'NS', 'S', false, 'When I explain something, I like to just state the facts.', 'When I explain something, I like to use comparisons and analogies.'],
  [44, 'NS', 'N', false, 'I like every day to be different.', 'I prefer a regular daily routine.'],
  [45, 'NS', 'S', false, 'I solve problems using information I can see and check.', 'I solve problems by spotting patterns and reading between the lines.'],
  [46, 'NS', 'N', false, 'I’m interested in the deeper or symbolic meaning of things.', 'I’m interested in what things literally mean.'],
  [47, 'NS', 'S', false, 'I enjoy improving and fine-tuning existing systems.', 'I’d rather design something completely new from scratch.'],

  // Decisions: Feeling (F) / Thinking (T)
  [48, 'FT', 'F', true, 'When I decide, I think first about how it affects people.', 'When I decide, I think first about logic and the facts.'],
  [49, 'FT', 'T', true, 'When a friend vents, I want to help them fix the problem.', 'When a friend vents, I first want to understand how they feel.'],
  [50, 'FT', 'F', true, 'Other people’s moods easily rub off on me.', 'I can usually stay emotionally detached and objective.'],
  [51, 'FT', 'T', true, 'At work, getting things done efficiently matters more than keeping the peace.', 'At work, keeping the peace matters more than efficiency.'],
  [52, 'FT', 'F', true, 'I’d prefer work that helps or supports people.', 'I’d prefer work that analyses and improves systems.'],
  [53, 'FT', 'T', true, 'An uncomfortable truth should be said plainly.', 'Before saying an uncomfortable truth, I think about how it will land.'],
  [54, 'FT', 'F', true, 'My decisions are mainly guided by my personal values.', 'My decisions are mainly guided by careful analysis.'],
  [55, 'FT', 'T', true, 'I can give honest criticism without worrying much about feelings.', 'I find it hard to criticise colleagues because I don’t want to hurt them.'],
  [56, 'FT', 'F', true, 'In a discussion I notice how the other person is feeling.', 'In a discussion I focus on whether the argument holds together.'],
  [57, 'FT', 'T', true, 'When a team clashes, I focus on the facts and the logic.', 'When a team clashes, I focus on everyone’s feelings and needs.'],
  [58, 'FT', 'F', true, 'Being liked matters more to me than being right.', 'Being right matters more to me than being liked.'],
  [59, 'FT', 'T', true, 'Honest feedback matters more than keeping someone comfortable.', 'I’m very careful when criticising, in case it upsets someone.'],
  [60, 'FT', 'F', true, 'I usually hold firm personal views on what’s right and wrong.', 'My views on right and wrong are fairly neutral and depend on the situation.'],
  [61, 'FT', 'T', true, 'I feel proudest after solving a hard problem or finishing a tough task.', 'I feel proudest after helping someone reach their goal.'],
  [62, 'FT', 'F', true, 'I believe in empathy and will bend a rule for someone in a special situation.', 'I believe in fairness: rules should apply even when they’re hard on someone.'],
  [63, 'FT', 'T', false, 'I show I care through what I do more than what I say.', 'I find it natural to show I care with warm words.'],
  [64, 'FT', 'F', false, 'For big decisions, I check what feels right against my values.', 'For big decisions, I weigh up the pros and cons until it adds up.'],
  [65, 'FT', 'T', false, 'I think feelings should be shown at the right moment, not all the time.', 'I think feelings should flow freely without being held back.'],
  [66, 'FT', 'F', false, 'In a team I like a coordinating, supportive role.', 'In a team I like an analytical, strategic role.'],
  [67, 'FT', 'T', false, 'If a decision is right, I’ll back it even if most people are unhappy.', 'I look for the option most people are happy with, even if it’s not the best.'],
  [68, 'FT', 'F', false, 'I make sense of people’s behaviour through their feelings.', 'I make sense of people’s behaviour through logic.'],
  [69, 'FT', 'T', false, 'For difficult decisions I rely on step-by-step analysis.', 'For difficult decisions I rely on how it feels.'],
  [70, 'FT', 'F', false, 'It’s reasonable to show how you feel in an argument.', 'It’s better to stay objective in an argument.'],

  // Lifestyle: Judging (J) / Perceiving (P)
  [71, 'JP', 'J', true, 'I like to plan ahead and dislike last-minute decisions.', 'I like to stay flexible and adapt as things happen.'],
  [72, 'JP', 'P', true, 'I prefer to work things out as I go and adjust the plan.', 'I prefer to have the details settled before I start.'],
  [73, 'JP', 'J', true, 'My desk or workspace is usually tidy and organised.', 'My workspace looks messy to others, but I know where everything is.'],
  [74, 'JP', 'P', true, 'I sometimes put things off, then work fast just before the deadline.', 'I like to get tasks done early so they don’t pile up.'],
  [75, 'JP', 'J', true, 'Sudden changes unsettle me and I need time to adjust.', 'I adapt easily to sudden changes and can even enjoy them.'],
  [76, 'JP', 'P', true, 'I tend to juggle several tasks at once.', 'I tend to finish one thing before starting the next.'],
  [77, 'JP', 'J', true, 'I like things to have a clear ending and conclusion.', 'I like open-ended stories or projects that leave room to imagine.'],
  [78, 'JP', 'P', true, 'I often finish things at the last minute.', 'I usually finish things on time or early.'],
  [79, 'JP', 'J', true, 'I like to keep a calendar or to-do list.', 'I rely on memory and instinct and don’t like making lists.'],
  [80, 'JP', 'P', true, 'After deciding, I sometimes keep looking at other options.', 'Once I’ve decided, I rarely look back or reconsider.'],
  [81, 'JP', 'J', true, 'Before a trip I like to plan a detailed itinerary.', 'I prefer to travel without fixed plans.'],
  [82, 'JP', 'P', true, 'I put decisions off as long as I can to keep my options open.', 'I make decisions early so I can get moving.'],
  [83, 'JP', 'J', true, 'Unfinished tasks leave me feeling unsettled.', 'Unfinished tasks don’t affect my mood much.'],
  [84, 'JP', 'P', true, 'I enjoy novelty and change in my day-to-day life.', 'I enjoy a predictable, regular routine.'],
  [85, 'JP', 'J', true, 'Deadlines help me focus.', 'Deadlines feel like stressful pressure.'],
  [86, 'JP', 'P', false, 'In a project I most enjoy doing the work and adjusting as I go.', 'In a project I most enjoy the planning and design stage.'],
  [87, 'JP', 'J', false, 'I like to choose a direction first, then get on with it.', 'I like to explore first, then choose a direction.'],
  [88, 'JP', 'P', false, 'The best preparation is to start now and learn along the way.', 'Thorough preparation is essential before starting something.'],
  [89, 'JP', 'J', false, 'I like clear structure and predictability in my work.', 'I like room to improvise and be flexible in my work.'],
  [90, 'JP', 'P', false, 'I can change my plans without feeling guilty.', 'I feel guilty when I don’t stick to my plans.'],
  [91, 'JP', 'J', false, 'I like to get one project to a good point before starting another.', 'I enjoy switching between several projects on the go.'],
  [92, 'JP', 'P', false, 'Too many rules hold back creativity and flexibility.', 'Clear rules and processes make work run more smoothly.'],
  [93, 'JP', 'J', false, 'In my free time, I like to plan what I’ll do in advance.', 'In my free time, I decide what to do on the spot.'],
]

export const TYPE_ITEMS: TypeItem[] = ROWS.map(([n, axis, direction, short, a, b]) => ({ id: `q${n}`, axis, direction, short, a, b }))

/** Mix the four axes so each screen covers all of them, 10 pairs per screen. */
function screens(items: TypeItem[], size: number): TypeItem[][] {
  const byAxis = (['EI', 'NS', 'FT', 'JP'] as Axis[]).map(ax => items.filter(i => i.axis === ax))
  const mixed: TypeItem[] = []
  for (let r = 0; byAxis.some(l => r < l.length); r++) for (const l of byAxis) if (l[r]) mixed.push(l[r])
  const out: TypeItem[][] = []
  for (let i = 0; i < mixed.length; i += size) out.push(mixed.slice(i, i + size))
  return out
}
/** 60 short-version pairs (6 screens of 10, required) then the other 33 (3 screens of 11, optional). */
export const TYPE_SCREENS_CORE = screens(TYPE_ITEMS.filter(i => i.short), 10)
export const TYPE_SCREENS_EXTRA = screens(TYPE_ITEMS.filter(i => !i.short), 11)

export const QUICK_TYPE_MIN = 16

export interface TypeResult {
  code: string
  percents: { EI: { E: number; I: number }; NS: { N: number; S: number }; FT: { F: number; T: number }; JP: { J: number; P: number } }
  answered: number
  /** true when all 93 were answered, false for the short version */
  full: boolean
  /** fewer than 48 pairs: an early result from the quick assessment or daily questions */
  quick?: boolean
  /** 'test' = from the pairs; 'self' = they entered a type they already knew (percentages are estimates) */
  source?: 'test' | 'self'
}

/** Same scoring as mbti-lab: count per letter, percentage per axis, 50% or more wins (ties go to E, N, F, J). */
export function scoreType(answers: Record<string, string>): TypeResult | null {
  const s: Record<Letter, number> = { E: 0, I: 0, N: 0, S: 0, F: 0, T: 0, J: 0, P: 0 }
  let answered = 0
  const perAxis: Record<Axis, number> = { EI: 0, NS: 0, FT: 0, JP: 0 }
  for (const q of TYPE_ITEMS) {
    const a = answers[q.id]
    if (a !== 'a' && a !== 'b') continue
    answered++
    perAxis[q.axis]++
    s[a === 'a' ? q.direction : OPPOSITE[q.direction]]++
  }
  // An early result needs 16 pairs with at least 3 on every axis; it sharpens with every answer after that
  if (answered < QUICK_TYPE_MIN || Object.values(perAxis).some(n => n < 3)) return null
  const pct = (x: number, y: number) => (x + y === 0 ? 50 : Math.round((x / (x + y)) * 100))
  const percents = {
    EI: { E: pct(s.E, s.I), I: pct(s.I, s.E) },
    NS: { N: pct(s.N, s.S), S: pct(s.S, s.N) },
    FT: { F: pct(s.F, s.T), T: pct(s.T, s.F) },
    JP: { J: pct(s.J, s.P), P: pct(s.P, s.J) },
  }
  const code = (percents.EI.E >= 50 ? 'E' : 'I') + (percents.NS.N >= 50 ? 'N' : 'S') + (percents.FT.F >= 50 ? 'F' : 'T') + (percents.JP.J >= 50 ? 'J' : 'P')
  return { code, percents, answered, full: answered === TYPE_ITEMS.length, quick: answered < 48, source: 'test' }
}

/** A type they entered themselves. Strength is unknown, so each letter counts as a moderate 65%. */
export function selfType(code: string): TypeResult | null {
  if (!/^[EI][NS][FT][JP]$/.test(code)) return null
  const side = (on: boolean) => (on ? 65 : 35)
  return {
    code,
    percents: {
      EI: { E: side(code[0] === 'E'), I: side(code[0] === 'I') }, NS: { N: side(code[1] === 'N'), S: side(code[1] === 'S') },
      FT: { F: side(code[2] === 'F'), T: side(code[2] === 'T') }, JP: { J: side(code[3] === 'J'), P: side(code[3] === 'P') },
    },
    answered: 0, full: false, source: 'self',
  }
}
