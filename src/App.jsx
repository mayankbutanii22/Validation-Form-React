import './App.css'
import React from 'react';
import AuthContainer from './Components/SignupLogin';


export default function App() {
return (
<div style={{minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#0f172a,#0b1220)'}}>
<AuthContainer />
</div>
);
}
