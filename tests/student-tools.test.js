import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateRent, matchProperties, slotTaken } from '../src/services/studentTools.js';

test('rent estimates include one-time deposits separately', () => {
  assert.deepEqual(calculateRent({rent:'8000',deposit:'16000',food:'2000',electricity:'500',other:'300'}),
    {monthly:10800,upfront:26800});
  assert.deepEqual(calculateRent({rent:5000,food:''}), {monthly:5000,upfront:5000});
});
test('matches respect budget and explain preferred results', () => {
  const listings = [
    {id:'a',price:8000,area:'Pune',city:'Pune',college:'MIT',availableRooms:1},
    {id:'b',price:12000,area:'Pune',city:'Pune',college:'MIT'},
    {id:'c',price:7000,area:'Delhi',city:'Delhi',college:'DU'}
  ];
  const matches = matchProperties(listings,{budget:10000,location:'Pune',college:'MIT'});
  assert.deepEqual(matches.map(m => m.property.id), ['a','c']);
  assert.equal(matches[0].score,100);
  assert.ok(matches[0].reasons.includes('Within budget'));
});
test('cancelled or declined visits release a slot', () => {
  const booking = {propertyId:'a',date:'2030-01-01',time:'10:00',status:'Pending'};
  assert.equal(slotTaken([booking],'a',booking.date,booking.time),true);
  assert.equal(slotTaken([{...booking,status:'Cancelled'}],'a',booking.date,booking.time),false);
});
