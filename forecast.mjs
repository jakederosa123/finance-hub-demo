                                             
                                                                                                                                                                                                                                                                                                                                                                                                   
                                                                                                                                  
const round=(n       )=>Math.round(n*100)/100;
export function simulateForecast(i               ,monthlySurplus                       ,strategy         )                                                                                                                    {
 const warnings=new Set        ();const rows              =[];let interest=0,contributions=0,paidOff            =null;
 let cash=i.checking+i.savings,investments=i.investments,insurance=i.insuranceSaved,promo=Math.min(i.debt,i.promoBalance),regular=i.debt-promo;
 if(i.promoBalance>i.debt)warnings.add('Promo balance exceeds total debt; model caps it at total debt.');
 if(insurance>cash)warnings.add('Insurance earmark exceeds opening cash; reserve is not funded.');
 if(!i.renewalDate||!i.renewalAmount)warnings.add('Insurance renewal amount/date are not fully entered: future bill omitted; cash projection incomplete.');
 warnings.add('Only the single entered insurance renewal is modeled; later renewals are omitted, so longer-range cash and tracked net position can be overstated.');
 warnings.add('Monthly aggregate model: card-by-card minimums cannot be validated; this is not a payment instruction. Payment dates, lender minimum formulas, fees, taxes, cash interest and investment taxes are not modeled.');
 if(i.shock!=='none')warnings.add('Shock is an instantaneous 30% loss on invested assets before that month’s new contribution, not a full-year return. An early shock has no effect if opening investments are zero.');
 if(promo>0)warnings.add('Promo rate is assumed to be a true 0% offer; pay the selected number of calendar months before entered or explicitly estimated expiry. Exact terms still require verification.');
 const start=new Date(i.start.slice(0,7)+'-01T00:00:00Z');
 const promoDate=i.promoEnd?new Date(i.promoEnd.slice(0,7)+'-01T00:00:00Z'):null;
 if(promoDate)promoDate.setUTCMonth(promoDate.getUTCMonth()-(i.payoffBuffer??1));
 const deadline=promoDate?promoDate.toISOString().slice(0,7):'';
 const debt=()=>regular+promo;
 const record=(month       )=>rows.push({month,debt:round(debt()),cash:round(cash),investments:round(investments),net:round(cash+investments-debt()),insurance:round(insurance),promoReserve:round(Math.max(0,Math.min(promo,cash-(strategy==='buffer'?Math.max(i.cashFloor,i.reserveTarget):i.cashFloor)-insurance)))});
 record('Starting balance');
 // Known unpaid obligations outside the monthly budget are paid once, not counted twice.
 cash-=i.protectedBills;
 if(cash<0)warnings.add('Opening cash cannot cover entered unpaid obligations.');
 for(let n=0;n<i.horizon;n++){
  const date=new Date(start);date.setUTCMonth(start.getUTCMonth()+n);const month=date.toISOString().slice(0,7);
  const flow=monthlySurplus(month);cash+=flow+i.reserve;insurance+=i.reserve;
  if(i.renewalDate&&i.renewalAmount>0&&i.renewalDate.slice(0,7)===month){if(insurance+.005<i.renewalAmount)warnings.add('Insurance sinking fund is short by $'+round(i.renewalAmount-insurance)+' at renewal; bill draws on other cash.');cash-=i.renewalAmount;insurance=Math.max(0,insurance-i.renewalAmount);}
  // The supplied annual path is illustrative. Optional same-size early/late shock shows sequence risk.
  investments*=Math.pow(1+i.annualReturn/100,1/12);
  if((i.shock==='early'&&n===0)||(i.shock==='late'&&n===i.horizon-1))investments*=.7;
  if(promo>0&&deadline&&month>deadline){regular+=promo;promo=0;warnings.add('Promo debt missed the modeled early-payoff deadline; remaining balance uses the entered nonpromo APR.');}
  const charged=regular*i.apr/1200;regular+=charged;interest+=charged;
  const protectedCash=i.cashFloor+insurance;
  const room=()=>Math.max(0,cash-protectedCash);
  const pay=(requested       )=>{let amount=Math.min(Math.max(0,requested),debt(),room());cash-=amount;const principalRegular=Math.min(regular,amount);regular-=principalRegular;amount-=principalRegular;promo=Math.max(0,promo-amount);};
  const due=Math.min(i.minimum,debt());if(room()+.005<due)warnings.add('Minimum payment cannot be covered without breaching protected cash in '+month+'.');pay(due);
  // Deadline override applies to every strategy. Never sell modeled investments to pay debt.
  if(promo>0&&deadline&&month>=deadline){const required=promo;const before=promo;const amount=Math.min(required,room());cash-=amount;promo-=amount;if(promo>.005)warnings.add('Promo payoff is underfunded at the modeled deadline ('+month+').');if(before===0)promo=0;}
  if(strategy==='fast')pay(room());
  if(strategy==='buffer'){
   // Reserve-first retains the larger target before extra debt; minimums/deadline precede it.
   const target=Math.max(i.cashFloor,i.reserveTarget)+insurance+promo;pay(Math.max(0,cash-target));
  }
  if(strategy==='promo'){
   // Clear nonpromotional debt first, then retain cash equal to the full promo balance before investing.
   pay(Math.min(regular,room()));
  }
  const target=(strategy==='buffer'?Math.max(i.cashFloor,i.reserveTarget):i.cashFloor)+insurance;
  const investable=strategy==='promo'&&regular<.005?Math.max(0,cash-target-promo):debt()<.005?Math.max(0,cash-target):0;
  cash-=investable;investments+=investable;contributions+=investable;
  if(cash+0.005<protectedCash)warnings.add('Protected cash is underfunded in '+month+'.');
  if(cash<0)warnings.add('Cash becomes negative: scenario is infeasible, not a recommended plan.');
  if(debt()<.005&&!paidOff)paidOff=month;
  record(month);
 }
 if(strategy==='promo'&&promo>0&&cash-i.cashFloor-insurance+0.005<promo)warnings.add('Still building the payoff reserve; the promotional balance is not fully cash-funded.');
 return {rows,warnings:[...warnings],paidOff,interest:round(interest),contributions:round(contributions),marketChange:round(investments-i.investments-contributions)};
}
