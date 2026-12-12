const resultCopy = {
  within: {
    control: '<strong>82%</strong><p>Participants without AI completed this share of the 18 subtasks.</p>',
    gpt: '<strong>91%</strong><p>With GPT-4, participants completed 9 percentage points more subtasks on average than the no-AI group.</p>',
    overview: '<strong>93%</strong><p>With GPT-4 and an overview of its capabilities, participants completed 11 percentage points more subtasks on average.</p>'
  },
  outside: {
    control: '<strong>85%</strong><p>Without AI, this share of recommendations was rated correct.</p>',
    gpt: '<strong>71%</strong><p>With GPT-4, the share rated correct was 14 percentage points lower than the no-AI group.</p>',
    overview: '<strong>60%</strong><p>With GPT-4 plus a capability overview, the share rated correct was 25 percentage points lower than the no-AI group.</p>'
  }
};

const checkpointCopy = {
  frame: {
    within: 'The study grouped 18 different subtasks within GPT-4’s tested capabilities. First decide whether your actual question resembles the task you are handing over.',
    outside: 'This strategy task combined spreadsheet data with interview details. Before asking for a recommendation, decide what evidence and context the question needs.'
  },
  verify: {
    within: 'The GPT-4 group completed 91% of subtasks on average. Completion rate is not a measure of whether every answer is accurate or useful.',
    outside: 'On this strategy task, correct recommendations fell from 85% without AI to 71% with GPT-4 and 60% with an added capability overview. Check the evidence before relying on a recommendation.'
  },
  own: {
    within: 'A higher completion rate does not decide whether the work should be done or what its result means. That judgment stays with the people using it.',
    outside: 'The study shows a risk in this particular task. It does not make the decision for you: weigh the evidence, consequences, and context before acting.'
  }
};

let selectedTask = 'within';
let selectedCondition = 'control';
let selectedCheckpoint = 'verify';
const result = document.querySelector('#task-result');
const checkpointResult = document.querySelector('#checkpoint-result');

function updateTaskResult() {
  result.innerHTML = resultCopy[selectedTask][selectedCondition];
  checkpointResult.textContent = checkpointCopy[selectedCheckpoint][selectedTask];
}

document.querySelectorAll('.task-choice').forEach(button => button.addEventListener('click', () => {
  selectedTask = button.dataset.task;
  document.querySelectorAll('.task-choice').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  updateTaskResult();
}));

document.querySelectorAll('.condition-choice').forEach(button => button.addEventListener('click', () => {
  selectedCondition = button.dataset.condition;
  document.querySelectorAll('.condition-choice').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  updateTaskResult();
}));

document.querySelectorAll('.checkpoint-choice').forEach(button => button.addEventListener('click', () => {
  selectedCheckpoint = button.dataset.checkpoint;
  document.querySelectorAll('.checkpoint-choice').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  updateTaskResult();
}));

updateTaskResult();
