import { supabase } from './supabase.js'

export async function fetchPosts() {
  const { data, error } = await supabase
    .from('posts')
    .select('id, content, created_at, user_id')
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) throw error
  return data
}

export async function createPost(content) {
  const { data: { user } } = await supabase.auth.getUser()
  const { error } = await supabase
    .from('posts')
    .insert({ content, user_id: user.id })
  if (error) throw error
}

export function subscribeToNewPosts(onNew) {
  return supabase
    .channel('posts')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, onNew)
    .subscribe()
}
