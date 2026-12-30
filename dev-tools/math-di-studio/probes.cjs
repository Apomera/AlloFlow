'use strict';
// Each observation points to a particular prerequisite or to an in-place repair.
// Last two entries are a new context for the later, unscored retention conversation.
const probes = {
 parts: [
  ['Count out seven counters. How many did you set out?', '7', null, 'Move one object for every number word. Repeat the last number for the total.'],
  ['Push the seven counters closer together. How many now?', 'Still 7', null, 'Spread them out again and match them one to one. Nothing was added or removed.'],
  'Nine blocks are in two cups. One cup has four. How many are in the other cup?', 5
 ],
 ten: [
  ['Build a full frame with two rows of five. How many spaces?', '10', null, 'Trace the two rows. Put one counter in each space.'],
  ['Show six as two and another part. What is the other part?', '4', 'parts', 'Cover two of the six and count the rest.'],
  'Seven tickets are sold. How many more will fill a row of ten seats?', 3
 ],
 teen: [
  ['How many ones fill a ten-frame?', '10', 'ten', 'Fill both rows. Name the whole group as one ten.'],
  ['Count forward three steps starting after ten.', '11, 12, 13', 'line', 'Point to ten. Say the next number only after moving one space.'],
  'A packet holds ten seeds. You have two more. How many seeds altogether?', 12
 ],
 bridge: [
  ['How many more does eight need to make ten?', '2', 'ten', 'Fill only the two empty spaces. Count the counters you moved.'],
  ['Split five counters. Move two. How many have not moved?', '3', 'parts', 'Mark the two moved counters and count the rest.'],
  ['What do one full ten and four ones make?', '14', 'teen', 'Keep the group of ten intact. Count on four ones.'],
  'A carton has nine eggs. You add eight more eggs to the collection. How many eggs in all?', 17
 ],
 back: [
  ['Take the loose ones from fourteen. How many did you take?', '4', 'teen', 'Build fourteen with a full frame and four extras.'],
  ['You must remove seven. Four are gone. How many more must go?', '3', 'parts', 'Split seven into a removed part and a remaining part.'],
  'There were sixteen cards. Nine were handed out. How many are left?', 7
 ],
 trade: [
  ['Show 36 in tens and ones.', '3 tens, 6 ones', 'teen', 'Make groups of ten. Set the loose ones beside the groups.'],
  ['Six ones and seven ones make how many ones?', '13', 'bridge', 'Use four of the seven to complete a new ten. Keep three outside.'],
  'There are 46 shells. You collect 9 more. How many shells now?', 55
 ],
 groups: [
  ['Make three groups of two. Are they equal?', 'Three equal pairs', null, 'Deal one counter per group each round. Compare the groups.'],
  ['Count by twos to eight.', '2, 4, 6, 8', 'line', 'Take two single jumps at a time. Say each landing number.'],
  'Five boxes have six crayons each. How many crayons in all?', 30
 ],
 share: [
  ['Build three groups of four. How many in all?', '12', 'groups', 'Count the objects in one row. Add that amount for each row.'],
  ['One team has three counters and another has five. Move one to make the shares equal.', '4 each', 'parts', 'Give one from the larger group to the smaller. Recount both groups.'],
  'Share 21 cards equally among seven players. How many cards per player?', 3
 ],
 half: [
  ['Fold a paper strip in half. How can you tell the parts are equal?', 'The ends meet and the parts match', null, 'Fold again so one part covers the other exactly.'],
  ['Share eight counters between two people equally.', '4 each', 'share', 'Alternate between two piles. Check the piles match.'],
  'Half of 28 chairs are occupied. How many people are seated?', 14
 ],
 tenths: [
  ['Point to three tenths of a strip with ten equal sections.', '3 of the 10 sections', 'ten', 'Point to the whole strip, then count three equal parts.'],
  ['How many little squares in two columns of ten?', '20', 'groups', 'Count one complete column at a time, in tens.'],
  'An indicator shows 0.5 of a full charge. What percent is that?', 50
 ],
 story: [
  ['Five birds were here. Two joined. Now there are seven. What were the start and total?', '5 and 7', null, 'Act out the story. Pause before the change and again at the end.'],
  ['The whole is thirteen. Seven are in one part. How many in the other?', '6', 'back', 'Remove the known part from the whole. Pass through ten.'],
  'Four runners started. More joined. There are eleven now. How many joined?', 7
 ],
 box: [
  ['Do both sides of 9 + 4 = 13 have the same value?', 'Yes, both equal 13', 'bridge', 'Build the left and right sides with counters. Match them.'],
  ['There are fifteen in all and eight are visible. Which part is unknown?', 'The hidden part, 7', 'story', 'Cover the missing part of a bar. Name the total and the visible part.'],
  'A number plus six equals fifteen. What is the number?', 9
 ],
 line: [
  ['Which number comes just after six?', '7', null, 'Touch six, then touch the next mark to the right.'],
  ['Move a counter forward two spaces from zero. How many spaces did you cross?', '2', null, 'Show one jump at a time. Do not count the starting mark as a jump.'],
  'Start on three. Move five spaces to the right. Where do you stop?', 8
 ],
 columns: [
  ['How many tens and ones are in 25?', '2 tens, 5 ones', 'teen', 'Bundle groups of ten. Put loose ones in a separate column.'],
  ['What is three ones plus four ones?', '7 ones', 'line', 'Start at three and count on four. Name the unit as ones.'],
  'A class has 32 pencils and gets 16 more. How many now?', 48
 ],
 unbundle: [
  ['Show 32 as two tens and some ones. How many ones?', '12', 'trade', 'Open one of the three tens. Combine it with the original two ones.'],
  ['What is twelve minus five?', '7', 'back', 'Remove two first, then three more from ten.'],
  'A shop has 51 apples and sells 7. How many remain?', 44
 ],
 quarters: [
  ['Fold a strip in half and then in half again. How many equal parts?', '4', 'half', 'Open the strip. Match the parts to check equal size.'],
  ['Share eight counters across four groups. How many in each?', '2', 'share', 'Put one in every row before dealing again.'],
  'A quarter of 20 tiles are green. How many are green?', 5
 ],
 fraction: [
  ['What is one quarter of twelve?', '3', 'quarters', 'Split twelve into four equal rows. Count one row.'],
  ['How many objects are in two rows of three?', '6', 'groups', 'Count all the objects in both selected rows.'],
  'Three quarters of 36 seats are taken. How many seats are taken?', 27
 ],
 factor: [
  ['What is fifteen shared equally among three groups?', '5', 'share', 'Share one at a time across the three groups. Count one group.'],
  ['How can multiplication check that answer?', '3 × 5 = 15, or 5 × 3 = 15', 'groups', 'Multiply the number of groups by the size of each group.'],
  'Six equal bags contain 30 buttons. How many buttons per bag?', 5
 ]
};
const goals={
 parts:'Separate a set into two parts and show how the parts still make the whole.',
 ten:'Find the missing part of ten by counting the unfilled spaces.',
 teen:'Hold ten as one full unit and count on the extra ones.',
 bridge:'Split the second addend to finish a ten. Keep track of the ones left outside.',
 back:'Break the amount being subtracted into the part that reaches ten and the part still to remove.',
 trade:'Exchange ten loose ones for one ten without changing the total.',
 groups:'Connect the number of equal groups and the size of each group to their product.',
 share:'Distribute a whole set equally. Use multiplication to check the size of each share.',
 half:'Make two equal parts and identify the amount in one of them.',
 tenths:'Connect each tenth of a whole to ten out of one hundred equal parts.',
 story:'Identify the start, total and unknown change before choosing an operation.',
 box:'Find a missing addend and verify that both sides of the equation have equal value.',
 line:'Count spaces moved from a starting number without counting the start as a jump.',
 columns:'Add tens to tens and ones to ones. Combine the two place values.',
 unbundle:'Exchange one ten for ten ones, then subtract from the loose ones.',
 quarters:'Share a set equally among four groups. Name the size of one quarter.',
 fraction:'Find the size of one quarter first. Then count the requested number of quarters.',
 factor:'Find an unknown group size by dividing. Multiply to check the result.'
};
module.exports = function prepareProbes(id) {
 const entries = probes[id];
 if (!entries) return require('./skill_adapter.cjs').adaptedProbes(id);
 return {
  goal:goals[id],
  probes: entries.slice(0,-2).map(([ask,expected,skill,repair])=>({ask,expected,skill,repair})),
  later: {question:entries.at(-2),answer:entries.at(-1)}
 };
};
