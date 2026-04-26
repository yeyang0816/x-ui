import './style.css'
import { supabase } from './supabase.js'
import { renderAuth } from './auth.js'
import { fetchPosts, createPost, subscribeToNewPosts } from './posts.js'

const MAX = 280

async function renderApp(user) {
  const app = document.getElementById('app')
  const initial = user.email?.[0]?.toUpperCase() ?? '?'

  app.innerHTML = `
    <div class="header">
      <h1>ホーム</h1>
      <button class="btn-logout" id="btn-logout">ログアウト</button>
    </div>
    <div class="compose">
      <div class="avatar">${initial}</div>
      <div class="compose-body">
        <textarea id="tweet-input" placeholder="いまどうしてる？" maxlength="${MAX}"></textarea>
        <div class="compose-footer">
          <span class="char-count" id="char-count">0 / ${MAX}</span>
          <button class="btn-post" id="btn-post" disabled>投稿する</button>
        </div>
      </div>
    </div>
    <div id="timeline"><div class="loading">読み込み中…</div></div>
  `

  document.getElementById('btn-logout').addEventListener('click', async () => {
    await supabase.auth.signOut()
    renderAuth(renderApp)
  })

  const input = document.getElementById('tweet-input')
  const counter = document.getElementById('char-count')
  const postBtn = document.getElementById('btn-post')

  input.addEventListener('input', () => {
    const len = input.value.length
    counter.textContent = `${len} / ${MAX}`
    counter.className = 'char-count' + (len >= MAX ? ' over' : len >= MAX * 0.8 ? ' warn' : '')
    postBtn.disabled = len === 0 || len > MAX
  })

  postBtn.addEventListener('click', async () => {
    const content = input.value.trim()
    if (!content) return
    postBtn.disabled = true
    try {
      await createPost(content)
      input.value = ''
      counter.textContent = `0 / ${MAX}`
      counter.className = 'char-count'
    } catch (e) {
      alert('投稿に失敗しました: ' + e.message)
    } finally {
      postBtn.disabled = false
    }
  })

  const posts = await fetchPosts()
  renderTimeline(posts, user)

  subscribeToNewPosts(async () => {
    const updated = await fetchPosts()
    renderTimeline(updated, user)
  })
}

function renderTimeline(posts, user) {
  const timeline = document.getElementById('timeline')
  if (!timeline) return
  if (posts.length === 0) {
    timeline.innerHTML = '<div class="loading">まだ投稿がありません</div>'
    return
  }
  timeline.innerHTML = posts.map(p => {
    const initial = p.user_id === user.id ? (user.email?.[0]?.toUpperCase() ?? '?') : '?'
    const time = new Date(p.created_at).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    return `
      <div class="post-item">
        <div class="avatar">${initial}</div>
        <div class="post-body">
          <div class="post-meta">${time}</div>
          <div class="post-content">${escapeHtml(p.content)}</div>
        </div>
      </div>
    `
  }).join('')
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

async function init() {
  const { data: { session } } = await supabase.auth.getSession()
  if (session) {
    await renderApp(session.user)
  } else {
    renderAuth(renderApp)
  }

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session) renderApp(session.user)
    if (event === 'SIGNED_OUT') renderAuth(renderApp)
  })
}

init()
