// Progress → XP, a level and badges (used by the launchers), and the kit list.

const XP_LESSON = 100, XP_CHECK = 25, XP_LEVEL = 400;
/** progress → { xp, level, into (XP inside this level), next (XP to the next level) } */
export function levelOf(lessonsDone, checksDone) {
  const xp = lessonsDone * XP_LESSON + checksDone * XP_CHECK;
  return { xp, level: 1 + Math.floor(xp / XP_LEVEL), into: xp % XP_LEVEL, next: XP_LEVEL - (xp % XP_LEVEL) };
}

/** [name, how to unlock, unlocked?, svg path] */
export const badgesOf = (finished, total, checks) => [
  ['First light', 'Finish your first lesson', finished >= 1, 'M12 3v3M5 6l2 2M19 6l-2 2M8 14a4 4 0 1 1 8 0c0 2-2 3-2 5h-4c0-2-2-3-2-5z'],
  ['Wired up', 'Finish 5 lessons', finished >= 5, 'M4 12h4l2-5 4 10 2-5h4'],
  ['Builder', 'Tick 10 build checks', checks >= 10, 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z'],
  ['Code master', 'Finish every lesson', finished === total, 'M8 8l-4 4 4 4M16 8l4 4-4 4M13 5l-2 14'],
];

export const KITS = [
  { id: 'robo-coders', name: 'Robo Coders kit', blurb: 'An ESP32 robot car with 17 plug-in modules: LEDs, sensors, a screen and four motors.', ready: true, thumb: 'base' },
  { id: 'rc', name: 'ESP32 Board kit', blurb: 'The Robo Coders ESP32 board on its battery box: two 18650s inside, Type-C charging and the power switch on the side, two motors on an L293D.', ready: true, thumb: 'rc_board+', rc: true },
  { id: 'jr', name: 'Jr. Explorer kit', blurb: 'No code needed. Plug in a button and a light, press, and watch it work. Two inputs steer a motor.', ready: true, thumb: 'jr_board', jr: true },
];
