// Tech Explorers books: each lesson ends with a short quiz on what it taught (Learn, then Quiz, then the next lesson unlocks).
// { lessonId: [{ q, opts, a (index of the right option), why }] }
export const TE_QUIZ = {
  'l1-blink': [
    { q: 'What keeps the LED on the LED module safe?', opts: ['The resistor R1', 'The battery', 'The wait block'], a: 0, why: 'R1 limits the current so the LED does not burn out.' },
    { q: 'Which block turns the LED on?', opts: ['wait 1 second', 'set digital pin 13 high', 'set digital pin 13 low'], a: 1, why: 'High switches the pin on, so the LED lights.' },
    { q: 'What does the "wait" block do?', opts: ['Turns the LED off', 'Pauses the program for some seconds', 'Repeats the program'], a: 1, why: 'Without the waits, the blink would be too fast to see.' },
  ],
  'l1-chase': [
    { q: 'In the chase pattern, how many LEDs are on at a time?', opts: ['All three', 'Two', 'Only one'], a: 2, why: 'One on at a time makes the light seem to run along the row.' },
    { q: 'How do you make the light run faster?', opts: ['Make the waits shorter', 'Make the waits longer', 'Add more LEDs'], a: 0, why: 'Shorter waits mean each LED is on for less time.' },
    { q: 'Which port is the green LED plugged into?', opts: ['D23', 'D32', 'D13'], a: 2, why: 'Red is on D23, yellow on D32 and green on D13.' },
  ],
  'l1-doorbell': [
    { q: 'What switches the buzzer on the buzzer module?', opts: ['A resistor', 'A transistor', 'The push button'], a: 1, why: 'The ESP32 pin drives the transistor, and the transistor switches the buzzer.' },
    { q: 'What does the "play tone" block set?', opts: ['The note and how long it plays', 'The LED colour', 'The volume only'], a: 0, why: 'You choose the note (its frequency) and the time.' },
    { q: 'Which note is the "ding"?', opts: ['G4, 392 Hz', 'C5, 523 Hz', 'A4, 440 Hz'], a: 1, why: 'Ding is the high note, C5. Dong is the lower G4.' },
  ],
  'l1-button-led': [
    { q: 'Is the push button an input or an output?', opts: ['An output', 'An input', 'A power supply'], a: 1, why: 'The ESP32 reads the button, so it is an input.' },
    { q: 'What does "read digital pin" give while the button is pressed?', opts: ['1', '0', '13'], a: 0, why: 'Pressed reads 1, released reads 0.' },
    { q: 'Which block picks between two things to do?', opts: ['wait', 'forever', 'if … then … else'], a: 2, why: 'If the button reads 1, light the LED, else switch it off.' },
  ],
  'l2-night-light': [
    { q: 'What does the LDR module\'s digital output read in the dark?', opts: ['1', '0', '100'], a: 1, why: 'Bright light reads 1, darkness reads 0.' },
    { q: 'What should you do before writing the night-light program?', opts: ['Calibrate: find your bright and dark values', 'Unplug the LED', 'Turn on the buzzer'], a: 0, why: 'Every room is different, so check your own readings first.' },
    { q: '"if read digital pin IO34 = 0" means…', opts: ['If it is bright', 'If the LED is on', 'If it is dark'], a: 2, why: '0 from the LDR means dark, so the LED should glow.' },
  ],
  'l2-light-display': [
    { q: 'Which port does the OLED display use?', opts: ['The I2C port', 'D13', 'The RGY port'], a: 0, why: 'The OLED talks to the ESP32 over I2C.' },
    { q: 'You used "oled print". What puts it on the screen?', opts: ['wait 1 second', 'refresh oled display', 'set digital pin high'], a: 1, why: 'Print draws into memory; refresh shows it.' },
    { q: 'Each line of text is 16 pixels lower. Where is the third line?', opts: ['y = 16', 'y = 48', 'y = 32'], a: 2, why: 'Lines start at y = 0, 16, 32.' },
  ],
  'l2-hand-wave': [
    { q: 'What does the IR sensor\'s LED shine?', opts: ['Invisible infrared light', 'Red light you can see', 'Sound'], a: 0, why: 'The receiver catches the infrared that bounces back.' },
    { q: 'Which card can the IR sensor see from further away?', opts: ['Black', 'White', 'Both the same'], a: 1, why: 'White bounces back the most infrared; black soaks it up.' },
    { q: 'How do you change how far the IR sensor can see?', opts: ['Change the wait time', 'Turn the R6 trimmer', 'Move it to D13'], a: 1, why: 'The trimmer sets the distance at which it answers yes.' },
  ],
  'l2-smart-traffic': [
    { q: 'Which port is the traffic light module on?', opts: ['I2C', 'ULTRASONIC', 'RGY'], a: 2, why: 'RGY: D23 red, D33 yellow, D32 green.' },
    { q: 'How long does the yellow light stay on?', opts: ['2 seconds', '5 seconds', '10 seconds'], a: 0, why: 'Green 5 s, yellow 2 s, red 5 s.' },
    { q: 'What must happen before the next light comes on?', opts: ['The OLED turns off', 'Switch the current light off', 'All lights turn on'], a: 1, why: 'Only one light should be on at a time.' },
  ],
  'l3-pattern': [
    { q: 'Which pins drive the left wheels?', opts: ['IO26 and IO25', 'IO27 and IO14', 'IO34 and IO35'], a: 1, why: 'IO27/IO14 are the left wheels, IO26/IO25 the right.' },
    { q: 'How does the robot spin clockwise?', opts: ['Left forward, right backward', 'Both sides forward', 'Both sides backward'], a: 0, why: 'Opposite directions make it turn on the spot.' },
    { q: 'The corners are not 90°. What do you adjust?', opts: ['The forward speed', 'The forever loop', 'The 0.5 s turn wait'], a: 2, why: 'A longer or shorter turn wait changes the angle.' },
  ],
  'l3-manual': [
    { q: 'With momentary control, when does the robot move?', opts: ['Only while the button is held', 'After you press once', 'All the time'], a: 0, why: 'Let go and it stops at once: no runaway robot.' },
    { q: 'Why does the button feel instant?', opts: ['It has its own battery', 'The forever loop checks it many times a second', 'The wheels are small'], a: 1, why: 'The loop reads the button again and again.' },
    { q: 'Which pin does the program read for the button?', opts: ['IO34', 'IO13', 'IO35'], a: 2, why: 'The button is on the D35 port.' },
  ],
  'l3-distance-alarm': [
    { q: 'Which pins does the ultrasonic sensor use?', opts: ['TRIG D19, ECHO D18', 'TRIG D13, ECHO D23', 'The I2C port'], a: 0, why: 'It sits on the ULTRASONIC port.' },
    { q: 'Why store the reading in the "distance" variable?', opts: ['To make the beep louder', 'One reading per loop, used everywhere', 'To turn the OLED on'], a: 1, why: 'Every check in the loop uses the same reading.' },
    { q: 'What happens within 5 cm?', opts: ['Green and a slow beep', 'Yellow and fast beeps', 'Red and a constant buzz'], a: 2, why: 'The alert gets stronger as the object comes closer.' },
  ],
  'l3-obstacle': [
    { q: 'At what distance does the robot stop and turn?', opts: ['Closer than 20 cm', 'Closer than 50 cm', 'Closer than 5 cm'], a: 0, why: 'Under 20 cm it stops, turns right and carries on.' },
    { q: 'Why use custom blocks like drive_forward?', opts: ['They make the robot faster', 'The main program reads like a story', 'They save battery'], a: 1, why: 'Each one hides the 4 motor pins behind a clear name.' },
    { q: 'How does the robot turn right?', opts: ['Both wheels backward', 'Right wheels forward, left stopped', 'Left wheels forward, right stopped'], a: 2, why: 'Only the left side drives, so it swings right.' },
  ],
  'l3-line': [
    { q: 'What does an IR sensor read over the black tape?', opts: ['1', '0', 'It depends on the speed'], a: 0, why: 'Black tape reads 1, the white floor reads 0.' },
    { q: 'Both sensors read 0. What does the robot do?', opts: ['Turn left', 'Go straight', 'Stop'], a: 1, why: 'The tape is between the sensors, so it is on track.' },
    { q: 'What should you do first?', opts: ['Remove one sensor', 'Paint the floor black', 'Calibrate both trimmers over the floor and the tape'], a: 2, why: 'Each sensor must tell white from black.' },
  ],
};
