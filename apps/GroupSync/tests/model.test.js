import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calendarFile, dueState, progress, starterTasks, validateSchedule } from '../src/model.js'
test('templates distribute responsibilities evenly without AI', () => {
 const tasks = starterTasks('Software project', ['a','b'], '2026-12-01', '2026-11-01')
 assert.equal(tasks.length, 5)
 assert.deepEqual(tasks.map(t => t.assignee), ['a','b','a','b','a'])
 assert.equal(new Set(tasks.map(t => t.id)).size,5)
 assert.ok(tasks.every(t => t.status === 'To do'))
 assert.deepEqual(tasks.map(t => t.due), ['2026-11-07','2026-11-13','2026-11-19','2026-11-25','2026-12-01'])
})
test('blank project has no generated tasks', () => assert.deepEqual(starterTasks('Blank project', [], ''), []))
test('completed tasks never trigger due reminders', () => {
 assert.equal(dueState({status:'Done',due:'2020-01-01'}, '2026-11-25'), '')
 assert.equal(dueState({status:'To do',due:'2026-11-24'}, '2026-11-25'), 'Overdue')
 assert.equal(dueState({status:'To do',due:'2026-11-25'}, '2026-11-25'), 'Due today')
})
test('progress handles an empty project and completed tasks', () => {
 assert.equal(progress([]),0)
 assert.equal(progress([{status:'Done'},{status:'To do'},{status:'In progress'}]),33)
})
test('calendar excludes completed tasks and escapes content', () => {
 const output = calendarFile([{id:'one',title:'Review, test', description:'A;B',due:'2026-12-01',status:'To do'},{id:'two',due:'2026-12-02',status:'Done'}], 'Demo')
 assert.ok(output.includes('SUMMARY:Review\\, test'))
 assert.ok(output.includes('DTSTART;VALUE=DATE:20261201'))
 assert.ok(output.includes('TRIGGER:-PT24H'))
 assert.ok(!output.includes('two@groupsync'))
})

test('all four plans distribute tasks and meet the final deadline', () => {
 for (const template of ['Software project','Research project','Presentation','Custom']) {
  const tasks = starterTasks(template, ['a','b','c'], '2026-12-11', '2026-12-01')
  assert.equal(tasks.length,5)
  assert.equal(tasks.at(-1).due,'2026-12-11')
  assert.ok(tasks.every(t => t.due >= '2026-12-01' && t.due <= '2026-12-11'))
  assert.deepEqual(tasks.map(t => t.assignee),['a','b','c','a','b'])
 }
})
test('custom plans preserve titles and distribute dates and owners', () => {
 const tasks = starterTasks('Custom',['a','b'],'2026-12-10','2026-12-01',' Interview users \n\n Draft findings\r\nPresent results ')
 assert.deepEqual(tasks.map(t => t.title),['Interview users','Draft findings','Present results'])
 assert.deepEqual(tasks.map(t => t.due),['2026-12-04','2026-12-07','2026-12-10'])
 assert.deepEqual(tasks.map(t => t.assignee),['a','b','a'])
 assert.equal(starterTasks('Custom',[],'2026-12-01','2026-12-01')[0].assignee,'')
})
test('same-day schedules and daylight saving boundaries preserve calendar days', () => {
 assert.ok(starterTasks('Presentation',['a'],'2026-12-01','2026-12-01').every(t => t.due === '2026-12-01'))
 const tasks = starterTasks('Software project',['a'],'2027-03-16','2027-03-11')
 assert.deepEqual(tasks.map(t => t.due),['2027-03-12','2027-03-13','2027-03-14','2027-03-15','2027-03-16'])
})
test('invalid schedules and oversized custom plans are rejected', () => {
 for (const [start,due] of [['2026-12-10','2026-12-01'],['','2026-12-01'],['2026-02-30','2026-03-10']]) assert.throws(() => validateSchedule(start,due))
 assert.throws(() => starterTasks('Custom',['a'],'2026-12-10','2026-12-01',Array(51).fill('Task').join('\n')),/50/)
 assert.throws(() => starterTasks('Custom',['a'],'2026-12-10','2026-12-01','x'.repeat(201)),/200/)
})
test('reminders include three days ahead and clear when completed or rescheduled', () => {
 const task = {status:'To do',due:'2026-12-04'}
 assert.equal(dueState(task,'2026-12-01'),'Due soon')
 assert.equal(dueState({...task,due:'2026-12-05'},'2026-12-01'),'')
 assert.equal(dueState({...task,status:'Done'},'2026-12-10'),'')
 assert.equal(dueState({...task,due:''},'2026-12-10'),'')
})
