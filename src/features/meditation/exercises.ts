export type ExerciseStep = {
  title: string;
  instruction: string;
  seconds: number;
  sanskritName?: string;
  imageUrl?: string;
  impact?: string;
  videoId?: string | null;
  phase?: 'warmup' | 'main' | 'cooldown';
};

export type Exercise = {
  section?: string;
  thumbnailVariant?: 'evening-yoga' | 'body-scan';
  publishedVersion?: number;
  id: string;
  title: string;
  description: string;
  preparation: string;
  impact?: string;
  sanskritName?: string;
  difficulty?: 'gentle' | 'beginner' | 'intermediate';
  imageUrl?: string;
  audioUrl?: string;
  videoId?: string | null;
  steps: ExerciseStep[];
  repeat?: number;
};

export const extraYogaExercises: Exercise[] = [
  {
    id: 'yoga-morning', section: 'yoga', title: 'Morning Surya Flow',
    sanskritName: 'Surya Namaskara (Gentle)',
    difficulty: 'beginner',
    imageUrl: 'posture:standing',
    thumbnailVariant: 'evening-yoga',
    description: '4 minutes · Energize your spine, chest, and legs',
    preparation: 'Stand on a mat or firm floor with feet hip-width apart. Move smoothly with your breath and bend your knees whenever needed.',
    impact: 'Warms up major joints, improves circulation, and wakes up your posture for the day.',
    steps: [
      { title: 'Mountain & Breath', sanskritName: 'Tadasana', phase: 'warmup', imageUrl: 'posture:standing', instruction: 'Stand tall, palms together at your heart. Take 3 slow breaths as you ground both feet.', seconds: 40 },
      { title: 'Upward Salute', sanskritName: 'Urdhva Hastasana', phase: 'warmup', imageUrl: 'posture:standing', instruction: 'Inhale and sweep both arms overhead. Gently lengthen your sides without straining your neck.', seconds: 45 },
      { title: 'Standing Forward Fold', sanskritName: 'Uttanasana', phase: 'main', imageUrl: 'posture:standing', instruction: 'Exhale, hinge at your hips, and bend your knees softly so your belly rests toward your thighs.', seconds: 50 },
      { title: 'Cat-Cow Flow', sanskritName: 'Marjaryasana-Bitilasana', phase: 'main', imageUrl: 'posture:kneeling', instruction: 'Come to hands and knees. Inhale to lift your chest, exhale to round your back gently.', seconds: 60 },
      { title: 'Child’s Pose Rest', sanskritName: 'Balasana', phase: 'cooldown', imageUrl: 'posture:floor', instruction: 'Sit back toward your heels, rest your forehead down, and breathe into your upper back.', seconds: 45 },
    ],
  },
  {
    id: 'yoga-desk-relief', section: 'yoga', title: 'Desk & Neck Relief',
    sanskritName: 'Skandha & Griva Sanchalana',
    difficulty: 'gentle',
    imageUrl: 'posture:chair',
    description: '3 minutes · Release neck, shoulder, and upper-back tension',
    preparation: 'Sit tall on a chair or mat with your shoulders relaxed away from your ears.',
    impact: 'Eases stiffness from screen time and long hours of sitting.',
    steps: [
      { title: 'Neck Side Stretch', phase: 'warmup', imageUrl: 'posture:chair', instruction: 'Gently tilt your right ear toward your right shoulder for 20 seconds, then switch sides.', seconds: 45 },
      { title: 'Shoulder Rolls', phase: 'main', imageUrl: 'posture:chair', instruction: 'Roll both shoulders slowly up, back, and down 5 times, then reverse direction.', seconds: 45 },
      { title: 'Seated Eagle Arms', sanskritName: 'Garudasana Arms', phase: 'main', imageUrl: 'posture:seated', instruction: 'Cross your elbows in front of you and lift your forearms gently to open between the shoulder blades.', seconds: 45 },
      { title: 'Seated Twist', sanskritName: 'Ardha Matsyendrasana (Seated)', phase: 'cooldown', imageUrl: 'posture:seated', instruction: 'Inhale to lengthen your spine, exhale to turn gently right for 20 seconds, then left.', seconds: 45 },
    ],
  },
];

export const yogaExercises = [
  {
    id: 'yoga-chair', section: 'yoga', title: 'Seated yoga reset',
    difficulty: 'gentle',
    imageUrl: 'posture:chair',
    description: 'A chair-based practice with small, unhurried movements.',
    preparation: 'Sit on a sturdy chair with both feet on the floor. Keep the movements small and comfortable, and skip any step you prefer.',
    steps: [
      { title: 'Settle in', phase: 'warmup', instruction: 'Rest your hands on your thighs and notice the support of the chair.', seconds: 30 },
      { title: 'Soften your shoulders', phase: 'main', instruction: 'Gently lift your shoulders, then let them settle. Repeat at your own pace or stay still.', seconds: 45 },
      { title: 'Reach and return', phase: 'main', instruction: 'Reach one hand forward within a comfortable range, then bring it back. Try the other side if you like.', seconds: 45 },
      { title: 'Rest here', phase: 'cooldown', instruction: 'Bring both hands back to your thighs and let your breathing settle naturally.', seconds: 30 },
    ],
  },
  {
    id: 'yoga-evening', section: 'yoga', title: 'Gentle evening yoga',
    difficulty: 'gentle',
    imageUrl: 'posture:floor',
    thumbnailVariant: 'evening-yoga',
    description: 'Seated stretches followed by a quiet pause.',
    preparation: 'Sit comfortably with both feet supported. Move only as far as feels easy, and breathe naturally throughout.',
    steps: [
      { title: 'Find your seat', phase: 'warmup', instruction: 'Sit upright without stiffening. Rest your hands loosely on your thighs.', seconds: 30 },
      { title: 'Open and close your hands', phase: 'main', instruction: 'Slowly spread your fingers and relax them. Let your shoulders stay easy.', seconds: 45 },
      { title: 'Lengthen gently', phase: 'main', instruction: 'Imagine the crown of your head lifting slightly. Relax and return to your usual posture.', seconds: 45 },
      { title: 'Finish with stillness', phase: 'cooldown', instruction: 'Stay seated and notice your natural breathing for a moment.', seconds: 60 },
    ],
  },
] satisfies Exercise[];

export const extraMeditationExercises: Exercise[] = [
  {
    id: 'box-breathing', section: 'breathing', title: 'Box breathing (4-4-4-4)',
    difficulty: 'gentle',
    description: '2 minutes · Steady rhythmic breathing for calm focus',
    preparation: 'Sit upright with your shoulders relaxed. Keep every inhale and exhale soft — skip the hold if it ever feels uncomfortable.',
    impact: 'Calms your nervous system and steadies your heart rate within 2 minutes.',
    repeat: 8,
    steps: [
      { title: 'Breathe in', instruction: 'Inhale smoothly through your nose for 4 seconds.', seconds: 4 },
      { title: 'Hold gently', instruction: 'Pause softly with full lungs for 4 seconds.', seconds: 4 },
      { title: 'Breathe out', instruction: 'Exhale slowly through your nose or mouth for 4 seconds.', seconds: 4 },
      { title: 'Rest empty', instruction: 'Rest softly before the next inhale for 4 seconds.', seconds: 4 },
    ],
  },
];

export const exercises: Exercise[] = [
  {
    id: 'breathing', title: 'Gentle breathing',
    description: '2 minutes · Follow an easy breathing rhythm',
    preparation: 'Sit with your back supported. Use the count only if it feels comfortable; keep your breath gentle and do not hold it.',
    repeat: 15,
    steps: [
      { title: 'Breathe in', instruction: 'Breathe in gently through your nose. Let your belly move naturally.', seconds: 4 },
      { title: 'Breathe out', instruction: 'Let your breath flow out gently through your mouth. Do not force it.', seconds: 4 },
    ],
  },
  {
    id: 'awareness', title: 'Breath awareness',
    description: '3 minutes · Notice your natural breath',
    preparation: 'Sit comfortably with your eyes open or softly closed. There is no need to change your breathing.',
    steps: [
      { title: 'Settle in', instruction: 'Feel the support of the chair and the contact of your feet with the floor.', seconds: 30 },
      { title: 'Notice your breath', instruction: 'Notice where you feel each natural breath: your nose, chest or belly.', seconds: 60 },
      { title: 'Return gently', instruction: 'When your mind wanders, notice it without judging and return to the next breath.', seconds: 60 },
      { title: 'Take your time', instruction: 'Notice the room around you. Move your hands and feet when you are ready.', seconds: 30 },
    ],
  },
  {
    id: 'body', title: 'Body scan',
    description: '5 minutes · Explore how your body feels',
    preparation: 'Sit or lie somewhere supported. Notice sensations without trying to change them. Skip any area you prefer.',
    steps: [
      { title: 'Arrive', instruction: 'Feel the surface beneath you. Let your breathing find its own rhythm.', seconds: 30 },
      { title: 'Feet and legs', instruction: 'Notice your toes, feet and legs. You may feel warmth, pressure or very little at all.', seconds: 60 },
      { title: 'Belly and back', instruction: 'Bring attention to your belly and back. Notice contact and the movement of breathing.', seconds: 60 },
      { title: 'Hands and shoulders', instruction: 'Notice your fingers, arms and shoulders. Let them rest in a comfortable position.', seconds: 60 },
      { title: 'Face and jaw', instruction: 'Notice your forehead, eyes and jaw. Allow space for whatever you feel.', seconds: 60 },
      { title: 'Return to the room', instruction: 'Feel your whole body supported. Look around and move gently when ready.', seconds: 30 },
    ],
  },
  {
    id: 'grounding', title: 'Sense your surroundings',
    description: '2 minutes · Bring attention to the present',
    preparation: 'Keep your eyes open in a comfortable, safe place. Use whichever senses are available to you.',
    steps: [
      { title: 'Look around', instruction: 'Notice a few things you can see. Explore their colours, shapes and textures.', seconds: 30 },
      { title: 'Feel support', instruction: 'Notice your feet on the floor or your hands resting on a surface.', seconds: 30 },
      { title: 'Listen', instruction: 'Notice nearby or distant sounds. If listening is not comfortable, look at an object instead.', seconds: 30 },
      { title: 'Come back', instruction: 'Notice one detail around you, take a natural breath and choose what to do next.', seconds: 30 },
    ],
  },
  {
    id: 'wind-down', section: 'meditation', title: 'Evening wind-down',
    description: '5 minutes · Ease into a quieter evening',
    preparation: 'Sit or lie somewhere comfortable. Let your eyes stay open or softly closed. There is no need to fall asleep.',
    steps: [
      { title: 'Settle into support', instruction: 'Notice where your body meets the bed or chair. Adjust anything that feels uncomfortable.', seconds: 60 },
      { title: 'Let the day rest', instruction: 'Notice a thought about today. You do not need to solve it now. Let your attention return to the support beneath you.', seconds: 60 },
      { title: 'Soften your hands', instruction: 'Let your fingers rest. Notice your jaw and shoulders, and allow them to find a comfortable position.', seconds: 60 },
      { title: 'Follow a natural breath', instruction: 'Notice your breathing as it is. Let each breath arrive and leave without a count.', seconds: 90 },
      { title: 'Stay or return', instruction: 'Take a moment to notice how you feel. Rest here or move gently when you are ready.', seconds: 30 },
    ],
  },
  {
    id: 'box-breathing', section: 'breathing', title: 'Box breathing (4-4-4-4)',
    description: '4-4-4-4 rhythm · Calm stress and steady focus',
    preparation: 'Sit upright on a chair or mat with your shoulders relaxed. If 4 seconds feels too long, breathe comfortably without straining.',
    repeat: 4,
    steps: [
      { title: 'Breathe in', instruction: 'Inhale slowly through your nose for 4 seconds.', seconds: 4 },
      { title: 'Hold', instruction: 'Hold the breath gently without tensing your throat or chest.', seconds: 4 },
      { title: 'Breathe out', instruction: 'Exhale smoothly through your nose or mouth for 4 seconds.', seconds: 4 },
      { title: 'Hold empty', instruction: 'Rest softly at the bottom of the breath for 4 seconds.', seconds: 4 },
    ],
  },
  {
    id: '4-7-8-breathing', section: 'breathing', title: '4-7-8 relaxing breath',
    description: '4-7-8 pattern · Ease tension before sleep',
    preparation: 'Sit or lie down comfortably. Keep your jaw relaxed. Skip or shorten the hold if you feel light-headed.',
    repeat: 4,
    steps: [
      { title: 'Breathe in', instruction: 'Inhale quietly through your nose for 4 seconds.', seconds: 4 },
      { title: 'Hold', instruction: 'Hold your breath gently for 7 seconds without straining.', seconds: 7 },
      { title: 'Breathe out', instruction: 'Exhale slowly and completely for 8 seconds.', seconds: 8 },
    ],
  },
  {
    id: 'anulom-vilom', section: 'breathing', title: 'Anulom Vilom (Alternate nostril)',
    description: '2.5 minutes · Balanced pranayama for calm focus',
    preparation: 'Sit with a straight spine and relaxed shoulders. Keep breathing slow, silent, and comfortable.',
    steps: [
      { title: 'Prepare your seat', instruction: 'Sit upright, rest your left hand on your knee, and bring your right thumb near your right nostril.', seconds: 30 },
      { title: 'Left in, right out', instruction: 'Close right nostril, inhale gently left; close left, exhale smoothly right.', seconds: 60 },
      { title: 'Right in, left out', instruction: 'Inhale gently right, close right, and exhale slowly through the left nostril.', seconds: 60 },
    ],
  },
  {
    id: 'bhramari', section: 'breathing', title: 'Bhramari Pranayama (Humming bee)',
    description: '3 minutes · Gentle humming to quiet a busy mind',
    preparation: 'Sit upright with eyes softly closed. Never press hard on your ears or eyes.',
    steps: [
      { title: 'Settle and relax', instruction: 'Sit comfortably, relax your jaw and face, and close your eyes gently.', seconds: 30 },
      { title: 'Hum on the exhale', instruction: 'Inhale slowly through both nostrils, then keep lips closed and make a soft, steady humming sound as you exhale.', seconds: 120 },
      { title: 'Sit in stillness', instruction: 'Lower your hands to your lap and notice the quiet calm for a few natural breaths.', seconds: 30 },
    ],
  },
  {
    id: 'deep-belly-breathing', section: 'breathing', title: 'Deep belly breathing',
    description: '2 minutes · Easy breathing for kids and seniors',
    preparation: 'Sit in a chair or lie down with one hand on your belly. Keep every breath gentle and unhurried.',
    repeat: 12,
    steps: [
      { title: 'Breathe in', instruction: 'Breathe in slowly so your belly rises gently like a soft balloon.', seconds: 5 },
      { title: 'Breathe out', instruction: 'Breathe out slowly and feel your belly soften back down.', seconds: 5 },
    ],
  },
  {
    id: 'yoga-nidra', section: 'meditation', title: 'Guided Yoga Nidra relaxation',
    description: '4 minutes · Deeply restful lying-down relaxation',
    preparation: 'Lie on your back with a pillow under your knees, or recline comfortably in a chair.',
    steps: [
      { title: 'Settle onto the mat', instruction: 'Let your feet fall slightly outward and rest your arms beside your body.', seconds: 30 },
      { title: 'Three releasing breaths', instruction: 'Take three slow breaths and let your body feel heavy and supported.', seconds: 45 },
      { title: 'Rotate body awareness', instruction: 'Softly relax your toes, legs, belly, chest, hands, shoulders, neck, and face.', seconds: 120 },
      { title: 'Slowly return', instruction: 'Wiggle your fingers and toes gently before opening your eyes.', seconds: 45 },
    ],
  },
];

export function exerciseDuration(exercise: Exercise) {
  return exercise.steps.reduce((total, step) => total + step.seconds, 0) * (exercise.repeat ?? 1);
}

export function exercisePosition(exercise: Exercise, elapsed: number) {
  const duration = exerciseDuration(exercise);
  const time = Math.max(0, Math.min(elapsed, duration));
  if (time >= duration) return null;
  const cycle = exercise.steps.reduce((total, step) => total + step.seconds, 0);
  let offset = time % cycle;
  for (const step of exercise.steps) {
    if (offset < step.seconds) return { step, remaining: Math.ceil(step.seconds - offset) };
    offset -= step.seconds;
  }
  return null;
}

export function clockTime(seconds: number) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
