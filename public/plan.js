// The session's rules: what happens on each day, and when. No screen code here.
export const SETTINGS = {
  meditationSeconds: 14 * 60,
  pushups: 25,
  limitSeconds: 10 * 60,
  pushupSeconds: 2 * 60, // a guide; running over shortens the circuit
  readySeconds: 20,
  workSeconds: 40,
  stretchSeconds: 60,
};

// name: [how to do it, what to watch, easier version]
export const MOVES = {
  'Squat': ['Feet shoulder width. Sit back and down, then stand tall.', 'Keep your heels on the floor.', 'Sit down to a chair and stand up.'],
  'Reverse lunge': ['Step one foot back, lower both knees, then return. Swap legs each time.', 'Keep your front knee over your foot.', 'Hold a wall and go less deep.'],
  'Glute bridge': ['Lie on your back, knees bent. Lift your hips, pause, and lower.', 'Push through your heels.', 'Lift only halfway.'],
  'Calf raise': ['Rise onto your toes, pause, and lower slowly.', 'Keep your ankles straight.', 'Hold a wall for balance.'],
  'Wall sit': ['Back flat on a wall, slide down, and hold.', 'Keep your knees over your ankles.', 'Sit higher up the wall.'],
  'Plank': ['Rest on your forearms and toes. Hold a straight line.', 'Squeeze your glutes and keep breathing.', 'Drop your knees to the floor.'],
  'Dead bug': ['On your back, arms up, knees bent over hips. Lower the opposite arm and leg, then swap.', 'Press your lower back into the floor.', 'Move only your legs.'],
  'Side plank left': ['Lie on your left side. Lift your hips onto your left forearm.', 'Keep your elbow under your shoulder.', 'Rest your knees on the floor.'],
  'Side plank right': ['Lie on your right side. Lift your hips onto your right forearm.', 'Keep your elbow under your shoulder.', 'Rest your knees on the floor.'],
  'Bicycle crunch': ['On your back, bring the opposite elbow and knee together, then swap.', 'Go slowly and leave your neck loose.', 'Keep your feet on the floor.'],
  'Leg lower': ['On your back, legs up. Lower them slowly, then lift again.', 'Stop before your back arches.', 'Bend your knees or lower one leg.'],
  'Jumping jack': ['Jump your feet wide as your arms go overhead, then back.', 'Land softly.', 'Step out to each side instead.'],
  'Mountain climber': ['From a high plank, drive one knee in, then the other.', 'Keep your hips level.', 'Walk your knees in slowly.'],
  'Skater': ['Leap sideways from one foot to the other.', 'Land with a bent knee.', 'Step side to side.'],
  'High knees': ['Run on the spot, lifting your knees to hip height.', 'Stay tall.', 'March instead.'],
  'Squat to reach': ['Squat, then stand and reach both arms overhead.', 'Move at a steady rhythm.', 'Make the squat shallower.'],
  'Superman': ['Lie face down. Lift your arms, chest and legs, pause, and lower.', 'Look at the floor.', 'Lift only your arms and chest.'],
  'Bird dog': ['On hands and knees, reach the opposite arm and leg, then swap.', 'Keep your hips level.', 'Move only your legs.'],
  'Reverse snow angel': ['Lie face down. Sweep your arms from your hips to overhead and back.', 'Keep your hands off the floor.', 'Rest your hands between sweeps.'],
  'Prone Y raise': ['Lie face down, arms in a Y. Lift them, pause, and lower.', 'Point your thumbs up.', 'Lift one arm at a time.'],
  'Inchworm': ['Fold forward, walk your hands out to a plank, then walk them back.', 'Bend your knees as much as you need.', 'Walk out only halfway.'],
  'Step-back burpee': ['Hands down, step back to a plank, step in, and stand up.', 'Keep your back flat in the plank.', 'Put your hands on a chair.'],
  'Shoulder tap': ['In a high plank, tap one shoulder, then the other.', 'Keep your hips still.', 'Drop your knees to the floor.'],
  'Pike hold': ['Hands and feet down, hips high, in an upside-down V. Hold.', 'Push the floor away.', 'Bend your knees.'],
  'Bear crawl hold': ['On hands and toes, lift your knees just off the floor. Hold.', 'Keep your back flat.', 'Lower your knees for short rests.'],
  'Single-leg balance left': ['Stand on your left leg with a soft knee.', 'Look at one fixed point.', 'Touch a wall with one finger.'],
  'Single-leg balance right': ['Stand on your right leg with a soft knee.', 'Look at one fixed point.', 'Touch a wall with one finger.'],
  'Crab walk': ['Sit, hands behind you, and lift your hips. Walk a few steps and back.', 'Keep your chest open.', 'Hold still with your hips up.'],
  'Cat-cow': ['On hands and knees, round your back, then let it sink.', 'Follow your breath.', 'Make the movement smaller.'],
  'Hip flexor stretch left': ['Left knee down, right foot forward. Ease your hips forward.', 'Keep your chest up.', 'Put a cushion under your knee.'],
  'Hip flexor stretch right': ['Right knee down, left foot forward. Ease your hips forward.', 'Keep your chest up.', 'Put a cushion under your knee.'],
  'Deep squat hold': ['Sink into a low squat and stay there.', 'Keep your heels down if you can.', 'Hold a door frame.'],
  'Lunge with twist left': ['Left foot forward in a long lunge. Turn your chest to the left.', 'Reach your left arm up.', 'Lower your back knee.'],
  'Lunge with twist right': ['Right foot forward in a long lunge. Turn your chest to the right.', 'Reach your right arm up.', 'Lower your back knee.'],
  "Child's pose": ['Kneel, sit back on your heels, and reach forward.', 'Breathe into your back.', 'Put a cushion under your hips.'],
};

// Sunday first, to match Date.getDay().
export const DAYS = [
  { focus: 'Mobility', moves: ['Cat-cow', 'Hip flexor stretch left', 'Hip flexor stretch right', 'Deep squat hold', 'Lunge with twist left', 'Lunge with twist right', "Child's pose"] },
  { focus: 'Legs', moves: ['Squat', 'Reverse lunge', 'Glute bridge', 'Calf raise', 'Squat', 'Reverse lunge', 'Wall sit'] },
  { focus: 'Core', moves: ['Plank', 'Dead bug', 'Side plank left', 'Side plank right', 'Bicycle crunch', 'Leg lower', 'Plank'] },
  { focus: 'Cardio', moves: ['Jumping jack', 'Mountain climber', 'Skater', 'High knees', 'Squat to reach', 'Mountain climber', 'Jumping jack'] },
  { focus: 'Back and posture', moves: ['Superman', 'Bird dog', 'Reverse snow angel', 'Glute bridge', 'Bird dog', 'Prone Y raise', 'Superman'] },
  { focus: 'Full body', moves: ['Inchworm', 'Squat', 'Step-back burpee', 'Reverse lunge', 'Shoulder tap', 'Mountain climber', 'Plank'] },
  { focus: 'Shoulders and balance', moves: ['Pike hold', 'Bear crawl hold', 'Single-leg balance left', 'Single-leg balance right', 'Shoulder tap', 'Crab walk', 'Bear crawl hold'] },
];

// Everything after the pushups, in seconds from the start of calisthenics.
// Late pushups drop whole rounds, so the end never passes the limit.
export function schedule(pushupsDoneAt, s = SETTINGS) {
  const round = s.readySeconds + s.workSeconds;
  const rounds = Math.max(0, Math.min(7, Math.floor((s.limitSeconds - s.stretchSeconds - pushupsDoneAt) / round)));
  const out = [];
  let t = pushupsDoneAt;
  for (let i = 0; i < rounds; i++) {
    out.push({ kind: 'ready', round: i, start: t, end: t += s.readySeconds });
    out.push({ kind: 'work', round: i, start: t, end: t += s.workSeconds });
  }
  out.push({ kind: 'stretch', start: t, end: Math.min(s.limitSeconds, t + s.stretchSeconds) });
  return out;
}

// Another move from the same day, starting after the one being replaced.
export function swapMove(dayMoves, current) {
  const options = [...new Set(dayMoves)];
  return options[(options.indexOf(current) + 1) % options.length];
}

export function localDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
