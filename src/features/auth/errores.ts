import type { AuthError } from '@supabase/supabase-js'

const mensajes: Record<string, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  email_not_confirmed: 'Debes confirmar tu correo antes de entrar.',
  user_already_exists: 'Ya existe una cuenta con ese correo.',
  email_exists: 'Ya existe una cuenta con ese correo.',
  weak_password: 'La contraseña es muy débil.',
  email_address_invalid: 'El correo no es válido.',
  validation_failed: 'Revisa que el correo y la contraseña sean válidos.',
  over_email_send_rate_limit: 'Se enviaron demasiados correos. Intenta en unos minutos.',
  over_request_rate_limit: 'Demasiados intentos. Intenta en unos minutos.',
  signup_disabled: 'El registro está desactivado.',
}

export function traducirError(error: AuthError) {
  return (error.code && mensajes[error.code]) || 'Ocurrió un error. Intenta de nuevo.'
}
