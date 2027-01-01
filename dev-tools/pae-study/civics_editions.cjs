'use strict';

// Original study prompts indexed by topic. A position in each array is the
// corresponding USCIS question number. Numeric VALUES are local recording IDs,
// never the question number. Strings point to extra text cards below.
// Cross-check both topic and response count when revising this mapping.
// Reference sheets reviewed 2026-12-31 (Portland, Maine):
// https://www.uscis.gov/sites/default/files/document/questions-and-answers/OoC_100_Questions_2008_Civics_Test_V1.pdf
// https://www.uscis.gov/sites/default/files/document/questions-and-answers/2025-Civics-Test-128-Questions-and-Answers.pdf
// https://www.uscis.gov/sites/default/files/document/questions-and-answers/OoC_65-20_Questions_2008_Civics_Test-large_V1.pdf
const index = {
  2008: [
    /*   1 */ 2, 3, 'wePeople', 'amendment', 'firstTen', 'firstRight', 7, 8, 10, 11,
    /*  11 */ 12, 13, 'oneBranch', 'checks', 'executiveHead', 18, 19, 21, 22, 23,
    /*  21 */ 24, 25, 28, 'senatorRepresents', 35, 36, 'electionMonth', 38, 39, 40,
    /*  31 */ 'succession', 42, 'signature', 'veto', 48, 49, 51, 52, 'justicesNow', 57,
    /*  41 */ 58, 59, 60, 61, 62, 'presidentParty', 31, 'votingAmendment', 70, 64,
    /*  51 */ 'twoRights', 66, 'onePromise', 'age', 69, 72, 'registerWhen', 75, 74, 76,
    /*  61 */ 77, 78, 79, 80, 81, 'writtenYear', 82, 84, 'father', 'firstPresident',
    /*  71 */ 90, 91, 92, 93, 94, 95, 99, 100, 'wilson', 105,
    /*  81 */ 'axis', 'eisenhowerWar', 'coldWar', 'civilMovement', 113, 115, 116, 117, 'pacific', 118,
    /*  91 */ 125, 'canada', 'mexico', 119, 'statue', 121, 122, 123, 126, 128,
  ],
  2025: [
    /*   1 */ 1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    /*  11 */ 'declarationRights', 12, 13, 14, 15, 16, 17, 18, 19, 20,
    /*  21 */ 21, 22, 23, 24, 25, 'houseTerm', 'twoSenators', 'equalStates', 28, 31,
    /*  31 */ 'senatorRepresents', 'senateVoters', 'houseRepresents', 'houseVoters', 35, 36, 'termLimit', 38, 39, 40,
    /*  41 */ 41, 42, 'signature', 'veto', 'judges', 'executivePart', 48, 49, 'electors', 'judicialPart',
    /*  51 */ 51, 52, 53, 'majority', 'life', 'independent', 57, 58, 59, 'reserved',
    /*  61 */ 60, 61, 'votingAmendment', 'citizen', 65, 66, 67, 68, 69, 'serve',
    /*  71 */ 71, 73, 75, 74, 76, 'revolution', 77, 78, 79, 'event',
    /*  81 */ 80, 'writtenDocument', 82, 'federalistWhy', 84, 86, 'jefferson', 'madison', 89, 90,
    /*  91 */ 91, 92, 'civilEvent', 94, 95, 'endSlavery', 'fourteenth', 'fifteenth', 'womenLeader', 100,
    /* 101 */ 'wwi', 102, 'depression', 104, 105, 106, 'eisenhower', 108, 'coldWar', 'korea',
    /* 111 */ 'vietnam', 112, 113, 'gulf', 115, 'after2001', 116, 'invention', 119, 'statue',
    /* 121 */ 121, 122, 123, 'motto', 'independence', 'holidays', 127, 'veterans',
  ]
};

const starred = {
  2008: [6, 11, 13, 17, 20, 27, 28, 44, 45, 49, 54, 56, 70, 75, 78, 85, 94, 95, 97, 99],
  2025: [2, 7, 12, 20, 30, 36, 38, 39, 44, 52, 61, 66, 74, 78, 86, 94, 113, 115, 121, 126]
};

const topics = [
  'Principles of American Democracy',
  'System of Government',
  'Rights & Responsibilities',
  'American History: Colonial & 1800s',
  'American History: Recent & Modern',
  'Geography, Symbols & Holidays',
];
const topicEnds = { 2008: [12, 47, 57, 77, 87, 100], 2025: [15, 62, 72, 99, 118, 128] };
const supplemental = {
  wePeople: ["Which three words open the U.S. Constitution?", "We the People."],
  amendment: ["In the Constitution, what is an amendment?", "A change or an addition to the Constitution."],
  firstTen: ["What name do we give to amendments one through ten?", "The Bill of Rights."],
  firstRight: ["Give an example of a freedom protected by the First Amendment.", "Freedom of speech is one example."],
  oneBranch: ["Can you name one branch of the federal government?", "One example is the legislative branch, Congress."],
  checks: ["How do we keep any one branch of government from getting too powerful?", "Checks and balances. The branches can limit one another."],
  executiveHead: ["Who leads the executive branch of the U.S. government?", "The president."],
  senatorRepresents: ["Whose interests does a U.S. senator represent?", "All the people of the senator’s state."],
  electionMonth: ["In which month do we hold the general election for president?", "November."],
  succession: ["If neither the president nor the vice president can serve, who comes next?", "The Speaker of the House."],
  signature: ["Which official signs a federal bill into law?", "The president."],
  veto: ["Who can veto a bill passed by the U.S. Congress?", "The president. A veto means the president rejects the bill."],
  justicesNow: ["How many justices currently serve on the U.S. Supreme Court?", "Check the list of current justices with your teacher. Count the chief justice and the associate justices."],
  presidentParty: ["Which political party does the current U.S. president belong to?", "Check the current president’s party with your teacher or USCIS before you practice this answer."],
  votingAmendment: ["Tell me about one change to voting rights made by a constitutional amendment.", "One example is the Twenty-sixth Amendment. Citizens age 18 or older cannot be denied the vote because of their age."],
  twoRights: ["Name two freedoms people have in the United States.", "Freedom of speech and freedom of religion."],
  onePromise: ["Give one promise a person makes when taking the citizenship oath.", "One promise is to obey the laws of the United States."],
  age: ["How old must a U.S. citizen be to vote for president?", "At least 18 years old."],
  registerWhen: ["For the Selective Service question, what ages should you remember for registration?", "From age 18 through age 25. This is a civics study answer. Check your own situation with a qualified adviser."],
  writtenYear: ["In which year did the delegates write the Constitution?", "1787."],
  father: ["Which leader is known as the Father of Our Country?", "George Washington."],
  firstPresident: ["Who was the first person to serve as U.S. president?", "George Washington."],
  wilson: ["Who led the United States as president during World War I?", "Woodrow Wilson."],
  axis: ["Which three Axis countries did the United States fight in World War II?", "Japan, Germany and Italy."],
  eisenhowerWar: ["During which world war did Dwight Eisenhower serve as a general?", "World War II."],
  coldWar: ["What worried the United States during the Cold War? Give one example.", "The spread of communism."],
  civilMovement: ["Which U.S. movement fought to end racial discrimination?", "The civil rights movement."],
  pacific: ["What ocean lies along the West Coast of the United States?", "The Pacific Ocean."],
  canada: ["Give an example of a U.S. state that touches Canada.", "Maine is one example."],
  mexico: ["Give an example of a U.S. state that touches Mexico.", "Texas is one example."],
  declarationRights: ["Where can we read the famous words about life, liberty and the pursuit of happiness?", "In the Declaration of Independence."],
  houseTerm: ["Why do members of the House face elections more often than senators?", "Short terms help them respond to what voters want."],
  twoSenators: ["How many seats in the U.S. Senate does each state have?", "Two."],
  equalStates: ["Why do both large and small states have two senators?", "It gives the states equal representation in the Senate."],
  senateVoters: ["Who votes to choose the U.S. senators for a state?", "The voters of that state."],
  houseRepresents: ["Which people does a U.S. representative speak for in Congress?", "The people in that representative’s district."],
  houseVoters: ["Who votes to choose a member of the U.S. House?", "Voters in that congressional district."],
  termLimit: ["Why can a person be elected U.S. president only twice?", "The Twenty-second Amendment sets that limit."],
  judges: ["Who appoints federal judges?", "The president, with the consent of the Senate."],
  executivePart: ["Give one example of a part of the executive branch.", "The president’s Cabinet."],
  electors: ["What role does the Electoral College play?", "Its votes determine who is elected president."],
  judicialPart: ["Name one court that is part of the federal judicial branch.", "The U.S. Supreme Court."],
  majority: ["With all nine justices voting, how many usually make a majority in a Supreme Court case?", "Five."],
  life: ["How long may a justice serve on the Supreme Court?", "For life. A justice can also retire."],
  independent: ["Why do Supreme Court justices have lifetime appointments?", "They can make independent decisions without pressure to win elections."],
  reserved: ["What does the Tenth Amendment say about powers the Constitution leaves out of the federal government’s hands?", "Powers neither given to the federal government nor forbidden to the states stay with the states or the people."],
  citizen: ["What status is required to vote in a federal election, serve on a federal jury or run for Congress?", "U.S. citizenship."],
  serve: ["How can an American help serve the country? Give one way.", "Voting is one example."],
  revolution: ["In which war did the colonies win independence from Britain?", "The American Revolution, also called the Revolutionary War."],
  event: ["Tell me about one event of the American Revolution.", "The colonies declared independence in 1776."],
  writtenDocument: ["What national document did the delegates write in Philadelphia in 1787?", "The U.S. Constitution."],
  federalistWhy: ["Why did the Federalist Papers matter during the debate over the Constitution?", "They helped people understand and support the Constitution."],
  jefferson: ["Give an example of Thomas Jefferson’s work in American history.", "He wrote the main draft of the Declaration of Independence."],
  madison: ["Name one reason people remember James Madison.", "He helped write the Constitution."],
  civilEvent: ["Name a major event that took place during the Civil War.", "President Lincoln issued the Emancipation Proclamation."],
  endSlavery: ["Which U.S. war led to the end of slavery in this country?", "The Civil War."],
  fourteenth: ["Which amendment defines citizenship for people born or naturalized in the United States and subject to its jurisdiction?", "The Fourteenth Amendment."],
  fifteenth: ["When did the Constitution forbid denying men the vote because of race?", "In 1870, with the Fifteenth Amendment. Many voters still faced barriers afterward."],
  womenLeader: ["Who helped lead the movement for women’s rights? Give one name.", "Susan B. Anthony."],
  wwi: ["Give one reason the United States joined World War I.", "Germany’s submarine attacks on American ships."],
  depression: ["What kind of crisis was the Great Depression?", "A long, severe economic downturn. Many people lost their jobs."],
  eisenhower: ["What is one reason Dwight Eisenhower is remembered?", "He was a general in World War II."],
  korea: ["Why did the U.S. join the Korean War?", "To stop communism from spreading."],
  vietnam: ["Why did the U.S. become involved in the Vietnam War?", "U.S. leaders wanted to stop the spread of communism."],
  gulf: ["Why did the U.S. fight in the Persian Gulf War in 1991?", "To drive Iraqi forces out of Kuwait."],
  after2001: ["Name a military conflict involving the U.S. after the attacks of September 11, 2001.", "The war in Afghanistan."],
  invention: ["Give an example of a technological advance made in the United States.", "The development of a practical electric light bulb."],
  motto: ["What does the Latin motto “E pluribus unum” mean in English?", "Out of many, one."],
  independence: ["What event do we remember on Independence Day?", "The United States declared its independence from Britain."],
  holidays: ["Can you name three U.S. national holidays?", "One set of three is Independence Day, Labor Day and Thanksgiving."],
  veterans: ["Whom do we honor on Veterans Day?", "People who have served in the U.S. military."],
  statue: ["Where in the United States can you find the Statue of Liberty?", "On Liberty Island in New York Harbor. New York is also an example answer."],
};

function buildCivicsEditions(general) {
  const local = new Map(general.map(c => [c.id, c]));
  const editions = {};
  const used = new Set();
  for (const year of ['2008', '2025']) {
    const keys = index[year];
    const size = year === '2025' ? 128 : 100;
    const marked = new Set(starred[year]);
    if (keys.length !== size || new Set(keys).size !== size || marked.size !== 20 ||
        [...marked].some(n => !Number.isInteger(n) || n < 1 || n > size)) {
      throw Error('Check the civics reference and special list for ' + year);
    }
    editions[year] = keys.map((key, i) => {
      const number = i + 1;
      const entry = { number, id: key, is6520: marked.has(number) };
      if (Number.isInteger(key)) {
        if (!local.has(key)) throw Error('Missing recorded civics card ' + key);
      } else {
        used.add(key);
        const [q, a] = supplemental[key] || [];
        const topic = topics[topicEnds[year].findIndex(end => number <= end)];
        if (!q || !a || !topic) throw Error('Missing civics study example ' + key);
        Object.assign(entry, { q, a, topic });
      }
      return entry;
    });
  }
  if (Object.keys(supplemental).some(key => !used.has(key))) throw Error('Unused civics study example.');
  return editions;
}
function supplementalSlug(key) {
  return String(key || '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}
module.exports = { buildCivicsEditions, supplemental, supplementalSlug };
