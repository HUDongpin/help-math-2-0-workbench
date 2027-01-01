import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createCourseG04L03Fq002InteractionState as randomTen,
  reduceCourseG04L03Fq002Interaction as reduceRandomTen,
  type CourseG04L03Fq002InteractionState as State,
  type CourseG04L03Fq002InteractionAction as Action,
} from '../src/timelines/course-g04-l03-fq-002-quiz-interaction';
import {
  createCourseG04L03Fq003InteractionState as sequential25,
  reduceCourseG04L03Fq003Interaction as reduce25,
} from '../src/timelines/course-g04-l03-fq-003-quiz-interaction';
import {
  createCourseG04L11Fq003InteractionState as sequential26,
  reduceCourseG04L11Fq003Interaction as reduce26,
} from '../src/timelines/course-g04-l11-fq-003-quiz-interaction';

// Pin the maintained answer tables independently of the current question's answer field.
// These checks verify current-JS scoring; they don't establish original runtime parity.
const integerAnswers = [3,3,3,1,1,2,1,2,1,2,1,2,3,1,4,1,3,3,2,3,4,1,1,1,2];
const coordinateAnswers = [1,2,3,1,2,4,3,1,2,4,2,3,3,2,1,1,2,1,3,4,3,4,3,4,1,2];
const options = ['A','B','C','D'] as const;
const families = [
  {name:'G4 L3 random ten',total:10,create:randomTen,reduce:reduceRandomTen,answers:integerAnswers},
  {name:'G4 L3 sequential 25',total:25,create:sequential25,reduce:reduce25,answers:integerAnswers},
  {name:'G4 L11 sequential 26',total:26,create:sequential26,reduce:reduce26,answers:coordinateAnswers},
];
function finish(family: typeof families[number], score: number, seed=7): State {
  let state=family.create(seed);
  const order=[...state.questionOrder];
  assert.equal(new Set(order).size,family.total);
  for(let index=0;index<family.total;index++) {
    const question=state.currentQuestion!;
    assert.equal(question.id,order[index]);
    const correctIndex=family.answers[question.id-1]! - 1;
    assert.equal(question.correctOptionId,options[correctIndex]);
    const optionId=options[index<score ? correctIndex : (correctIndex+1)%4]!;
    const action: Action={type:'answer',questionId:question.id,sequenceNumber:state.sequenceNumber!,optionId};
    const previous=state;
    state=family.reduce(state,action);
    assert.equal(previous.responses.length,index);
    assert.equal(state.responses.length,index+1);
    assert.equal(state.responses[index]!.correct,index<score);
    assert.equal(state.score,Math.min(index+1,score));
    assert.equal(family.reduce(state,action),state,'a stale answer must not score the following question');
  }
  assert.deepEqual(state.results,{score,total:family.total,wrong:family.total-score,
    grade:score<=3?'Unsatisfactory':score<=6?'Partially Proficient':score<=8?'Proficient':'Advanced'});
  return state;
}
for(const family of families) {
  for(let score=0;score<=family.total;score++) {
    test(`${family.name}: exact totals and legacy bands at ${score}/${family.total}`,()=> {
      assert.equal(finish(family,score).phase,'results');
    });
  }
  test(`${family.name}: unanswered/double submit cannot award points`,()=> {
    const initial=family.create();
    assert.equal(family.reduce(initial,{type:'submit'}),initial);
    const selected=family.reduce(initial,{type:'select-option',optionId:initial.currentQuestion!.correctOptionId});
    const answered=family.reduce(selected,{type:'submit'});
    assert.equal(answered.score,1);
    assert.equal(answered.responses.length,1);
    assert.equal(family.reduce(answered,{type:'submit'}),answered);
  });
  test(`${family.name}: review and results cannot mutate the completed score`,()=> {
    const results=finish(family,6);
    let review=family.reduce(results,{type:'start-review'});
    const frozen=results.responses;
    for(let index=0;index<family.total+2;index++) review=family.reduce(review,{type:'review-next'});
    assert.equal(review.reviewIndex,family.total-1);
    for(let index=0;index<family.total+2;index++) review=family.reduce(review,{type:'review-previous'});
    assert.equal(review.reviewIndex,0);
    assert.deepEqual(review.results,results.results);
    assert.deepEqual(review.responses,frozen);
    assert.equal(family.reduce(review,{type:'submit'}),review);
    assert.deepEqual(family.reduce(review,{type:'return-to-results'}).results,results.results);
  });
  test(`${family.name}: Replay clears all completed/reviewed answers`,()=> {
    const review=family.reduce(finish(family,family.total),{type:'start-review'});
    assert.deepEqual(family.reduce(review,{type:'replay',seed:123}),family.create(123));
  });
}
test('random-ten selection and scoring remain bounded across seeds',()=> {
  const family=families[0]!;
  for(const seed of [0,1,2,42,-1,0xffffffff,Number.NaN,Number.POSITIVE_INFINITY]) {
    const completed=finish(family,5,seed);
    assert.ok(completed.responses.every(({questionId})=>questionId>=1 && questionId<=25));
  }
});
