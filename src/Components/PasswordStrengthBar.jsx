import React from 'react';
import styles from './PasswordStrengthBar.module.css';


export default function PasswordStrengthBar({ score = 0, checks = {} }){
const percent = Math.min(100, (score / 5) * 100);
let label = 'Very weak';
if (score >= 4) label = 'Strong';
else if (score === 3) label = 'Medium';
else if (score === 2) label = 'Weak';


return (
<div className={styles.container}>
<div className={styles.bar} aria-hidden>
<div className={styles.fill} style={{width:`${percent}%`}}></div>
</div>
<div className={styles.row}>
<small className={styles.label}>{label}</small>
<div className={styles.checks}>
<small className={checks.length ? styles.good:styles.bad}>8+</small>
<small className={checks.upper ? styles.good:styles.bad}>A</small>
<small className={checks.number ? styles.good:styles.bad}>1</small>
<small className={checks.special ? styles.good:styles.bad}>#</small>
</div>
</div>
</div>
);
}