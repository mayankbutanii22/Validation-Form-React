import React from 'react';
import styles from './InputField.module.css';


export default function InputField({ label, name, type='text', value, onChange, placeholder, error }){
return (
<div className={styles.wrapper}>
<label className={styles.label}>{label}</label>
<input
name={name}
type={type}
value={value}
onChange={onChange}
placeholder={placeholder}
className={`${styles.input} ${error ? styles.invalid : ''}`}
autoComplete="off"
/>
{error && <div className={styles.err}>{error}</div>}
</div>
);
}