'use strict';

const plans = {
  software: { title: 'A software project', tasks: ['Define requirements and success criteria', 'Design the user experience', 'Build the core features', 'Test and fix issues', 'Prepare the demo and documentation'] },
  research: { title: 'A research project', tasks: ['Define the research question', 'Review sources and literature', 'Collect evidence and data', 'Analyze findings', 'Write and present the report'] },
  presentation: { title: 'A presentation', tasks: ['Agree on the topic and outline', 'Research key points', 'Create the slides', 'Rehearse together', 'Deliver the presentation'] },
  custom: { title: 'A custom project', tasks: ['Agree on the goal and plan', 'Gather resources', 'Complete the main work', 'Review and improve the work', 'Deliver the finished project'] },
};

const picker = document.querySelector('.plan-picker');
const buttons = [...picker.querySelectorAll('[data-plan]')];
const taskNames = [...document.querySelectorAll('.task-name')];
const note = document.getElementById('plan-note');

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const plan = plans[button.dataset.plan];
    buttons.forEach((choice) => choice.setAttribute('aria-pressed', String(choice === button)));
    document.getElementById('plan-title').textContent = plan.title;
    taskNames.forEach((name, index) => { name.textContent = plan.tasks[index]; });
    note.textContent = button.dataset.plan === 'custom'
      ? 'The general Custom plan. In the app, you can enter your own task titles instead.'
      : 'Illustrative assignments and timing. In the app, every task is editable.';
  });
});
picker.hidden = false;
