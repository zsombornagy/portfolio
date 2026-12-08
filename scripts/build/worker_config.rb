# Wrangler bundles this configuration with the Worker, outside the public asset directory.
def pirate_worker_config(content)
  chat = content.fetch('pirate_chat')
  chat.slice('model', 'instructions', 'greetings', 'max_tokens', 'daily_calls').merge(
    'pirates' => content.fetch('island').fetch('pirates').map { |pirate| pirate.fetch('name') }
  )
end
