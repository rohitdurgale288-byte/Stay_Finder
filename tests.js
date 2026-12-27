import test from 'node:test';
import assert from 'node:assert/strict';
import { initialProperties } from './src/core.js';
import { coordinates, distanceKm, monthlyCost, bestValues } from './src/core.js';
import { filterListings } from './src/core.js';
import { matchRoommates } from './src/core.js';
import { answerQuestion } from './src/core.js';
import { toggleSelection } from './src/core.js';
import { createOpenAIProvider, recommendWithProvider } from './server/services.js';
import { requestNearby } from './src/core.js';
import { getDeviceLocation, getApproximateLocation } from './src/core.js';
import { nearbyFlats } from './src/core.js';

test('map coordinates require actual valid values', () => {
  assert.equal(coordinates(initialProperties[0]), null);
  assert.equal(coordinates({latitude:'',longitude:''}), null);
  assert.equal(coordinates({latitude:91,longitude:0}), null);
  assert.deepEqual(coordinates({latitude:0,longitude:0}), {lat:0,lng:0});
  assert.equal(distanceKm({lat:0,lng:0},{lat:0,lng:0}), 0);
  assert.ok(Math.abs(distanceKm({lat:0,lng:0},{lat:0,lng:1}) - 111.195) < .01);
});
test('comparison costs do not invent missing charges', () => {
  assert.equal(monthlyCost(initialProperties[0]), null);
  assert.equal(monthlyCost({price:8500,maintenance:600,electricity:400}), 9500);
  assert.deepEqual([...bestValues(initialProperties,p => p.price)], ['3']);
  assert.deepEqual([...bestValues(initialProperties,p => p.rating,'max')], ['4']);
});
test('map and explore share filters', () => {
  const results = filterListings(initialProperties,new URLSearchParams('location=Bengaluru&type=PG&amenities=Meals,Wi-Fi&budget=10000'));
  assert.deepEqual(results.map(p => p.id), ['1']);
});
test('roommate scores explain known preferences and handle missing data', () => {
  const profile = {location:'Pune',college:'MIT',sharing:'Double',minBudget:8000,maxBudget:10000,food:'Vegetarian'};
  assert.equal(matchRoommates(profile,profile).score, 100);
  const result = matchRoommates(profile,{...profile,location:'Delhi',minBudget:12000,maxBudget:15000});
  assert.equal(result.score, 50);
  assert.equal(result.factors.length, 5);
  assert.equal(matchRoommates({},{}).score, null);
});
test('assistant searches actual listings and reports unavailable costs', () => {
  const context = {properties:initialProperties,profile:{college:'Christ University',budget:10000},compare:['1','2']};
  const reply = answerQuestion('Find PGs near my college',context);
  assert.ok(reply.actions.some(a => a.to === '/property/1'));
  assert.match(answerQuestion('Compare these three properties',context).text,/2 properties/);
  assert.match(answerQuestion('Calculate 8500 + 600 + 400',context).text,/9,500/);
  assert.match(answerQuestion('Calculate cost of The Urban Nest PG',context).text,/unavailable/);
  assert.match(answerQuestion('Show PGs under 1000',context).text,/No current listings/);
});
test('comparison selection never exceeds three', () => {
  assert.deepEqual(toggleSelection(['1','2','3'],'4'), ['1','2','3']);
  assert.deepEqual(toggleSelection(['1','2'],'1'), ['2']);
});
test('AI provider resolves only IDs present in the catalogue', async () => {
  const provider = createOpenAIProvider({apiKey:'test-only', fetchImpl:async () => ({
    ok:true, json:async () => ({output:[{content:[{type:'output_text',text:'{"ids":["1","invented","1"]}'}]}]})
  })});
  const reply = await recommendWithProvider({question:'Find a PG',properties:initialProperties}, provider);
  assert.equal(reply.actions.length, 1);
  assert.equal(reply.actions[0].to, '/property/1');
});
test('nearby suggestions request Google Places around the selected location', async () => {
  const calls = [];
  const library = {SearchNearbyRankPreference:{DISTANCE:'DISTANCE'}, Place:{
    searchNearby:async request => {calls.push(request); return {places:[]};},
    searchByText:async request => {calls.push(request); return {places:[]};}
  }};
  const center = {lat:12.9,lng:77.6};
  await requestNearby(library,center,'restaurant');
  assert.deepEqual(calls[0].locationRestriction, {center,radius:3000});
  assert.deepEqual(calls[0].includedTypes, ['restaurant']);
  assert.equal(calls[0].rankPreference, 'DISTANCE');
  await requestNearby(library,center,'restaurant','vegetarian cafés');
  assert.equal(calls[1].textQuery, 'vegetarian cafés');
  assert.deepEqual(calls[1].locationBias, {center,radius:3000});
  await requestNearby(library,center,'apartment');
  assert.ok(calls[2].includedTypes.includes('apartment_complex'));
  assert.equal(calls[2].locationRestriction.radius, 3000);
});
test('device location handles permission and invalid coordinates', async () => {
  const allowed = {getCurrentPosition:success => success({coords:{latitude:12.9,longitude:77.6}})};
  assert.deepEqual(await getDeviceLocation(allowed), {lat:12.9,lng:77.6});
  await assert.rejects(getDeviceLocation({getCurrentPosition:(_,fail) => fail({code:1})}), /denied/);
  await assert.rejects(getDeviceLocation({getCurrentPosition:success => success({coords:{latitude:100,longitude:0}})}), /invalid/);
  await assert.rejects(getDeviceLocation(null), /unavailable/);
  await assert.rejects(getDeviceLocation({getCurrentPosition:() => {}}, 5), /timed out/);
});
test('nearby flats use recorded coordinates and exclude other listing types', () => {
  const listings = [
    {id:'a',type:'Flat',latitude:12.9,longitude:77.6},
    {id:'b',type:'PG',latitude:12.9,longitude:77.6},
    {id:'c',type:'Flat'},
    {id:'d',type:'Flat',latitude:20,longitude:80}
  ];
  assert.deepEqual(nearbyFlats(listings,{lat:12.9,lng:77.6}).map(x => x.property.id), ['a']);
});
test('approximate location validates the provider response', async () => {
  const result = await getApproximateLocation(async () => ({ok:true,json:async () => ({success:true,city:'Pune',country:'India',latitude:18.5,longitude:73.8})}));
  assert.deepEqual(result, {position:{lat:18.5,lng:73.8},label:'Pune, India'});
  await assert.rejects(getApproximateLocation(async () => ({ok:false})), /unavailable/);
});

test('location retries with network accuracy when precise lookup fails', async () => {
  const attempts = [];
  const geo = {getCurrentPosition(success, fail, options) {
    attempts.push(options.enableHighAccuracy);
    if (options.enableHighAccuracy) fail({code:2});
    else success({coords:{latitude:18.5,longitude:73.8}});
  }};
  assert.deepEqual(await getDeviceLocation(geo), {lat:18.5,lng:73.8});
  assert.deepEqual(attempts, [true,false]);
});

import { EventEmitter } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createSharedDataApi } from './server/services.js';
import { mergeCollection } from './src/core.js';

async function call(api, name, method = 'GET', body) {
  return new Promise(resolve => {
    const req = new EventEmitter();
    req.url = '/api/shared/' + name; req.method = method; req.destroy = () => {};
    const res = {writeHead(status) { this.status = status; }, end(text) { resolve({status:this.status,body:JSON.parse(text)}); }};
    api.middleware(req,res,() => { throw new Error('Unexpected route'); });
    if (method === 'PUT') { req.emit('data',JSON.stringify(body)); req.emit('end'); }
  });
}
test('shared collections persist and reject stale revisions', async () => {
  const dir = mkdtempSync(join(tmpdir(),'stayfinder-test-'));
  const file = join(dir,'test.sqlite');
  let api = createSharedDataApi(file);
  try {
    const initial = await call(api,'bookings');
    assert.equal(initial.status,200);
    const saved = await call(api,'bookings','PUT',{revision:initial.body.revision,items:[{id:1,status:'Pending'}]});
    assert.equal(saved.status,200);
    assert.equal((await call(api,'bookings','PUT',{revision:0,items:[]})).status,409);
    api.close(); api = createSharedDataApi(file);
    assert.equal((await call(api,'bookings')).body.items[0].status,'Pending');
  } finally { api.close(); rmSync(dir,{recursive:true,force:true}); }
});
test('merging retains independent updates', () => {
  const base = [{id:1,value:'old'}];
  const local = [{id:1,value:'new'}];
  const remote = [{id:1,value:'old'},{id:2,value:'another'}];
  assert.deepEqual(mergeCollection(base,local,remote),[{id:1,value:'new'},{id:2,value:'another'}]);
});

import { calculateRent, matchProperties, slotTaken } from './src/core.js';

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
