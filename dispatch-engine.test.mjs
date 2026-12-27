import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDispatchWorkflow} from './dispatch-engine.mjs';
const data=[
  {
    "id": "DEMO-001",
    "date": "2026-12-28",
    "time": "07:30",
    "tour": "Harbor discovery",
    "pickup": "Demo Hotel A · Lobby",
    "guide": "Guide A",
    "driver": "Driver A",
    "guests": 4
  },
  {
    "id": "DEMO-002",
    "date": "2026-12-28",
    "time": "09:15",
    "tour": "Coastal sightseeing",
    "pickup": "Demo Hotel B · Entrance",
    "guide": "Guide A",
    "driver": "Driver B",
    "guests": 2
  },
  {
    "id": "DEMO-003",
    "date": "2026-12-28",
    "time": "13:00",
    "tour": "Museum walk",
    "pickup": "Demo Meeting Point C",
    "guide": "Guide B",
    "driver": "Driver A",
    "guests": 6
  },
  {
    "id": "DEMO-004",
    "date": "2026-12-29",
    "time": "08:00",
    "tour": "Island excursion",
    "pickup": "Demo Pier D",
    "guide": "Guide B",
    "driver": "Driver B",
    "guests": 3
  }
];
const make=()=>createDispatchWorkflow(data);
test('guide receives only assigned trips',()=>assert.equal(make().report('2026-12-28','guide','Guide A').totalTrips,2));
test('driver receives only assigned trips',()=>assert.equal(make().report('2026-12-28','driver','Driver A').totalGuests,10));
test('date isolates assignments',()=>assert.equal(make().report('2026-12-29','driver','Driver B').totalTrips,1));
test('schedule is ordered by pickup time',()=>assert.deepEqual(make().report('2026-12-28','driver','Driver A').trips.map(r=>r.time),['07:30','13:00']));
test('data minimization',()=>assert.deepEqual(Object.keys(make().report('2026-12-28','driver','Driver A').trips[0]),['id','time','tour','pickup','guests']));
test('invalid date rejected',()=>assert.throws(()=>make().report('2026-02-30','driver','Driver A')));
test('invalid role rejected',()=>assert.throws(()=>make().report('2026-12-28','admin','Driver A')));
test('duplicate input rejected',()=>assert.throws(()=>createDispatchWorkflow([data[0],data[0]])));
test('empty report cannot be dispatched',()=>assert.throws(()=>make().dispatch('2026-12-30','guide','Guide A')));
test('dispatch is idempotent',()=>{const w=make();assert.deepEqual(w.dispatch('2026-12-28','guide','Guide A'),w.dispatch('2026-12-28','guide','Guide A'));assert.equal(w.history().length,1);});
test('separate recipients have independent dispatches',()=>{const w=make();w.dispatch('2026-12-28','guide','Guide A');w.dispatch('2026-12-28','driver','Driver A');assert.equal(w.history().length,2);});
