import {test} from 'node:test';
import assert from 'node:assert/strict';
import {simulateForecast} from './forecast.mjs';
import {simulateForecast as source} from './src/forecast-model.ts';
const inputs={checking:4000,savings:2500,investments:3000,protectedBills:0,insuranceSaved:0,cashFloor:2500,reserveTarget:6000,apr:22,minimum:150,promoBalance:1500,promoEnd:'2030-10',annualReturn:0,shock:'none',start:'2030-01',horizon:12,debt:6500,reserve:0,renewalAmount:0,renewalDate:''};
test('browser build matches the original finance engine',()=>{for(const strategy of ['fast','buffer','promo'])assert.deepEqual(simulateForecast(inputs,()=>650,strategy),source(inputs,()=>650,strategy))});
test('strategies produce distinct outcomes and preserve the funded cash floor',()=>{
 const a=simulateForecast(inputs,()=>650,'fast'), b=simulateForecast(inputs,()=>650,'buffer');
 assert.equal(a.rows.length,13);assert.ok(a.interest<b.interest);
 for(const row of [...a.rows,...b.rows]){assert.ok(row.cash>=2500);assert.ok(row.debt>=0)}
});
test('no liability does not generate interest or negative debt',()=>{
 const a=simulateForecast({...inputs,debt:0,promoBalance:0},()=>0,'fast');
 assert.equal(a.interest,0);assert.ok(a.rows.every(row=>row.debt===0));
});
