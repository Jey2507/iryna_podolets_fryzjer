import { useState } from 'react'
import Button from '../../../components/Button/Button'
import LogoMark from '../../../components/Logo/LogoMark'
import '../../../components/Logo/Logo.css'
import { brand } from '../../../data/site'
import { Field } from '../../components/Field/Field'
import './LoginPage.css'

export default function LoginPage({ onSignIn }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      await onSignIn(email.trim(), password)
    } catch {
      setError('Невірний email або пароль')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login">
      <form className="login__card" onSubmit={handleSubmit}>
        <LogoMark size={72} className="login__mark" />
        <h1 className="login__title">
          {brand} <span>адмінка</span>
        </h1>
        <p className="a-muted">Увійдіть, щоб керувати сайтом і заявками.</p>

        <Field label="Email">
          <input
            type="email"
            className="a-input"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </Field>
        <Field label="Пароль">
          <input
            type="password"
            className="a-input"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </Field>

        {error && (
          <p className="a-error" role="alert">
            {error}
          </p>
        )}

        <Button type="submit" fullWidth disabled={isSubmitting}>
          {isSubmitting ? 'Входимо…' : 'Увійти'}
        </Button>
      </form>
    </div>
  )
}
