/**
 * SYNC FLOW – Workout Routine Templates
 * Step 7.2: Exercise Library & Guided Workout Routines
 *
 * Predefined structured routine templates linking to exercise catalog items.
 * Static catalog definitions with zero fabricated completion or telemetry data.
 */

export const WORKOUT_ROUTINES = [
  {
    id: 'rt_desk_reset',
    title: '5-Minute Desk Reset',
    tagline: 'Quick micro-break to release neck, wrist, and upper-back tension.',
    categories: ['Stretching', 'Relaxation'],
    estimatedMinutes: 5,
    difficulty: 'Beginner',
    equipment: 'No equipment',
    isDeskFriendly: true,
    description: 'Designed specifically for desk workers to counter prolonged sitting posture, eye fatigue, and shoulder tightness in 5 minutes.',
    movements: [
      {
        exerciseId: 'ex_neck_rolls_01',
        title: 'Seated Neck & Cervical Rolls',
        guidance: '1 set of 5 gentle rolls per direction',
        restSeconds: 15
      },
      {
        exerciseId: 'ex_wrist_forearm_stretch_02',
        title: 'Desk Wrist & Forearm Extension',
        guidance: '1 set holding 20 seconds each hand',
        restSeconds: 15
      },
      {
        exerciseId: 'ex_cat_cow_seated_04',
        title: 'Seated Cat-Cow Breath Flow',
        guidance: '1 set of 8 breath-synchronized cycles',
        restSeconds: 20
      },
      {
        exerciseId: 'ex_box_breathing_reset_16',
        title: 'Box Breathing Autonomic Reset (4-4-4-4)',
        guidance: '1 set of 4 slow cycles (around 60 seconds)',
        restSeconds: 0
      }
    ]
  },
  {
    id: 'rt_gentle_stretch',
    title: '10-Minute Gentle Stretch',
    tagline: 'Full-body restorative mobility and gentle range-of-motion sequence.',
    categories: ['Stretching', 'Flexibility'],
    estimatedMinutes: 10,
    difficulty: 'Beginner',
    equipment: 'No equipment',
    isDeskFriendly: true,
    description: 'A soothing sequence focusing on releasing spine, hip, and shoulder stiffness without demanding high exertion or special gear.',
    movements: [
      {
        exerciseId: 'ex_neck_rolls_01',
        title: 'Seated Neck & Cervical Rolls',
        guidance: '1 set of 6 controlled rotations',
        restSeconds: 15
      },
      {
        exerciseId: 'ex_cat_cow_seated_04',
        title: 'Seated Cat-Cow Breath Flow',
        guidance: '2 sets of 8 smooth repetitions',
        restSeconds: 30
      },
      {
        exerciseId: 'ex_standing_quad_stretch_13',
        title: 'Supported Standing Quad & Hip Flexor Stretch',
        guidance: '1 set holding 30 seconds per leg',
        restSeconds: 20
      },
      {
        exerciseId: 'ex_chest_doorway_opener_15',
        title: 'Doorway Pec & Chest Opener',
        guidance: '1 sustained hold of 30 seconds per lead foot',
        restSeconds: 20
      },
      {
        exerciseId: 'ex_box_breathing_reset_16',
        title: 'Centering Breath Close',
        guidance: '4 cycles of calming box breathing',
        restSeconds: 0
      }
    ]
  },
  {
    id: 'rt_beginner_fullbody',
    title: 'Beginner Full-Body Movement',
    tagline: 'Foundational bodyweight movements to build functional coordination.',
    categories: ['Strength', 'Cardio', 'Flexibility'],
    estimatedMinutes: 15,
    difficulty: 'Beginner',
    equipment: 'No equipment',
    isDeskFriendly: false,
    description: 'An accessible introductory session activating major muscle groups with safe, scalable bodyweight exercises and gentle cardio intervals.',
    movements: [
      {
        exerciseId: 'ex_marching_high_knees_07',
        title: 'Standing March with High Knees',
        guidance: '2 sets of 45 seconds steady pace',
        restSeconds: 30
      },
      {
        exerciseId: 'ex_chair_squats_10',
        title: 'Desk Chair Box Squats',
        guidance: '2 sets of 10–12 controlled reps',
        restSeconds: 45
      },
      {
        exerciseId: 'ex_desk_wall_pushups_11',
        title: 'Incline Desk / Wall Push-Ups',
        guidance: '2 sets of 8–10 controlled reps',
        restSeconds: 45
      },
      {
        exerciseId: 'ex_figure_four_seated_14',
        title: 'Seated Figure-4 Piriformis Stretch',
        guidance: '1 set of 40 seconds per side',
        restSeconds: 30
      },
      {
        exerciseId: 'ex_box_breathing_reset_16',
        title: 'Cool-down Restorative Breathing',
        guidance: '4 cycles of deep breathing',
        restSeconds: 0
      }
    ]
  },
  {
    id: 'rt_yoga_flow',
    title: 'Yoga & Relaxation Flow',
    tagline: 'Mindful breath-linked postures for mental clarity and flexibility.',
    categories: ['Yoga', 'Flexibility', 'Relaxation'],
    estimatedMinutes: 12,
    difficulty: 'Intermediate',
    equipment: 'No equipment',
    isDeskFriendly: false,
    description: 'A calming and grounding flow combining classic yoga postures with breath regulation to de-escalate workday stress and loosen joints.',
    movements: [
      {
        exerciseId: 'ex_cat_cow_seated_04',
        title: 'Seated Cat-Cow Breath Flow',
        guidance: '1 set of 8 breath cycles',
        restSeconds: 20
      },
      {
        exerciseId: 'ex_downward_dog_wall_06',
        title: 'Wall-Supported Downward Dog',
        guidance: '2 sets holding 30–40 seconds',
        restSeconds: 30
      },
      {
        exerciseId: 'ex_warrior_two_05',
        title: 'Warrior II (Virabhadrasana II)',
        guidance: '2 sets holding 30 seconds per side',
        restSeconds: 30
      },
      {
        exerciseId: 'ex_legs_up_wall_18',
        title: 'Legs-Up-The-Wall Restorative Inversion',
        guidance: '1 set holding 3 minutes',
        restSeconds: 20
      },
      {
        exerciseId: 'ex_box_breathing_reset_16',
        title: 'Final Prana & Box Breathing Regulation',
        guidance: '1 set of 5 deep breath cycles',
        restSeconds: 0
      }
    ]
  },
  {
    id: 'rt_cardio_starter',
    title: 'Cardio Starter',
    tagline: 'Low-impact aerobic circuit to safely elevate heart rate and stamina.',
    categories: ['Cardio'],
    estimatedMinutes: 10,
    difficulty: 'Beginner',
    equipment: 'No equipment',
    isDeskFriendly: false,
    description: 'A knee-friendly, low-to-moderate impact cardio circuit designed to energize circulation and stamina without heavy joint jarring.',
    movements: [
      {
        exerciseId: 'ex_marching_high_knees_07',
        title: 'Cardio Marching Warm-up',
        guidance: '2 sets of 60 seconds with steady arm swing',
        restSeconds: 30
      },
      {
        exerciseId: 'ex_jumping_jacks_low_impact_08',
        title: 'Low-Impact Step Jacks',
        guidance: '3 sets of 45 seconds rhythmic stepping',
        restSeconds: 30
      },
      {
        exerciseId: 'ex_standing_quad_stretch_13',
        title: 'Cool-down Lower Body Stretch',
        guidance: '1 hold of 30 seconds per side',
        restSeconds: 0
      }
    ]
  },
  {
    id: 'rt_strength_foundations',
    title: 'Strength Foundations',
    tagline: 'Core, upper-body, and lower-body stability using bodyweight mechanics.',
    categories: ['Strength'],
    estimatedMinutes: 15,
    difficulty: 'Intermediate',
    equipment: 'No equipment',
    isDeskFriendly: false,
    description: 'A progressive bodyweight strength routine focused on building foundational core endurance, posterior chain stability, and upper push capacity.',
    movements: [
      {
        exerciseId: 'ex_desk_wall_pushups_11',
        title: 'Incline Desk / Wall Push-Ups',
        guidance: '3 sets of 10–12 strict repetitions',
        restSeconds: 45
      },
      {
        exerciseId: 'ex_chair_squats_10',
        title: 'Desk Chair Box Squats',
        guidance: '3 sets of 12 repetitions',
        restSeconds: 45
      },
      {
        exerciseId: 'ex_standing_quad_stretch_13',
        title: 'Standing Quad & Hip Flexor Stretch',
        guidance: '1 set of 30 seconds per leg',
        restSeconds: 30
      },
      {
        exerciseId: 'ex_chest_doorway_opener_15',
        title: 'Doorway Pec & Chest Opener',
        guidance: '1 set holding 30 seconds',
        restSeconds: 0
      }
    ]
  }
];
