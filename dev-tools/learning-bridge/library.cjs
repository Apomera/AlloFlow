// Pick only reviewed, directly playable starter packs. Keep maker drafts and
// single-attempt assessments out of the student launcher.
const path=require('node:path'),crypto=require('node:crypto');
const choices={
  manip_balance_g68:['Balance an equation','Move tiles on both sides of a scale to find the missing number.'],
  maze_reading_g45:['The monarch journey','Read about butterflies. Choose the words that make the passage make sense.'],
  life_skills_transit_g912:['Plan a bus trip','Read a transit schedule and choose a trip that gets you there on time.'],
  math_facts_make10_k2:['Make ten','Find pairs of numbers that add up to ten.'],
  math_facts_mul3_g35:['Multiply by three','Practice your threes with a model, then try from memory.'],
  manip_fractions_g45:['Equivalent fractions','Use fraction bars to show the same amount in different ways.'],
  manip_compare_add_fracs_g35:['Compare and add fractions','Line up fraction bars and see how parts fit together.'],
  manip_integers_line_g68:['Use a number line','Place whole numbers and fractions on a number line.'],
  manip_two_step_balance_g68:['Two-step equations','Use a balance scale to undo two operations and solve for x.'],
  manip_base_ten_k2:['Tens and ones','Build numbers with blocks and name the value of each digit.'],
  manip_clock_time_k2:['Tell time','Move the hands on a clock to show a time.'],
  manip_elapsed_time_g35:['How long did it take?','Use a clock to find the time between two events.'],
  manip_area_model_g35:['Multiply with rectangles','Split a rectangle into smaller parts to multiply larger numbers.'],
  stem_area_perimeter_g35:['Area and perimeter','Use a grid to compare the space inside a shape with the distance around it.'],
  choice_story_elements_g35:['Inside a story','Choose a way to show the characters, setting and events.'],
  writing_cer_g68:['Make a case','Write a claim and explain how your evidence supports it.'],
  choice_ecosystems_g35:['Ecosystems','Choose a way to show how living things depend on one another.'],
  science_water_cycle_g35:['The water cycle','Place the stages in order to show how water moves.'],
  stem_plant_growth_g35:['How plants grow','Look for patterns in measurements of plant growth.'],
  stem_circuits_g46:['Series circuits','Explore what happens along a single path for electrical current.'],
  stem_parallel_g912:['Parallel circuits','Use voltage and resistance to reason about current in each branch.'],
  stem_data_g68:['Speed on a ramp','Read a graph and use the data to describe motion.'],
  stem_geometry_g68:['Triangles and angles','Use what you know about angles to find missing measures.'],
  stem_simple_machines_g35:['Levers and ramps','Explore how simple machines change the effort needed to move an object.'],
  stem_torque_ramps_g68:['Force and distance','Compare force, distance and turning on ramps and levers.'],
  life_skills_money_g912:['Money and budgeting','Plan a purchase and work out how much change you should get.'],
  life_skills_calendar_g912:['Plan a week','Read calendars and fit appointments into a schedule.'],
  life_skills_community_signs_g612:['Signs around town','Match public signs to what they mean and what to do next.'],
  life_skills_transition:['Everyday decisions','Work through a series of tasks at home and in the community.'],
  civics_branches_g68:['Branches of government','Choose how to show what each branch does.'],
  bill_to_law_g68:['How a bill becomes law','Put the steps of making a law in order.'],
  multilingual_family_kit:['Science with family','Try a science activity together with multilingual supports.'],
  aac_core_16:['Talk together','Use a picture board with everyday words in English and Spanish.'],
  aac_classroom_board:['Join the class','Use pictures and words to participate in class.'],
  aac_feelings_sensory:['Feelings and breaks','Say how you feel or ask for a break using a picture board.'],
  aac_core_first_words:['First words','Choose pictures to build a short message.'],
  aac_home_daily:['At home','Use a picture board to talk about daily needs and routines.'],
  sel_calm_reset:['Take a pause','Choose a calming strategy to try.'],
  sel_first_then:['First, then','Arrange tasks so you can see what comes next.'],
  sel_focus_timer:['Focus and break timer','Use a visual timer for work and breaks.'],
  sel_chunk_it:['One step at a time','Break a large task into smaller steps you can check off.'],
  sel_ef_toolkit:['Plan your day','Try tools for starting, focusing and finishing tasks.'],
  unit_playlist_sci_lit:['Science and reading','Connect science ideas with reading and writing across several activities.'],
  playlist_civics_g68:['Evidence and civics','Work through a set of activities about government and evidence.'],
  playlist_stem_engineering_g58:['Engineering challenges','Explore circuits, levers and angles in a linked set of activities.'],
  playlist_community_indep_g912:['Around the community','Combine practical tasks and planning tools in one sequence.']
};
async function library(root,add,directions,featured,mathLesson){
  // Use exactly the builders copied into this release, even during concurrent development.
  const load=name=>require(path.join(root,name+'.js'));
  const catalog=load('packets_starter_packs'),verifier=load('packets_verify_core');
  load('word_sounds_take_home_loader');
  const deps={
    loader:globalThis.AlloWordSoundsTakeHome,stationBilingual:load('packets_station_bilingual'),
    mathPractice:load('packet_math_practice_builder'),sortWrite:load('packet_sort_write_adapters'),
    choice:load('packet_choice_builder'),maze:load('packet_maze_builder'),
    manipulatives:load('packet_manipulative_builder'),stemLab:load('packet_stem_lab_builder'),
    lifeSkills:load('packet_life_skills_builder'),aac:load('packet_aac_builder'),
    sel:load('packet_sel_builder'),playlist:load('packet_playlist_builder')
  };
  const activities=[];
  const languages=Object.keys(deps.stationBilingual.LANGUAGES);
  function publish(id,html,codes=languages){
    const {ok,lesson}=verifier.readParts(html),report=verifier.verifyPacket(html);
    if(!ok||(lesson?.mode||lesson?.helpPlan?.mode)!=='practice'||lesson.submit||!lesson.blocks?.length||
        !report.ok||report.result!=='closed'||report.script.verdict!=='agree'||
        !codes.every(code=>lesson.bilingual?.codes?.includes(code)))
      throw Error('Expected an offline practice packet with language support for '+id);
    add('practice/'+id+'.html',html);
    // file: pages cannot fetch neighboring files. Load one student copy on demand for ZIPs.
    add('practice-downloads/'+id+'.js','window.labPracticeBytes("'+id+'","'+Buffer.from(html).toString('base64')+'");');
    return crypto.createHash('sha256').update(html).digest('hex');
  }
  for(const [id,[title,description]] of Object.entries(choices)){
    const p=catalog.packById('oer_'+id);
    if(!p?.directDownload||!/^\w+$/.test(id)||p.features[0]==='Check')throw Error('Review starter '+id);
    const {html}=catalog.buildPackFile({...p,buildConfig:{...p.buildConfig,homeLanguages:languages}},deps);
    const sha256=publish(id,html);
    const subject=({'Literacy':'Reading & writing','STEM':'Science & STEM','Science':'Science & STEM',
      'Life Skills':'Everyday skills','AAC & Access':'Communication','SEL & Focus':'Focus & routines',
      'Unit Playlist':'Mixed activities','Social Studies':'Civics'})[p.subject]||p.subject;
    activities.push({id,title,description,subject,original:p.title,band:p.gradeBand,sha256});
  }
  const words=await require('./word-practice.cjs').buildWords(root,deps.stationBilingual,directions,publish);
  activities.splice(3,0,words);
  const {codes,controls,titles,navigation}=load('library-text');
  if(new Set(codes).size!==codes.length||codes.length!==Object.keys(directions).length||
     ![...languages,...Object.keys(directions)].every(code=>codes.includes(code)))
    throw Error('Check language coverage in the practice library');
  const complete=(row,n)=>row?.length===n&&row.every(value=>typeof value==='string'&&value.trim());
  for(const code of codes)if(!complete(controls[code],5))throw Error('Missing library controls for '+code);
  for(const [key,row] of Object.entries(navigation))
    if(!complete(row,codes.length))throw Error('Missing navigation translation for '+key);
  for(const key of new Set(['All subjects',...activities.flatMap(a=>[a.id,a.subject])]))
    if(!complete(titles[key],codes.length))throw Error('Missing library translation for '+key);
  if(featured!==undefined){
    if(!Array.isArray(featured)||featured.length!==3||new Set(featured).size!==3||
       !featured.every(id=>activities.some(a=>a.id===id)))throw Error('Check the three featured activities in the design file');
    const picks=featured.map(id=>activities.splice(activities.findIndex(a=>a.id===id),1)[0]);
    activities.unshift(...picks);
  }
  add('featured.json',JSON.stringify({format:'alloflow-featured/1',activities:activities.slice(0,3).map(a=>a.id),mathLesson},null,2)+'\n');
  add('practice-catalog.js','window.labActivities='+JSON.stringify(activities)+';');
  return activities.length;
}
module.exports={library};
