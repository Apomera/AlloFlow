'use strict';

// Listen to the familiar speaker again, then use the words in a new situation.
// Each row is [question, best response, two alternatives, explanation]. The
// engine rotates the answers and remembers the variant for later practice.
module.exports = {
  hello: [
    ['When would you say this?', 'You meet a new classmate.', 'You leave a message.', 'You ask for directions.', 'You can say this when someone introduces you.'],
    ['A new classmate says this to you. What could you say back?', 'Nice to meet you, too.', 'See you next week.', 'Is that the fare?', '“Too” means you feel the same way.']
  ],
  visit: [
    ['Your reminder says 10:00. Which words match?', 'Ten o’clock', 'Ten past one', 'Half past ten', 'The two zeros mean the hour has just started.']
  ],
  leave: [
    ['Which reply helps you find the exit?', 'Turn left at the desk.', 'We open at ten.', 'The bus costs two dollars.', '“Turn left” tells you which way to go.']
  ],
  contact: [
    ['The last four numbers are zero, one, four, eight. Which number ends that way?', '207-555-0148', '207-555-0184', '207-555-0145', 'Read the last four digits back in order, 0 1 4 8.']
  ],
  ask: [
    ['What would help this listener?', 'Pause between phrases.', 'Speak faster.', 'Turn up the volume.', 'Pauses give the listener time to understand.']
  ],
  library: [
    ['Which reply gives directions?', 'Go past the park and turn right.', 'It opens this morning.', 'You can borrow three books.', '“Where” asks about a place.']
  ],
  meeting: [
    ['What should the person at the desk ask next?', 'Which language do you speak?', 'What bus do you take?', 'Where do you work?', 'An interpreter helps people speak with each other across languages.']
  ],
  fare: [
    ['Which answer gives a fare in this example?', 'Two dollars', 'Two stops', 'Two minutes', 'A fare is the price of a ride. Check the current fare for your trip.']
  ],
  rent: [
    ['Which reply tells you when to pay?', 'On the first of each month.', 'By check or online.', 'At the front desk.', 'A due date tells you when a payment must arrive.']
  ],
  thanks: [
    ['Someone thanks you. What could you say back?', 'You’re welcome.', 'Where is it?', 'I need help.', '“You’re welcome” is a reply to “Thank you.”']
  ],
  study: [
    ['What is the learner working toward?', 'A high school credential', 'A library card', 'A driving permit', 'The learner names a diploma as the goal.'],
    ['Which question could help this learner plan the next step?', 'When is the HiSET study group?', 'What time is the bus?', 'What day is rent due?', 'A HiSET study group practices skills for the exam.']
  ],
  homework: [
    ['Which sentence tells the teacher exactly what is hard?', 'I need help with question three.', 'I brought a pencil.', 'I have class on Tuesday.', 'A question number shows the teacher where to start.'],
    ['What could the teacher ask next?', 'Which part is hard?', 'Which bus is yours?', 'Which day is payday?', 'Point to the part of the assignment you want to discuss.']
  ],
  spelling: [
    ['Which reply gives the spelling of “desk”?', 'D-E-S-K', 'A table for work', 'Next to the door', 'Spelling gives the letters in order.'],
    ['You hear L, A, B. What do you write?', 'LAB', 'BAL', 'LAP', 'The last letter is B. Keep the letters in the order you hear them.']
  ],
  lab: [
    ['A practice sign says “Open 9 AM to 3 PM.” When does the lab close?', '3:00 PM', '9:00 AM', '3:00 AM', 'The second time shows when the lab closes in this example.'],
    ['The tutor says “We close at noon.” What time is that?', '12 PM', '12 AM', '2 PM', 'Noon is the middle of the day.']
  ],
  computer: [
    ['The desk says “Bring it back by four.” What should you do?', 'Return the Chromebook by four.', 'Pick it up at five.', 'Keep it overnight.', 'When you borrow something, you agree to return it.'],
    ['Which answer tells you where to go?', 'Ask at the front desk.', 'For two hours.', 'Before the next class.', '“Where” asks for a place.']
  ],
  login: [
    ['A tutor shows you the sign-in page. Who should type your password?', 'I should type it myself.', 'The tutor should type it.', 'A classmate should type it.', 'Ask for help finding the box. Keep your password private.'],
    ['You are done with a borrowed computer. What should you do?', 'Sign out of your account.', 'Turn down the sound.', 'Move the mouse.', 'Sign out so the next person cannot use your account.']
  ],
  headphones: [
    ['Which item lets you listen without disturbing the class?', 'Headphones', 'A keyboard', 'A charger', 'Headphones play sound close to your ears.'],
    ['You have headphones but hear nothing. What could you ask?', 'Can you help me check the sound?', 'Can you check my spelling?', 'Can I move this chair?', 'Ask about the sound when you cannot hear the lesson.']
  ],
  absent: [
    ['Today is Monday. Which class will the learner miss?', 'Tuesday', 'Monday', 'Sunday', 'Tomorrow is the day after today.'],
    ['Which question helps the learner catch up?', 'What work will I miss?', 'Where did I sit today?', 'When was the last break?', 'Ask for the work you can do while you are away.']
  ],
  freedom: [
    ['Which word has a meaning close to freedom?', 'Liberty', 'Capital', 'Election', 'Liberty is another word for freedom.']
  ],
  capital: [
    ['Which words on a map name the national capital?', 'Washington, D.C.', 'Portland, Maine', 'New York City', 'Washington, D.C. is the U.S. capital.']
  ],
  flag: [
    ['A picture has red and white stripes. What color goes behind the white stars?', 'Blue', 'Green', 'Yellow', 'The U.S. flag has white stars on a blue background.']
  ],
  walk: [
    ['In the recording, which light does the person wait for?', 'A white walk light', 'A yellow light', 'A raised hand', 'Listen for the word “white” before “walk light.”']
  ],
  wait: [
    ['In the example, where does the person wait?', 'On the sidewalk', 'In the street', 'On the bus', 'The speaker says to wait on the sidewalk.']
  ],
  'snow-ban': [
    ['Which information would answer this question?', 'Tonight’s parking rules', 'Tomorrow’s bus fare', 'Yesterday’s temperature', 'Check a current city notice for parking restrictions and times.']
  ],
  hands: [
    ['Which two things does the speaker name?', 'Soap and water', 'A cup and a plate', 'A towel and a brush', 'Listen for “soap and warm water.”']
  ],
  pharmacy: [
    ['Which reply tells you where to go?', 'Across the street from the clinic.', 'At five this afternoon.', 'For ten minutes.', '“Nearest” asks about a place close to you.']
  ],
  interpreter: [
    ['What information can help staff find an interpreter?', 'The language you want to use', 'The number of your bus', 'Your work schedule', 'Tell staff which language you prefer.']
  ],
  shift: [
    ['What does the worker want to record?', 'When work starts', 'When the bus comes', 'When the store closes', 'To clock in means to record the start of work.']
  ],
  medicine: [
    ['What is the speaker asking about?', 'How often to take it', 'Where to buy it', 'How much it costs', '“How many times a day” asks how often. Ask your pharmacist about your own medicine.']
  ],
  symptoms: [
    ['Which two things did the caller report?', 'Fever and cough', 'Fever and back pain', 'Cough and sore feet', 'The caller names both a fever and a cough.']
  ],
  allergy: [
    ['What is the speaker telling the care team about?', 'An allergy', 'A new address', 'A missed visit', '“Allergic” tells the care team about a reaction to something.']
  ],
  reschedule: [
    ['What would help the caller?', 'A different appointment time', 'A copy of the bill', 'Directions to the clinic', 'To reschedule means to change the date or time.']
  ],
  resume: [
    ['What information might an employer find on this document?', 'Skills and work experience', 'A bus timetable', 'A weekly shopping list', 'A resume describes skills, education and experience.']
  ],
  team: [
    ['Which example shows teamwork?', 'We shared tasks to finish an order.', 'I read the schedule.', 'I arrived early.', 'Sharing tasks shows how people work together.']
  ],
  schedule: [
    ['Which answer tells the worker when to expect the schedule?', 'I will post it on Friday.', 'I keep it by the door.', 'I print two copies.', 'The question asks when. Friday gives a day.']
  ],
  'job-form': [
    ['Which reply helps the person finish the form?', 'The date box is still empty.', 'The meeting is in May.', 'The bus stops here.', 'An empty box may need an answer.']
  ],
  payday: [
    ['Where does direct deposit send your pay?', 'To your account', 'To a mailbox', 'To the front desk', 'Direct deposit sends pay electronically to an account.']
  ],
  safety: [
    ['Which reply offers the help the worker asked for?', 'Let’s review the safety signs together.', 'Payday is Friday.', 'Lunch starts at noon.', 'The worker asked to learn the safety rules for this area.']
  ],
  'follow-up': [
    ['Which message would fit after the interview?', 'I enjoyed learning about the job.', 'Can I borrow a library book?', 'What time is my class?', 'A follow-up message can thank the interviewer and mention the job.']
  ]
};
