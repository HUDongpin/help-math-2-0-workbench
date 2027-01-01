import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {RuffleFlashPlayer} from '../../../../components/RuffleFlashPlayer.jsx';

function Fixture() {
  const [url, setUrl] = useState('/fixture-a.swf');
  const [revision, setRevision] = useState(0);
  const [second, setSecond] = useState(false);
  return <>
    <button onClick={() => setRevision(value => value + 1)}>Remount player</button>
    <button onClick={() => setUrl('/fixture-a.swf')}>Load A</button>
    <button onClick={() => setUrl('/fixture-b.swf')}>Load B</button>
    <button onClick={() => setSecond(true)}>Show second player</button>
    <RuffleFlashPlayer key={revision} swfUrl={url} />
    {second ? <RuffleFlashPlayer swfUrl="/fixture-c.swf" /> : null}
  </>;
}
createRoot(document.getElementById('root')!).render(<Fixture />);
