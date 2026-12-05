import { h } from 'preact';
import { useState } from 'preact/hooks';
import { t, getLang, setLang } from '../i18n.js';
import { login } from '../api.js';

export function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email.trim().toLowerCase(), password);
      onLogin(user);
    } catch (err) {
      setError(err.message === 'not_admin' ? t('login.no_access') : t('login.error'));
    } finally {
      setLoading(false);
    }
  };

  return h('div', { class: 'adm-login-wrap' },
    h('div', { class: 'adm-login-card card' },
      h('div', { class: 'adm-login-header' },
        h('div', { class: 'adm-logo-mark', style: 'width:48px;height:48px;border-radius:14px' }),
        h('h1', null, t('login.title')),
        h('p', { class: 'muted' }, t('login.subtitle')),
      ),
      h('form', { class: 'stack', style: '--gap:16px', onSubmit: handleSubmit },
        h('div', { class: 'field' },
          h('label', { class: 'field-label' }, t('login.email')),
          h('div', { class: 'field-box' },
            h('input', {
              class: 'field-input ltr',
              type: 'email',
              dir: 'ltr',
              required: true,
              autocomplete: 'email',
              value: email,
              onInput: (e) => setEmail(e.target.value),
            }),
          ),
        ),
        h('div', { class: 'field' },
          h('label', { class: 'field-label' }, t('login.password')),
          h('div', { class: 'field-box' },
            h('input', {
              class: 'field-input ltr',
              type: 'password',
              dir: 'ltr',
              required: true,
              autocomplete: 'current-password',
              value: password,
              onInput: (e) => setPassword(e.target.value),
            }),
          ),
        ),
        error && h('p', { class: 'field-error' }, error),
        h('button', {
          class: 'btn btn-primary btn-block',
          type: 'submit',
          disabled: loading,
        }, loading ? h('span', { class: 'btn-spin' }) : t('login.submit')),
      ),
      h('div', { class: 'adm-login-footer' },
        h('button', {
          class: 'btn-link small',
          onClick: () => setLang(getLang() === 'ar' ? 'en' : 'ar'),
        }, t('common.lang')),
      ),
    ),
  );
}
