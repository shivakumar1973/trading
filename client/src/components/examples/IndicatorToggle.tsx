import { useState } from 'react';
import IndicatorToggle from '../IndicatorToggle';

export default function IndicatorToggleExample() {
  const [active, setActive] = useState(['ema', 'rsi']);
  
  const handleToggle = (id: string) => {
    setActive(prev => 
      prev.includes(id) 
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };
  
  return <IndicatorToggle activeIndicators={active} onToggle={handleToggle} />;
}
