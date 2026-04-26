import { supabase } from './supabase.js'

export function renderAuth(onLogin) {
  const container = document.getElementById('app')
  let mode = 'login'

  container.innerHTML = `
    <div class="auth-container">
      <div class="auth-box">
        <h1>𝕏</h1>
        <div class="auth-tabs">
          <button class="tab-btn active" data-mode="login">ログイン</button>
          <button class="tab-btn" data-mode="signup">新規登録</button>
        </div>
        <form id="auth-form">
          <div class="form-group">
            <input type="email" id="email" placeholder="メールアドレス" required />
          </div>
          <div class="form-group">
            <input type="password" id="password" placeholder="パスワード（6文字以上）" required minlength="6" />
          </div>
          <button type="submit" class="btn-primary" id="submit-btn">ログイン</button>
          <p class="error-msg" id="auth-error"></p>
        </form>
      </div>
    </div>
  `

  container.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode
      container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'))
      btn.classList.add('active')
      document.getElementById('submit-btn').textContent = mode === 'login' ? 'ログイン' : '新規登録'
      document.getElementById('auth-error').textContent = ''
    })
  })

  document.getElementById('auth-form').addEventListener('submit', async (e) => {
    e.preventDefault()
    const email = document.getElementById('email').value
    const password = document.getElementById('password').value
    const btn = document.getElementById('submit-btn')
    const errorEl = document.getElementById('auth-error')

    btn.disabled = true
    errorEl.textContent = ''

    const { error } = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password })

    if (error) {
      errorEl.textContent = error.message
      btn.disabled = false
    } else {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        onLogin(session.user)
      } else {
        errorEl.textContent = '確認メールを送信しました。メールを確認してください。'
        btn.disabled = false
      }
    }
  })
}
