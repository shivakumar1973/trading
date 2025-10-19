import { useState } from 'react';
import TimeframeSelector from '../TimeframeSelector';

export default function TimeframeSelectorExample() {
  const [selected, setSelected] = useState('15m');
  
  return <TimeframeSelector selected={selected} onSelect={setSelected} />;
}
