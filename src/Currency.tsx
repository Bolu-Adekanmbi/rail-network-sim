import {createContext,useContext,useState,type ReactNode} from 'react';
import {euro} from './model';

// Fixed display-only snapshot. Scores, inputs, and exports remain in EUR.
export const USD_RATE=1.0733;
export const RATE_DATE='15 December 2026';
export const RATE_SOURCE='https://www.ecb.europa.eu/stats/exchange/eurofxref/shared/pdf/2026/12/20261215.pdf';
type Currency='EUR'|'USD';
type MoneyContext={currency:Currency;setCurrency:(c:Currency)=>void;money:(n:number,digits?:number)=>string};
const Context=createContext<MoneyContext>({currency:'EUR',setCurrency:()=>{},money:euro});
export function CurrencyProvider({children}:{children:ReactNode}){
 const [currency,setCurrency]=useState<Currency>('EUR');
 const money=(n:number,digits=0)=>currency==='EUR'?euro(n,digits):new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:digits,maximumFractionDigits:digits}).format(n*USD_RATE);
 return <Context.Provider value={{currency,setCurrency,money}}>{children}</Context.Provider>;
}
export const useMoney=()=>useContext(Context);
export function CurrencyToggle(){
 const {currency,setCurrency}=useMoney();
 return <div className="inline-currency" role="group" aria-label="Currency for this result"><button aria-label="Show scores in euros" aria-pressed={currency==='EUR'} onClick={()=>setCurrency('EUR')}>EUR</button><button aria-label="Show scores in US dollars" aria-pressed={currency==='USD'} onClick={()=>setCurrency('USD')}>USD</button></div>;
}
export function CurrencySwitch(){
 const {currency,setCurrency}=useMoney();
 return <aside className="currency-bar" aria-label="Currency display" data-tour="currency">
  <div className="currency-choice"><span>Show scores in</span><div className="segmented" role="group" aria-label="Score currency"><button aria-pressed={currency==='EUR'} className={currency==='EUR'?'selected':''} onClick={()=>setCurrency('EUR')}>Euros (EUR)</button><button aria-pressed={currency==='USD'} className={currency==='USD'?'selected':''} onClick={()=>setCurrency('USD')}>US dollars (USD)</button></div></div>
  <details><summary>{currency==='USD'?'USD display estimate':'About this conversion'}</summary><p>€1 = ${USD_RATE}, <a href={RATE_SOURCE} target="_blank" rel="noreferrer">ECB reference, {RATE_DATE}</a>. This fixed rate only changes displayed scores and amounts. Inputs, worked arithmetic, paper quotations, published checks, and JSON downloads stay in euros. It does not adjust the paper's 2013 values for inflation. Switching currency does not rerun or change either model.</p></details>
 </aside>;
}
