'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');

function recomposition({annualPaidCents,monthlyReferenceCents,elapsedDays,totalDays,providerFault=false}){
 for(const [name,value] of Object.entries({annualPaidCents,monthlyReferenceCents,elapsedDays,totalDays}))
  if(!Number.isSafeInteger(value)||value<0)throw new TypeError(`${name} must be a non-negative safe integer`);
 if(totalDays<1||elapsedDays>totalDays)throw new RangeError('elapsedDays must be between zero and totalDays');
 if(providerFault)return {eligible:false,consumptionCents:null,refundCents:null,complementCents:0};
 const numerator=monthlyReferenceCents*12*elapsedDays;
 if(!Number.isSafeInteger(numerator))throw new RangeError('calculation exceeds safe integer range');
 const consumptionCents=Math.floor((numerator+Math.floor(totalDays/2))/totalDays);
 return {eligible:true,consumptionCents,refundCents:Math.max(0,annualPaidCents-consumptionCents),complementCents:0};
}

test('example in Ordem Mestre: 150/365 of the 12-month reference, rounded only at the end',()=>{
 assert.deepEqual(recomposition({annualPaidCents:96000,monthlyReferenceCents:10000,elapsedDays:150,totalDays:365}),{eligible:true,consumptionCents:49315,refundCents:46685,complementCents:0});
});
test('leap-year term uses its actual 366-day duration',()=>{
 assert.deepEqual(recomposition({annualPaidCents:96000,monthlyReferenceCents:10000,elapsedDays:150,totalDays:366}),{eligible:true,consumptionCents:49180,refundCents:46820,complementCents:0});
});
test('refund floors at zero and never creates a recomposition complement',()=>{
 assert.deepEqual(recomposition({annualPaidCents:10000,monthlyReferenceCents:10000,elapsedDays:365,totalDays:365}),{eligible:true,consumptionCents:120000,refundCents:0,complementCents:0});
});
test('provider-attributable failure does not apply annual recomposition or invent a refund',()=>{
 assert.deepEqual(recomposition({annualPaidCents:96000,monthlyReferenceCents:10000,elapsedDays:150,totalDays:365,providerFault:true}),{eligible:false,consumptionCents:null,refundCents:null,complementCents:0});
});
test('invalid dates and unsafe calculations fail closed',()=>{
 assert.throws(()=>recomposition({annualPaidCents:1,monthlyReferenceCents:1,elapsedDays:366,totalDays:365}),RangeError);
 assert.throws(()=>recomposition({annualPaidCents:1,monthlyReferenceCents:1,elapsedDays:-1,totalDays:365}),TypeError);
 assert.throws(()=>recomposition({annualPaidCents:Number.MAX_SAFE_INTEGER,monthlyReferenceCents:Number.MAX_SAFE_INTEGER,elapsedDays:365,totalDays:365}),RangeError);
});
