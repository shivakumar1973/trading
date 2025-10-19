import { useState } from 'react';
import TopNav from '../TopNav';

export default function TopNavExample() {
  const [symbol, setSymbol] = useState('EUR/USD');
  
  return <TopNav selectedSymbol={symbol} onSymbolChange={setSymbol} />;
}
