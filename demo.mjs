import {simulateForecast} from './forecast.mjs';
const form=document.querySelector('form');
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
function update(event){
 event?.preventDefault();
 const f=new FormData(form), debt=Number(f.get('debt')), monthly=Number(f.get('surplus'));
 if (!form.reportValidity()) return;
 const inputs={checking:4000,savings:2500,investments:3000,protectedBills:0,insuranceSaved:480,cashFloor:2500,reserveTarget:6000,apr:Number(f.get('apr')),minimum:150,promoBalance:Math.min(1500,debt),promoEnd:'2030-10',annualReturn:0,shock:'none',start:'2030-01',horizon:12,debt,reserve:40,renewalAmount:480,renewalDate:'2030-12'};
 const table=document.querySelector('tbody');
 table.replaceChildren();
 for(const [strategy,label] of [['fast','Debt first'],['buffer','Reserve first'],['promo','Promotional balance']]){
  const result=simulateForecast(inputs,()=>monthly,strategy), end=result.rows.at(-1);
  const tr=table.insertRow();
  for(const value of [label,result.paidOff??'Not within 12 months',usd.format(result.interest),usd.format(end.cash),usd.format(end.debt)])tr.insertCell().textContent=value;
 }
 document.querySelector('#status').textContent='Projection updated for all three strategies.';
}
form.addEventListener('submit',update);update();
