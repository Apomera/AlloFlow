'use strict';

// Source-derived catalog for the extracted Assignment Center and Directions
// views. It is read-only; translation payloads are reviewed separately.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const unique = (values) => [...new Set(values)].sort();

const assignmentSource = read('view_assignment_center_source.jsx');
const directionsSource = read('view_directions_result_source.jsx');
const uiStrings = JSON.parse(read('ui_strings.js'));

const assignmentKeys = unique(
  [...assignmentSource.matchAll(/\btx\('([^']+)'/g)]
    .map((match) => match[1])
    .filter((key) => key.startsWith('share_collect.')),
);

const DIRECTION_ALIASES = {
  mapHide: 'directions.map_hide',
  mapShow: 'directions.map_show',
  mapSummary: 'directions.map_summary',
  stationsVisited: 'directions.map_stations',
  goals: 'directions.goals',
  mapStart: 'directions.map_start',
  mapNextPin: 'directions.map_next_pin',
  mapNextLabel: 'directions.map_next_label',
  mapNextGoal: 'directions.map_next_goal',
  mapAlsoReady: 'directions.map_also_ready',
  mapAllVisited: 'directions.map_all_visited',
  mapJumpAny: 'directions.map_jump_any',
  mapVisitedSr: 'directions.map_visited_sr',
  yourGoals: 'directions.goals_heading',
  goalDone: 'directions.goal_done',
  goalOpen: 'directions.goal_open',
  goalMissing: 'directions.goal_not_in_pack',
  signalsNote: 'directions.goals_device_note',
  missingChoices: 'directions.missing_choices',
  choices: 'directions.choices',
  selectedPrefix: 'directions.selected_prefix',
  selectedSuffix: 'directions.selected_suffix',
  chooseActivity: 'directions.choose_activity',
  openActivity: 'directions.open_activity',
  choiceHint: 'directions.choice_hint',
  listenDirections: 'directions.listen_directions',
  listen: 'directions.listen',
  stopListening: 'directions.stop_listening',
};

const rawDirectionKeys = unique(
  [...directionsSource.matchAll(/\btext\('([^']+)'/g)]
    .map((match) => DIRECTION_ALIASES[match[1]] || match[1]),
);
const resourceNavKeys = rawDirectionKeys.filter((key) => key.startsWith('resource_nav.'));
for (const key of resourceNavKeys) {
  const localKey = key.slice('resource_nav.'.length);
  const value = uiStrings.resource_nav?.[localKey];
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Missing English ui_strings.resource_nav source for ${key}`);
  }
}
const directionKeys = unique(
  rawDirectionKeys
    .filter((key) => !key.startsWith('resource_nav.'))
    .map((key) => key.startsWith('directions.') ? key : `directions.${key}`),
);

const SHARE_FALLBACK_OVERRIDES = {
  private_link_label: 'Private assignment link',
};

const shareEnglish = {};
for (const key of assignmentKeys) {
  const localKey = key.slice('share_collect.'.length);
  const value = uiStrings.share_collect?.[localKey] || SHARE_FALLBACK_OVERRIDES[localKey];
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Missing English ui_strings.share_collect source for ${key}`);
  }
  shareEnglish[localKey] = value;
}

const directionEnglish = {
  title: uiStrings.directions?.title || 'Assignment Directions',
  map_hide: 'Hide map',
  map_show: 'Quest map',
  map_summary: 'Quest map',
  map_stations: 'stations visited',
  goals: 'goals',
  map_start: 'Start here',
  map_next_pin: 'NEXT',
  map_next_label: 'Go here next',
  map_next_goal: 'finishes your goal: {goal}',
  map_also_ready: 'or',
  map_all_visited: '🎉 You have been to every station on this map.',
  map_choose_station: 'Choose a station from the map or the list below to continue.',
  map_jump_any: 'Go to any station',
  map_visited_sr: 'already visited',
  // directions.your_goals / signals_note are the command palette's ("Check assignment progress").
  goals_heading: 'Your goals',
  goal_done: 'complete',
  goal_open: 'not yet complete',
  goal_not_in_pack: 'Not in this pack',
  goals_manual_note: 'Check a box when you meet that goal. Select it again to uncheck it.',
  goals_automatic_note: 'These goals update on this device as you work.',
  goals_device_note: 'Check the boxes yourself. Other available goals update on this device as you work.',
  choice_board_title: 'Choose an activity',
  choice_board_prompt: 'Pick one activity to work on first. You can return here and choose another later.',
  missing_choices: 'Some activity choices are no longer available in this assignment. Choose from the activities still listed below or ask your teacher for an updated board.',
  choice: 'choice',
  choices: 'choices',
  selected_prefix: 'Selected',
  selected_suffix: 'You can choose another activity below.',
  single_choice_selected: 'You can return to this activity at any time.',
  choose_activity: 'Choose activity',
  open_activity: 'Open activity',
  choice_hint: 'Choose one activity to begin. You can return here and choose another card later.',
  single_choice_hint: 'Open the remaining activity, or ask your teacher for an updated board.',
  all_goals_done: 'All goals complete!',
  goal_filter_all: 'All',
  goal_filter_group: 'Filter goals',
  goal_filter_open: 'To do',
  goal_go: 'Go',
  listen: 'Listen',
  listen_directions: 'Listen to directions',
  stop_listening: 'Stop listening',
};

for (const key of directionKeys) {
  const localKey = key.slice('directions.'.length);
  if (typeof directionEnglish[localKey] === 'string' && directionEnglish[localKey].trim()) continue;
  const fromUi = uiStrings.directions?.[localKey];
  if (typeof fromUi === 'string' && fromUi.trim()) {
    directionEnglish[localKey] = fromUi;
  }
}

const directionEnglishKeys = Object.keys(directionEnglish).map((key) => `directions.${key}`);
const missingDirections = directionKeys.filter((key) => !directionEnglishKeys.includes(key));
if (missingDirections.length) throw new Error(`Missing English extracted directions: ${missingDirections.join(', ')}`);

const EXTRACTED_VIEW_ADDITIONS = { share_collect: shareEnglish, directions: directionEnglish };
const EXTRACTED_VIEW_KEYS = [...assignmentKeys, ...directionKeys].sort();
const placeholders = (value) => [...String(value).matchAll(/\{[^{}]+\}/g)].map((match) => match[0]).sort();
const EXTRACTED_VIEW_PLACEHOLDERS = Object.fromEntries(EXTRACTED_VIEW_KEYS.map((key) => {
  const [namespace, ...rest] = key.split('.');
  return [key, placeholders(EXTRACTED_VIEW_ADDITIONS[namespace][rest.join('.')])];
}));

module.exports = {
  ASSIGNMENT_KEYS: assignmentKeys,
  DIRECTION_ALIASES,
  DIRECTION_KEYS: directionKeys,
  EXTRACTED_VIEW_ADDITIONS,
  EXTRACTED_VIEW_KEYS,
  EXTRACTED_VIEW_PLACEHOLDERS,
};
